export const BASE_ICON_STROKE = 1.25;
export const MAX_STROKE_WEIGHT = 250;

export function getMeshLayout(viewportWidth: number, density: number) {
  const amount = Math.min(100, Math.max(0, density)) / 100;
  const compact = viewportWidth < 600;
  const iconSize = compact ? 57 : 68;
  const restingSpacing = compact ? 125 : 150;
  const closestSpacing = iconSize + 14;
  const spacing = restingSpacing + (closestSpacing - restingSpacing) * amount;
  // Reduzir o deslocamento aleatório junto com o espaçamento evita sobreposição no máximo.
  const jitter = 0.44 + (0.04 - 0.44) * amount;
  return { spacing, jitter, iconSize };
}

export function getIconStrokeWidth(weight: number) {
  const safeWeight = Math.min(MAX_STROKE_WEIGHT, Math.max(100, weight));
  return BASE_ICON_STROKE * (safeWeight / 100);
}
