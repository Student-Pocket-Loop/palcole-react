import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Permite consultar la sesión desde cualquier componente del AuthProvider.
 * @returns Estado y operaciones de autenticación.
 */
export function useAuth() {
    /** Contexto de autenticación recuperado del proveedor. */
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth se debe usar dentro de un AuthProvider');
    return context;
}
