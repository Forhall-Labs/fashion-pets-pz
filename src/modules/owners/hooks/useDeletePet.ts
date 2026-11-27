"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { translateBusinessRuleError } from "@/modules/shared/lib/api-errors";
import { petsApi } from "@/modules/shared/lib/pets-api";
import type { Pet } from "@/modules/shared/types";

// Botón "Eliminar" de la ficha del dueño, pensado para quitar mascotas
// duplicadas (pedido del usuario, 2026-11-26). Pide confirmación; si la
// mascota tiene citas, el API la rechaza con 409 y se muestra su mensaje
// ("borrá la copia que no tiene citas").
export function useDeletePet() {
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<Pet | null>(null);
  const [error, setError] = useState<string | null>(null);

  const removal = useMutation({
    mutationFn: (pet: Pet) => petsApi.remove(pet.id),
    onSuccess: async () => {
      setPending(null);
      // La ficha del dueño, la lista de dueños (cuenta mascotas), la agenda
      // y la lista de espera (sus entradas se borran con la mascota).
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["pets"] }),
        queryClient.invalidateQueries({ queryKey: ["owners"] }),
        queryClient.invalidateQueries({ queryKey: ["waiting-list"] }),
      ]);
    },
    onError: (err: unknown) => {
      setPending(null);
      setError(translateBusinessRuleError(err));
    },
  });

  return {
    pending,
    ask: (pet: Pet) => setPending(pet),
    cancel: () => setPending(null),
    confirm: () => {
      if (pending) removal.mutate(pending);
    },
    deleting: removal.isPending,
    error,
    clearError: () => setError(null),
  };
}
