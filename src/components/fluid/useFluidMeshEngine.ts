import { useEffect, useRef, useCallback, type RefObject } from 'react';
import { getPatternPaths } from '@/lib/fluid/icons';
import { stepNode, repelNode, getMaterialResponse, type MeshNode } from '@/lib/fluid/physics';
import { getIconStrokeWidth, getMeshLayout, type MeshPattern } from '@/lib/fluid/settings';
export interface MeshSettings { viscosity: number; force: number; connection: number; density: number; strokeWeight: number; dark: boolean; pattern: MeshPattern }
export function useFluidMeshEngine(canvasRef: RefObject<HTMLCanvasElement | null>, settings: MeshSettings) {
  const settingsRef = useRef(settings);
  const pulseRef = useRef<(x?: number, y?: number) => void>(() => {});
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  const pulse = useCallback(() => pulseRef.current(), []);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let width = 0, height = 0, frame = 0, lastTime = 0, previousTheme: boolean | null = null;
    let previousDensity: number | null = null, previousStrokeWeight: number | null = null;
    let previousPattern: MeshPattern | null = null;
    let nodes: MeshNode[] = [];
    let sprites: HTMLCanvasElement[] = [];
    let iconSize = 68;
    let ink = '', line = '', waveColor = '';
    const waves: { x: number; y: number; radius: number; strength: number }[] = [];
    const pointer = { x: -1000, y: -1000, active: false };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    function palette() {
      const style = getComputedStyle(document.documentElement);
      ink = style.getPropertyValue('--mesh-ink').trim();
      line = style.getPropertyValue('--mesh-line').trim();
      waveColor = style.getPropertyValue('--mesh-wave').trim();
      const fills = ['--mesh-peach', '--mesh-blue', '--mesh-sage'].map(key => style.getPropertyValue(key).trim());
      sprites = getPatternPaths(settingsRef.current.pattern).map((source, i) => {
        const sprite = document.createElement('canvas');
        sprite.width = 160; sprite.height = 160;
        const s = sprite.getContext('2d');
        if (!s) return sprite;
        s.scale(2, 2); s.translate(16, 16);
        s.fillStyle = fills[i % fills.length] ?? ink;
        // An intentionally off-register wash behind each original line drawing.
        s.beginPath(); s.ellipse(25, 25, 18, 17, i * 0.4, 0, Math.PI * 2); s.fill();
        s.strokeStyle = ink; s.lineWidth = getIconStrokeWidth(settingsRef.current.strokeWeight); s.lineCap = 'round'; s.lineJoin = 'round';
        s.stroke(new Path2D(source));
        return sprite;
      });
    }
    function resize() {
      if (!canvas) return;
      width = window.innerWidth; height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      const layout = getMeshLayout(width, settingsRef.current.density, settingsRef.current.pattern);
      const spacing = layout.spacing;
      const hex = settingsRef.current.pattern === 'honeycomb';
      const rowSpacing = hex ? spacing * 0.75 : spacing;
      iconSize = layout.iconSize;
      const columns = Math.ceil(width / spacing); const rows = Math.ceil(height / rowSpacing);
      nodes = [];
      for (let row = 0; row <= rows; row++) for (let col = 0; col <= columns; col++) {
        const x = col * spacing + (hex && row % 2 ? spacing / 2 : 0) + (Math.random() - 0.5) * spacing * layout.jitter;
        const y = row * rowSpacing + (Math.random() - 0.5) * spacing * layout.jitter;
        nodes.push({ x, y, originX: x, originY: y, vx: 0, vy: 0, rotation: 0, phase: Math.random() * 6.28, icon: (row * 7 + col * 3) % getPatternPaths(settingsRef.current.pattern).length });
      }
    }
    function shockwave(x = width / 2, y = height / 2) {
      waves.push({ x, y, radius: 0, strength: 1 });
    }
    pulseRef.current = shockwave;
    const onMove = (event: PointerEvent) => { pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true; };
    const onLeave = () => { pointer.active = false; };
    const onClick = (event: MouseEvent) => shockwave(event.clientX, event.clientY);
    const onUp = (event: PointerEvent) => { if (event.pointerType !== 'mouse') pointer.active = false; };
    function visibility(x: number, y: number) {
      const dx = (x - width / 2) / (width < 600 ? width * 0.6 : 390);
      const dy = (y - height * 0.44) / (width < 600 ? 245 : 270);
      return Math.min(0.88, 0.09 + Math.max(0, Math.hypot(dx, dy) - 0.6) * 0.55);
    }
    function draw(time: number) {
      if (!ctx) return;
      const delta = lastTime ? Math.min((time - lastTime) / 16.667, 2) : 1; lastTime = time;
      const config = settingsRef.current;
      const material = getMaterialResponse(config.viscosity, config.force);
      const patternChanged = previousPattern !== config.pattern;
      if (previousDensity !== config.density || patternChanged) { resize(); previousDensity = config.density; }
      if (previousTheme !== config.dark || previousStrokeWeight !== config.strokeWeight || patternChanged) {
        palette(); previousTheme = config.dark; previousStrokeWeight = config.strokeWeight;
      }
      previousPattern = config.pattern;
      ctx.clearRect(0, 0, width, height);
      for (const wave of waves) { wave.radius += material.waveSpeed * delta; wave.strength *= Math.pow(material.waveDecay, delta); }
      for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; if (w && (w.radius > Math.hypot(width, height) || w.strength < 0.08)) waves.splice(i, 1); }
      for (const node of nodes) {
        if (!reduced.matches) {
          if (pointer.active) repelNode(node, pointer.x, pointer.y, (width < 600 ? 125 : 175) * material.radiusScale, config.force / 9 * material.impulseScale, delta);
          for (const wave of waves) {
            const dist = Math.hypot(node.x - wave.x, node.y - wave.y);
            if (Math.abs(dist - wave.radius) < 45 && dist > 1) {
              const force = (1 - Math.abs(dist - wave.radius) / 45) * wave.strength * 3.5 * (config.force / 50) * material.impulseScale * delta;
              node.vx += (node.x - wave.x) / dist * force;
              node.vy += (node.y - wave.y) / dist * force;
            }
          }
          stepNode(node, time, config.viscosity / 100, delta);
        }
      }
      ctx.setLineDash([4, 6]); ctx.lineWidth = 0.75; ctx.strokeStyle = line;
      const reach = config.connection;
      const buckets = new Map<string, number[]>();
      nodes.forEach((node, index) => {
        const key = `${Math.floor(node.x / reach)},${Math.floor(node.y / reach)}`;
        const bucket = buckets.get(key) ?? [];
        bucket.push(index); buckets.set(key, bucket);
      });
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]; if (!a) continue;
        const cellX = Math.floor(a.x / reach), cellY = Math.floor(a.y / reach);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          for (const j of buckets.get(`${cellX + dx},${cellY + dy}`) ?? []) {
            if (j <= i) continue;
            const b = nodes[j]; if (!b) continue;
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            if (distance > reach) continue;
            ctx.globalAlpha = (1 - distance / config.connection) * Math.min(visibility(a.x, a.y), visibility(b.x, b.y)) * 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      ctx.setLineDash([]);
      for (const wave of waves) {
        ctx.globalAlpha = wave.strength * 0.17; ctx.strokeStyle = waveColor;
        ctx.beginPath(); ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2); ctx.stroke();
      }
      for (const node of nodes) {
        const sprite = sprites[node.icon]; if (!sprite) continue;
        ctx.save(); ctx.globalAlpha = visibility(node.x, node.y); ctx.translate(node.x, node.y); ctx.rotate(config.pattern === 'doodles' ? node.rotation : 0);
        ctx.drawImage(sprite, -iconSize / 2, -iconSize / 2, iconSize, iconSize); ctx.restore();
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    }
    resize();
    const observer = new ResizeObserver(resize); observer.observe(document.documentElement);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointerout', onLeave);
    window.addEventListener('blur', onLeave);
    window.addEventListener('click', onClick);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); pulseRef.current = () => {};
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointerup', onUp); window.removeEventListener('pointerout', onLeave);
      window.removeEventListener('blur', onLeave); window.removeEventListener('click', onClick);
    };
  }, [canvasRef]);
  return { pulse };
}
