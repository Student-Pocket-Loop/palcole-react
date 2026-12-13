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
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Estado que indica si existe un token de acceso guardado. */
    const [hasToken, setHasToken] = useState(() => Boolean(getAccessToken()));
    /** Mensaje de sesión caducada o inválida que se presenta al usuario. */
    const [sessionMessage, setSessionMessage] = useState<string | null>(null);

    /** Consulta del perfil autenticado, habilitada únicamente si existe token. */
    const profileQuery = useQuery({
        queryKey: ['profile'],
        queryFn: getMyProfile,
        enabled: hasToken,
        retry: false,
        staleTime: 30_000,
        refetchInterval: 60_000
    });

    /** Mutación de login real que obtiene y almacena los tokens de Spring. */
    const loginMutation = useMutation({
        /**
         * Solicita y almacena los tokens de una sesión real.
         * @param input Credenciales del formulario de acceso.
         * @returns Promesa que finaliza al almacenar los tokens.
         */
        mutationFn: async (input: LoginInput) => {
            /** Tokens devueltos por la petición de inicio de sesión. */
            const tokens = await loginRequest(input);
            saveTokens(tokens);
        },
        retry: false,
        /**
         * Actualiza el estado de sesión y limpia las consultas anteriores tras autenticar.
         * @returns No devuelve ningún valor.
         */
        onSuccess: () => {
            // Nunca reutilizamos datos de una cuenta anterior.
            queryClient.removeQueries();
            setSessionMessage(null);
            setHasToken(true);
        }
    });

    /** Escucha las renovaciones inválidas notificadas por el cliente HTTP. */
    useEffect(() => {
        /**
         * Gestiona el evento de caducidad eliminando la sesión y la caché de consultas.
         * @returns No devuelve ningún valor.
         */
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
     * @returns Promesa que finaliza al completarse el inicio de sesión.
     */
    const login = async (input: LoginInput): Promise<void> => {
        setSessionMessage(null);
        await loginMutation.mutateAsync(input);
    };

    /** Cierra la sesión y elimina todos los datos de la caché.
     * @returns No devuelve ningún valor.
     */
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
    /** Indica si el error del perfil es temporal y permite conservar los datos de sesión ya comprobados. */
    const temporaryFailure = profileQuery.error instanceof ApiError &&
        (profileQuery.error.status === 0 || profileQuery.error.status >= 500);
    /** Perfil validado, conservado ante un fallo temporal si ya se había recuperado. */
    const user = hasToken && (!profileQuery.isError || temporaryFailure) ? profileQuery.data ?? null : null;
    /** Permite el acceso administrativo si el perfil tiene rol ADMIN y está activo y desbloqueado. */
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
            /**
             * Vuelve a solicitar el perfil autenticado.
             * @returns No devuelve ningún valor.
             */
            retryProfile: () => { void profileQuery.refetch(); }
        }}>
            {children}
        </AuthContext.Provider>
    );
}
