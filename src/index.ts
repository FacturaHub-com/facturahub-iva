// @facturahub/iva — IVA e IRPF para facturas en España. 0 dependencias.
// Spanish VAT (IVA) and income-tax retention (IRPF) helpers.

/** Tipos de IVA vigentes en España. */
export type IvaRate = 21 | 10 | 4 | 0;

/** Recargo de equivalencia por tipo de IVA (régimen especial de minoristas). */
const RECARGO: Record<number, number> = { 21: 5.2, 10: 1.4, 4: 0.5, 0: 0 };

/** Redondeo a 2 decimales (céntimos). */
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** Cuota de IVA sobre una base imponible. */
export function calcularIVA(base: number, rate: IvaRate): number {
  return round2((base * rate) / 100);
}

/** Recargo de equivalencia correspondiente a un tipo de IVA. */
export function recargoEquivalencia(rate: IvaRate): number {
  return RECARGO[rate] ?? 0;
}

/** Retención de IRPF sobre una base (15% general, 7% nuevos autónomos). */
export function retencionIRPF(base: number, rate = 15): number {
  return round2((base * rate) / 100);
}

export interface DesgloseIVA {
  base: number;
  tipo: IvaRate;
  cuota: number;
  total: number;
}

/** Desglose base → cuota → total para un tipo de IVA. */
export function desglose(base: number, rate: IvaRate): DesgloseIVA {
  const cuota = calcularIVA(base, rate);
  return { base: round2(base), tipo: rate, cuota, total: round2(base + cuota) };
}

export interface DesgloseConRecargo extends DesgloseIVA {
  recargoTipo: number;
  recargo: number;
}

/** Desglose incluyendo recargo de equivalencia. */
export function desgloseConRecargo(base: number, rate: IvaRate): DesgloseConRecargo {
  const cuota = calcularIVA(base, rate);
  const recargoTipo = recargoEquivalencia(rate);
  const recargo = round2((base * recargoTipo) / 100);
  return {
    base: round2(base),
    tipo: rate,
    cuota,
    recargoTipo,
    recargo,
    total: round2(base + cuota + recargo),
  };
}

export interface FacturaTotales {
  base: number;
  ivaTipo: IvaRate;
  iva: number;
  irpfTipo: number;
  irpf: number;
  total: number;
}

/** Totales de una factura de autónomo: base + IVA − IRPF. */
export function desgloseFactura(opts: {
  base: number;
  ivaTipo: IvaRate;
  irpfTipo?: number;
}): FacturaTotales {
  const { base, ivaTipo, irpfTipo = 0 } = opts;
  const iva = calcularIVA(base, ivaTipo);
  const irpf = retencionIRPF(base, irpfTipo);
  return {
    base: round2(base),
    ivaTipo,
    iva,
    irpfTipo,
    irpf,
    total: round2(base + iva - irpf),
  };
}

/** Extrae la base imponible a partir de un total con IVA incluido. */
export function baseDesdeTotal(total: number, rate: IvaRate): number {
  return round2(total / (1 + rate / 100));
}
