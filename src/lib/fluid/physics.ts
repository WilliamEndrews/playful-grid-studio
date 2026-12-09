export const SPRING_STIFFNESS = 0.03;
export const FLUID_DAMPING = 0.90;
export interface MeshNode {
  x: number; y: number; originX: number; originY: number;
  vx: number; vy: number; phase: number; icon: number; rotation: number;
}
export function stepNode(node: MeshNode, time: number, damping = FLUID_DAMPING, delta = 1) {
  const homeX = node.originX + Math.sin(time * 0.00045 + node.phase) * 9;
  const homeY = node.originY + Math.cos(time * 0.00038 + node.phase) * 8;
  node.vx += (homeX - node.x) * SPRING_STIFFNESS * delta;
  node.vy += (homeY - node.y) * SPRING_STIFFNESS * delta;
  node.vx *= Math.pow(damping, delta);
  node.vy *= Math.pow(damping, delta);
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
