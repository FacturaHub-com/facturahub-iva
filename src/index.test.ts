import { describe, it, expect } from 'vitest';
import {
  calcularIVA, recargoEquivalencia, retencionIRPF, desglose,
  desgloseConRecargo, desgloseFactura, baseDesdeTotal, round2,
} from './index';

describe('calcularIVA', () => {
  it('aplica el tipo', () => {
    expect(calcularIVA(1000, 21)).toBe(210);
    expect(calcularIVA(1000, 10)).toBe(100);
    expect(calcularIVA(1000, 4)).toBe(40);
    expect(calcularIVA(1000, 0)).toBe(0);
  });
  it('redondea a céntimos', () => {
    expect(calcularIVA(99.99, 21)).toBe(21);
    expect(round2(0.1 + 0.2)).toBe(0.3);
  });
});

describe('recargo de equivalencia', () => {
  it('valores oficiales', () => {
    expect(recargoEquivalencia(21)).toBe(5.2);
    expect(recargoEquivalencia(10)).toBe(1.4);
    expect(recargoEquivalencia(4)).toBe(0.5);
    expect(recargoEquivalencia(0)).toBe(0);
  });
});

describe('desglose', () => {
  it('base + cuota = total', () => {
    expect(desglose(1000, 21)).toEqual({ base: 1000, tipo: 21, cuota: 210, total: 1210 });
  });
  it('con recargo', () => {
    expect(desgloseConRecargo(1000, 21)).toEqual({
      base: 1000, tipo: 21, cuota: 210, recargoTipo: 5.2, recargo: 52, total: 1262,
    });
  });
});

describe('desgloseFactura (autónomo)', () => {
  it('base + IVA - IRPF', () => {
    expect(desgloseFactura({ base: 1000, ivaTipo: 21, irpfTipo: 15 })).toEqual({
      base: 1000, ivaTipo: 21, iva: 210, irpfTipo: 15, irpf: 150, total: 1060,
    });
  });
  it('sin IRPF por defecto', () => {
    expect(desgloseFactura({ base: 1000, ivaTipo: 21 }).total).toBe(1210);
  });
});

describe('retencionIRPF', () => {
  it('15% general y 7% nuevos autónomos', () => {
    expect(retencionIRPF(1000)).toBe(150);
    expect(retencionIRPF(1000, 7)).toBe(70);
  });
});

describe('baseDesdeTotal', () => {
  it('extrae la base del total con IVA', () => {
    expect(baseDesdeTotal(1210, 21)).toBe(1000);
    expect(baseDesdeTotal(110, 10)).toBe(100);
  });
});
