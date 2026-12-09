import { QueryClient } from "@tanstack/react-query";

/** Instancia compartida de React Query que administra la caché, las consultas y las mutaciones de Palcole. */
export const PalcoleClient = new QueryClient();