import { describe, expect, it } from 'vitest';
import { FLUID_DAMPING, SPRING_STIFFNESS, stepNode, repelNode, getMaterialResponse, type MeshNode } from './physics';
import { DOODLE_PATHS, getPatternPaths } from './icons';
const node = (): MeshNode => ({ x: 100, y: 100, originX: 0, originY: 0, vx: 0, vy: 0, rotation: 0, phase: 0, icon: 0 });
describe('Fluid mesh rules', () => {
  it('uses the requested 0.90 viscous damping', () => { expect(FLUID_DAMPING).toBe(0.90); });
  it('uses the requested 0.03 home spring', () => { expect(SPRING_STIFFNESS).toBe(0.03); });
  it('returns displaced icons toward their home anchor', () => { const n = node(); stepNode(n, 0); expect(n.x).toBeLessThan(100); expect(n.y).toBeLessThan(100); });
  it('repels a node radially inside the pointer influence', () => { const n = node(); repelNode(n, 90, 100, 175, 4); expect(n.vx).toBeGreaterThan(0); expect(n.vy).toBe(0); });
  it('does not apply cursor force outside its radius', () => { const n = node(); repelNode(n, 500, 500, 175, 4); expect(n.vx).toBe(0); expect(n.vy).toBe(0); });
  it('provides at least ten original vector icons', () => { expect(DOODLE_PATHS.length).toBeGreaterThanOrEqual(10); expect(new Set(DOODLE_PATHS).size).toBe(DOODLE_PATHS.length); });
});

describe('Física de gel', () => {
  it('acima de 100% reduz o movimento e desacelera o retorno', () => {
    const liquid = getMaterialResponse(100);
    const gel = getMaterialResponse(200);
    expect(gel.spring).toBeLessThan(liquid.spring);
    expect(gel.drift).toBeLessThan(liquid.drift);
    expect(gel.damping).toBeLessThan(liquid.damping);
    const fluidNode = node(), gelNode = node();
    stepNode(fluidNode, 0, 1); stepNode(gelNode, 0, 2);
    expect(Math.abs(gelNode.x - 100)).toBeLessThan(Math.abs(fluidNode.x - 100));
  });
  it('mais viscosidade reduz o alcance e a propagação do toque', () => {
    const liquid = getMaterialResponse(100, 50), gel = getMaterialResponse(200, 50);
    expect(gel.radiusScale).toBeCloseTo(0.35);
    expect(gel.radiusScale).toBeLessThan(liquid.radiusScale);
    expect(gel.waveSpeed).toBeLessThan(liquid.waveSpeed);
    expect(gel.waveDecay).toBeLessThan(liquid.waveDecay);
    expect(gel.impulseScale).toBeLessThan(liquid.impulseScale);
    const n = node();
    repelNode(n, 20, 100, 175 * gel.radiusScale, 5 * gel.impulseScale);
    expect(n.vx).toBe(0);
  });
  it('aumentar a força recupera alcance e intensidade no gel', () => {
    const gentle = getMaterialResponse(200, 50), strong = getMaterialResponse(200, 100);
    expect(strong.radiusScale).toBeGreaterThan(gentle.radiusScale);
    expect(strong.impulseScale).toBeGreaterThan(gentle.impulseScale);
    expect(strong.waveDecay).toBeGreaterThan(gentle.waveDecay);
    const n = node();
    repelNode(n, 20, 100, 175 * strong.radiusScale, 10 * strong.impulseScale);
    expect(n.vx).toBeGreaterThan(0);
  });
  it('oferece dois conjuntos geométricos distintos além dos desenhos originais', () => {
    expect(getPatternPaths('doodles')).toBe(DOODLE_PATHS);
    expect(getPatternPaths('circuits')).toHaveLength(4);
    expect(getPatternPaths('honeycomb')).toHaveLength(4);
    expect(new Set([...getPatternPaths('circuits'), ...getPatternPaths('honeycomb')]).size).toBe(8);
  });
});
