import { MONTH_NAMES, fromISODate } from "./date-utils";

const DAY_MS = 86_400_000;

// "Última cita" de la ficha del dueño: fecha con año (puede ser de hace
// meses) y cuánto pasó, para ver de un vistazo quién está atrasado.
export function lastAppointmentLabel(lastIso: string | null | undefined, todayIso: string): string {
  if (!lastIso) return "Sin citas anteriores";
  const last = fromISODate(lastIso);
  const days = Math.round((fromISODate(todayIso).getTime() - last.getTime()) / DAY_MS);
  const date = `${last.getDate()} ${MONTH_NAMES[last.getMonth()].slice(0, 3).toLowerCase()}. ${last.getFullYear()}`;
  const ago =
    days === 1 ? "ayer" : days < 60 ? `hace ${days} días` : `hace ${Math.round(days / 30)} meses`;
  return `Última cita: ${date} · ${ago}`;
}

// Texto del modal de eliminar: qué se borra junto con la mascota.
export function deletePetConsequences(pet: {
  appointmentCount?: number;
  upcomingAppointmentCount?: number;
}): string {
  const total = pet.appointmentCount ?? 0;
  if (total === 0) return "No tiene citas.";
  const upcoming = pet.upcomingAppointmentCount ?? 0;
  const what = total === 1 ? "se borra su cita" : `se borran sus ${total} citas`;
  const upcomingText =
    upcoming === 0 ? "" : upcoming === 1 ? " (1 próxima)" : ` (${upcoming} próximas)`;
  return `También ${what}${upcomingText}.`;
}
