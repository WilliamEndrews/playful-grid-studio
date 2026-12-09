export const SPRING_STIFFNESS = 0.03;
export const FLUID_DAMPING = 0.90;
export function getMaterialResponse(viscosity: number, force = 50) {
  const gel = Math.min(1, Math.max(0, viscosity - 100) / 100);
  const compensation = Math.min(1, Math.max(0, force - 50) / 50);
  return {
    damping: gel > 0 ? 0.96 - gel * 0.30 : Math.min(0.96, viscosity / 100),
    spring: SPRING_STIFFNESS * (1 - gel * 0.8),
    drift: 1 - gel * 0.97,
    radiusScale: 1 - gel * 0.65 * (1 - compensation * 0.75),
    impulseScale: 1 - gel * 0.8 * (1 - compensation * 0.7),
    waveSpeed: 7 * (1 - gel * 0.7),
    waveDecay: 0.985 - gel * 0.04 * (1 - compensation * 0.65),
  };
}
export interface MeshNode {
  x: number; y: number; originX: number; originY: number;
  vx: number; vy: number; phase: number; icon: number; rotation: number;
}
export function stepNode(node: MeshNode, time: number, damping = FLUID_DAMPING, delta = 1) {
  const material = getMaterialResponse(damping * 100);
  const homeX = node.originX + Math.sin(time * 0.00045 + node.phase) * 9 * material.drift;
  const homeY = node.originY + Math.cos(time * 0.00038 + node.phase) * 8 * material.drift;
  node.vx += (homeX - node.x) * material.spring * delta;
  node.vy += (homeY - node.y) * material.spring * delta;
  node.vx *= Math.pow(material.damping, delta);
  node.vy *= Math.pow(material.damping, delta);
  node.x += node.vx * delta;
  node.y += node.vy * delta;
  node.rotation += (Math.max(-0.3, Math.min(0.3, node.vx * 0.025)) - node.rotation) * 0.08 * delta;
}
export function repelNode(node: MeshNode, x: number, y: number, radius: number, force: number, delta = 1) {
  const dx = node.x - x; const dy = node.y - y;
  const distance = Math.hypot(dx, dy);
  if (distance >= radius) return;
  const strength = (1 - distance / radius) ** 2 * force * delta;
  node.vx += (distance > 0 ? dx / distance : 1) * strength;
  node.vy += (distance > 0 ? dy / distance : 0) * strength;
}
