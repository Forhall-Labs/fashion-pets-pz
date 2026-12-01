import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import type { Pet } from "@/modules/shared/types";

import { useDeletePet } from "./useDeletePet";

const remove = vi.fn();
vi.mock("@/modules/shared/lib/pets-api", () => ({
  petsApi: { remove: (...args: unknown[]) => remove(...args) },
}));
vi.mock("@/modules/shared/lib/supabase-client", () => ({
  supabase: { auth: { getSession: vi.fn() } },
}));

const PET = { id: "pet-2", name: "Roberto" } as Pet;

function setup() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { ...renderHook(() => useDeletePet(), { wrapper }), invalidate };
}

// Con llaves: un beforeEach que devuelve algo se toma como teardown, y
// vitest llamaría al mock al terminar cada test.
beforeEach(() => {
  remove.mockReset();
});
afterEach(cleanup);

describe("useDeletePet", () => {
  it("asks for confirmation before deleting anything", () => {
    const { result } = setup();
    act(() => result.current.ask(PET));
    expect(result.current.pending).toBe(PET);
    expect(remove).not.toHaveBeenCalled();

    act(() => result.current.cancel());
    expect(result.current.pending).toBeNull();
    expect(remove).not.toHaveBeenCalled();
  });

  it("deletes on confirm and refreshes pets, owners, appointments and the waiting list", async () => {
    remove.mockResolvedValue(undefined);
    const { result, invalidate } = setup();
    act(() => result.current.ask(PET));
    act(() => result.current.confirm());

    await waitFor(() => expect(result.current.pending).toBeNull());
    expect(remove).toHaveBeenCalledWith("pet-2");
    const keys = invalidate.mock.calls.map(([filters]) => filters?.queryKey?.[0]);
    expect(keys).toEqual(
      expect.arrayContaining(["pets", "owners", "appointments", "waiting-list"]),
    );
    expect(result.current.error).toBeNull();
  });

  it("shows the API message when the delete fails", async () => {
    const { ApiError } = await import("@/modules/shared/lib/api-client");
    remove.mockRejectedValue(
      new ApiError(409, ["No se puede eliminar: esta mascota tiene 2 citas."]),
    );
    const { result } = setup();
    act(() => result.current.ask(PET));
    act(() => result.current.confirm());

    await waitFor(() =>
      expect(result.current.error).toBe("No se puede eliminar: esta mascota tiene 2 citas."),
    );
    expect(result.current.pending).toBeNull();
  });
});
