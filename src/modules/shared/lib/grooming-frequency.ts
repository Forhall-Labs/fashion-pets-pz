// Frecuencia de grooming: "cada N días / semanas / meses" (2026-12-01).
// Mismas reglas que Fashion_Pets_PZ-API/src/pets/dto/pet.schema.ts (repos
// separados, sync a mano): unidad day/week/month, N entero hasta un año.

import type { GroomingFrequency, GroomingUnit } from "../types";

export const GROOMING_UNITS: GroomingUnit[] = ["day", "week", "month"];

export const MAX_GROOMING_EVERY: Record<GroomingUnit, number> = { day: 365, week: 52, month: 12 };

const UNIT_LABEL: Record<GroomingUnit, { one: string; many: string }> = {
  day: { one: "día", many: "días" },
  week: { one: "semana", many: "semanas" },
  month: { one: "mes", many: "meses" },
};

export function unitLabel(unit: GroomingUnit, every: number): string {
  return every === 1 ? UNIT_LABEL[unit].one : UNIT_LABEL[unit].many;
}

/** "Cada 15 días", "Cada mes", "Cada 6 semanas". */
export function frequencyLabel({ every, unit }: GroomingFrequency): string {
  return every === 1 ? `Cada ${UNIT_LABEL[unit].one}` : `Cada ${every} ${UNIT_LABEL[unit].many}`;
}

/** Atajos del formulario: las frecuencias más usadas. */
export const FREQUENCY_PRESETS: GroomingFrequency[] = [
  { every: 15, unit: "day" },
  { every: 1, unit: "month" },
  { every: 6, unit: "week" },
  { every: 2, unit: "month" },
  { every: 3, unit: "month" },
];

export function sameFrequency(a: GroomingFrequency | null, b: GroomingFrequency | null): boolean {
  if (!a || !b) return a === b;
  return a.every === b.every && a.unit === b.unit;
}

export function isGroomingUnit(value: string): value is GroomingUnit {
  return (GROOMING_UNITS as string[]).includes(value);
}
