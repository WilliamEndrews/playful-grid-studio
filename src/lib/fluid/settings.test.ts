import { describe, expect, it } from 'vitest';
import { getIconStrokeWidth, getMeshLayout } from './settings';

describe('Regras de densidade e peso do traço', () => {
  it('mantém o arranjo atual quando a densidade está em 0%', () => {
    expect(getMeshLayout(1440, 0)).toEqual({ spacing: 150, jitter: 0.44, iconSize: 68 });
    expect(getMeshLayout(430, 0)).toEqual({ spacing: 125, jitter: 0.44, iconSize: 57 });
  });

  it('usa o menor espaçamento em 100% sem sobrepor os ícones', () => {
    const desktop = getMeshLayout(1440, 100);
    const mobile = getMeshLayout(430, 100);
    expect(desktop.spacing).toBe(82);
    expect(desktop.spacing * (1 - 2 * desktop.jitter) - desktop.iconSize).toBeCloseTo(7.44);
    expect(mobile.spacing * (1 - 2 * mobile.jitter) - mobile.iconSize).toBeCloseTo(8.32);
  });

  it('mantém o traço original de 1,25 quando o peso está em 100%', () => {
    expect(getIconStrokeWidth(100)).toBe(1.25);
  });

  it('limita o traço a 3,125 no peso máximo de 250%', () => {
    expect(getIconStrokeWidth(250)).toBe(3.125);
    expect(getIconStrokeWidth(500)).toBe(3.125);
  });
});

describe('Malha compacta de 200%', () => {
  it('aproxima os desenhos a 1,5 px em repouso e remove a aleatoriedade em 200%', () => {
    for (const width of [430, 1440]) {
      const layout = getMeshLayout(width, 200);
      expect(layout.spacing - layout.iconSize * 0.6).toBeCloseTo(1.5);
      expect(layout.jitter).toBe(0);
      expect(getMeshLayout(width, 300)).toEqual(layout);
    }
  });
  it('alinha os padrões geométricos em 200% com o mesmo espaço mínimo', () => {
    for (const pattern of ['circuits', 'honeycomb'] as const) {
      const layout = getMeshLayout(430, 200, pattern);
      expect(layout.spacing).toBeCloseTo(35.7);
      expect(layout.jitter).toBe(0);
    }
  });
});
