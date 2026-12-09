export const BASE_ICON_STROKE = 1.25;
export const MAX_STROKE_WEIGHT = 250;

export type MeshPattern = 'doodles' | 'circuits' | 'honeycomb';

export function getMeshLayout(viewportWidth: number, density: number, pattern: MeshPattern = 'doodles') {
  const safeDensity = Math.min(200, Math.max(0, density));
  const amount = Math.min(100, safeDensity) / 100;
  const packing = Math.max(0, safeDensity - 100) / 100;
  const compact = viewportWidth < 600;
  const iconSize = compact ? 57 : 68;
  const restingSpacing = compact ? 125 : 150;
  const closestSpacing = iconSize + 14;
  const packedSpacing = iconSize * 0.6 + 1.5;
  const spacing = (restingSpacing + (closestSpacing - restingSpacing) * amount) * (1 - packing) + packedSpacing * packing;
  // Reduzir o deslocamento aleatório junto com o espaçamento evita sobreposição no máximo.
  const jitter = (0.44 + (0.04 - 0.44) * amount) * (1 - packing);
  // Geometric patterns share edge-aligned anchors; their details stay inside each tile.
  if (pattern !== 'doodles') return { spacing, jitter: jitter * (1 - amount), iconSize };
  return { spacing, jitter, iconSize };
}

export function getIconStrokeWidth(weight: number) {
  const safeWeight = Math.min(MAX_STROKE_WEIGHT, Math.max(100, weight));
  return BASE_ICON_STROKE * (safeWeight / 100);
}
