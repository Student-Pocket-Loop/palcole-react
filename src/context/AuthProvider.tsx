import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthContext } from './AuthContext';
import { getMyProfile, loginRequest } from '../client/authApi';
import { ApiError } from '../client/apiRequest';
import { clearTokens, getAccessToken, saveTokens, SESSION_EXPIRED_EVENT } from '../client/authTokens';
import type { LoginInput } from '../types/Auth';

/** Propiedades del proveedor de autenticación. */
interface AuthProviderProps {
    /** Componentes que necesitan acceder a la sesión. */
    children: ReactNode;
}

/**
 * Gestiona la sesión con Context y React Query, siguiendo el ejemplo del profesor.
 * @param props Componentes descendientes.
 * @returns Proveedor del estado de autenticación.
 */
export default function AuthProvider({ children }: AuthProviderProps) {
    const queryClient = useQueryClient();
    const [hasToken, setHasToken] = useState(() => Boolean(getAccessToken()));
    const [sessionMessage, setSessionMessage] = useState<string | null>(null);

    const profileQuery = useQuery({
        queryKey: ['profile'],
        queryFn: getMyProfile,
        enabled: hasToken,
        retry: false,
        staleTime: 30_000,
        refetchInterval: 60_000
    });

    const loginMutation = useMutation({
        mutationFn: async (input: LoginInput) => {
            const tokens = await loginRequest(input);
            saveTokens(tokens);
        },
        retry: false,
        onSuccess: () => {
            // Nunca reutilizamos datos de una cuenta anterior.
            queryClient.removeQueries();
            setSessionMessage(null);
            setHasToken(true);
        }
    });

    /** Escucha las renovaciones inválidas notificadas por el cliente HTTP. */
    useEffect(() => {
        const handleExpired = () => {
            setHasToken(false);
            setSessionMessage('La sesión ha caducado. Inicia sesión de nuevo.');
            void queryClient.cancelQueries();
            queryClient.clear();
        };
        window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
        return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    }, [queryClient]);

    /**
     * Inicia sesión; la consulta del perfil verifica posteriormente el rol.
     * @param input Credenciales del formulario.
     */
    const login = async (input: LoginInput): Promise<void> => {
        setSessionMessage(null);
        await loginMutation.mutateAsync(input);
    };

    /** Cierra la sesión y elimina todos los datos de la caché. */
    const logout = () => {
        clearTokens();
        setHasToken(false);
        setSessionMessage(null);
        loginMutation.reset();
        void queryClient.cancelQueries();
        queryClient.clear();
    };

    // Una sesión ya verificada puede seguir consultando mocks ante fallos temporales.
    // Una recarga sin conexión no concede acceso: aún no se ha verificado el perfil.
    const temporaryFailure = profileQuery.error instanceof ApiError &&
        (profileQuery.error.status === 0 || profileQuery.error.status >= 500);
    const user = hasToken && (!profileQuery.isError || temporaryFailure) ? profileQuery.data ?? null : null;
    const isAdmin = user?.userRolName === 'ADMIN' && user.isEnabled === true && user.isLocked === false;

    return (
        <AuthContext.Provider value={{
            user,
            hasToken,
            isLoading: hasToken && profileQuery.isPending,
            isAuthenticated: Boolean(user),
            isAdmin,
            isLoggingIn: loginMutation.isPending,
            sessionError: sessionMessage ?? (hasToken && profileQuery.isError ? profileQuery.error.message : null),
            login,
            logout,
            retryProfile: () => { void profileQuery.refetch(); }
        }}>
            {children}
        </AuthContext.Provider>
    );
}
