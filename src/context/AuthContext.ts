import { createContext } from 'react';
import type { AuthUser, LoginInput } from '../types/Auth';

/** Estado y operaciones de autenticación compartidos en toda la aplicación. */
export interface AuthContextValue {
    /** Perfil autenticado, si existe. */
    user: AuthUser | null;
    /** Indica que hay un token guardado. */
    hasToken: boolean;
    /** Indica que se está comprobando la sesión inicial. */
    isLoading: boolean;
    /** Indica que el perfil ha sido validado. */
    isAuthenticated: boolean;
    /** Indica que el usuario tiene permisos de administración. */
    isAdmin: boolean;
    /** Indica que el login está en curso. */
    isLoggingIn: boolean;
    /** Error al iniciar o comprobar la sesión. */
    sessionError: string | null;
    /** Solicita el inicio de sesión. */
    login: (input: LoginInput) => Promise<void>;
    /** Elimina la sesión local y la caché. */
    logout: () => void;
    /** Reintenta la consulta del perfil. */
    retryProfile: () => void;
}

/** Contexto compartido, sin un valor ficticio por defecto. */
export const AuthContext = createContext<AuthContextValue | null>(null);
