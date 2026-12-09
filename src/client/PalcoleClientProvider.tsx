import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { PalcoleClient } from './PalcoleClient';

/** Propiedades del proveedor de la caché de React Query. */
interface PalcoleClientProviderProps {
  /** Componentes descendientes que comparten el cliente de consultas. */
  children: ReactNode;
}

/**
 * Proporciona la misma instancia de QueryClient a toda la aplicación.
 * @param props Componentes descendientes que utilizarán React Query.
 * @returns Proveedor que habilita las consultas y mutaciones compartidas.
 */
export default function PalcoleClientProvider({ children }: PalcoleClientProviderProps) {
    return (
        <QueryClientProvider client={PalcoleClient}>
            {children}
        </QueryClientProvider>
    );
}
