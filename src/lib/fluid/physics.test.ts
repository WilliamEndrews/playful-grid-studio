import { describe, expect, it } from 'vitest';
import { FLUID_DAMPING, SPRING_STIFFNESS, stepNode, repelNode, type MeshNode } from './physics';
import { DOODLE_PATHS } from './icons';
const node = (): MeshNode => ({ x: 100, y: 100, originX: 0, originY: 0, vx: 0, vy: 0, rotation: 0, phase: 0, icon: 0 });
describe('Fluid mesh rules', () => {
  it('uses the requested 0.90 viscous damping', () => { expect(FLUID_DAMPING).toBe(0.90); });
  it('uses the requested 0.03 home spring', () => { expect(SPRING_STIFFNESS).toBe(0.03); });
  it('returns displaced icons toward their home anchor', () => { const n = node(); stepNode(n, 0); expect(n.x).toBeLessThan(100); expect(n.y).toBeLessThan(100); });
  it('repels a node radially inside the pointer influence', () => { const n = node(); repelNode(n, 90, 100, 175, 4); expect(n.vx).toBeGreaterThan(0); expect(n.vy).toBe(0); });
  it('does not apply cursor force outside its radius', () => { const n = node(); repelNode(n, 500, 500, 175, 4); expect(n.vx).toBe(0); expect(n.vy).toBe(0); });
  it('provides at least ten original vector icons', () => { expect(DOODLE_PATHS.length).toBeGreaterThanOrEqual(10); expect(new Set(DOODLE_PATHS).size).toBe(DOODLE_PATHS.length); });
});
