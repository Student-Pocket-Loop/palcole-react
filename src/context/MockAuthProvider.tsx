import { useState } from 'react';
import type { ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { AuthContext } from './AuthContext';
import { MOCK_MODE } from '../client/mockMode';
import type { AuthUser, LoginInput } from '../types/Auth';

import usersMock from '../data/users.json';
import rolesMock from '../data/roles.json';

/** Nombre del administrador simulado. */
const MOCK_USERNAME = 'admin_palcole';

/** Contraseña ficticia utilizada únicamente en desarrollo. */
const MOCK_PASSWORD = 'PalcoleMock123!';

/** Clave de la sesión simulada en sessionStorage. */
const MOCK_SESSION_KEY = 'palcole_mock_session';

/** Propiedades del proveedor de autenticación simulada. */
interface MockAuthProviderProps {

    /** Componentes descendientes del proveedor. */
    children: ReactNode;
}

/**
 * Recupera el administrador de los archivos JSON.
 *
 * @returns Perfil simulado o null si no está disponible.
 */
function getMockAdmin(): AuthUser | null {

    if (!MOCK_MODE) return null;

    /** Busca la cuenta ficticia de administrador en los datos locales. */
    const user = usersMock.find(
        user => user.username === MOCK_USERNAME
    );

    if (!user || !user.isEnabled || user.isLocked) {
        return null;
    }

    /** Resuelve el rol del usuario simulado mediante su identificador. */
    const role = rolesMock.find(
        role => role.roleId === user.rolesRoleId
    );

    if (role?.name !== 'ADMIN') {
        return null;
    }

    return {
        ...user,
        userRolName: role.name
    };
}

/**
 * Gestiona una sesión simulada exclusivamente en desarrollo.
 *
 * @param props Componentes descendientes.
 * @returns Proveedor del contexto de autenticación mock.
 */
export default function MockAuthProvider({
    children
}: MockAuthProviderProps) {

    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();

    /** Perfil simulado en memoria, recuperable desde la sesión de la pestaña. */
    const [user, setUser] = useState<AuthUser | null>(() => {

        if (
            MOCK_MODE &&
            sessionStorage.getItem(MOCK_SESSION_KEY) === '1'
        ) {
            return getMockAdmin();
        }

        return null;
    });

    /** Mutación local que valida las credenciales de prueba sin llamar al servidor. */
    const loginMutation = useMutation({

        /** Valida las credenciales ficticias y recupera el administrador mock activo. */
        mutationFn: async (
            input: LoginInput
        ): Promise<AuthUser> => {

            if (!MOCK_MODE) {
                throw new Error(
                    'El modo mock está desactivado.'
                );
            }

            if (
                input.username !== MOCK_USERNAME ||
                input.password !== MOCK_PASSWORD
            ) {
                throw new Error(
                    'Usuario o contraseña mock incorrectos.'
                );
            }

            /** Perfil de administrador ficticio recuperado de los datos locales. */
            const mockUser = getMockAdmin();

            if (!mockUser) {
                throw new Error(
                    'No se encuentra el administrador mock.'
                );
            }

            return mockUser;
        },

        retry: false,

        /** Limpia la caché y conserva la sesión simulada de la pestaña. */
        onSuccess: mockUser => {

            queryClient.removeQueries();

            sessionStorage.setItem(
                MOCK_SESSION_KEY,
                '1'
            );

            setUser(mockUser);
        }
    });

    /**
     * Inicia sesión utilizando las credenciales simuladas.
     *
     * @param input Credenciales del formulario.
     * @returns Promesa que finaliza al completarse el inicio de sesión.
     */
    const login = async (
        input: LoginInput
    ): Promise<void> => {

        await loginMutation.mutateAsync(input);
    };

    /**
     * Cierra la sesión simulada y limpia la caché.
     * @returns No devuelve ningún valor.
     */
    const logout = (): void => {

        sessionStorage.removeItem(MOCK_SESSION_KEY);

        setUser(null);

        loginMutation.reset();

        void queryClient.cancelQueries();

        queryClient.clear();
    };

    /**
     * Recupera nuevamente el perfil simulado.
     * @returns No devuelve ningún valor.
     */
    const retryProfile = (): void => {

        if (
            MOCK_MODE &&
            sessionStorage.getItem(MOCK_SESSION_KEY) === '1'
        ) {
            setUser(getMockAdmin());
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                hasToken: false,
                isLoading: false,
                isAuthenticated: Boolean(user),
                isAdmin: user?.userRolName === 'ADMIN',
                isLoggingIn: loginMutation.isPending,
                sessionError: null,
                login,
                logout,
                retryProfile
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
