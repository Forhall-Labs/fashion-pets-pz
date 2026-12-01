import { describe, expect, it } from "vitest";

import { deletePetConsequences, lastAppointmentLabel } from "./pet-history";

describe("lastAppointmentLabel", () => {
  it("says when there is no past appointment", () => {
    expect(lastAppointmentLabel(null, "2026-12-01")).toBe("Sin citas anteriores");
  });

  it("shows the date with year and the days since", () => {
    expect(lastAppointmentLabel("2026-11-15", "2026-12-01")).toBe(
      "Última cita: 15 nov. 2026 · hace 16 días",
    );
  });

  it("says ayer for yesterday", () => {
    expect(lastAppointmentLabel("2026-11-30", "2026-12-01")).toBe(
      "Última cita: 30 nov. 2026 · ayer",
    );
  });

  it("switches to months after two months", () => {
    expect(lastAppointmentLabel("2026-08-01", "2026-12-01")).toBe(
      "Última cita: 1 ago. 2026 · hace 4 meses",
    );
  });
});

describe("deletePetConsequences", () => {
  it("says nothing else is deleted when there are no appointments", () => {
    expect(deletePetConsequences({ appointmentCount: 0 })).toBe("No tiene citas.");
  });

  it("counts all appointments and the upcoming ones", () => {
    expect(deletePetConsequences({ appointmentCount: 12, upcomingAppointmentCount: 3 })).toBe(
      "También se borran sus 12 citas (3 próximas).",
    );
  });

  it("uses the singular", () => {
    expect(deletePetConsequences({ appointmentCount: 1, upcomingAppointmentCount: 1 })).toBe(
      "También se borra su cita (1 próxima).",
    );
  });
});
