import { useState } from 'react';

import { useAuth } from '../../hooks/useAuth';
import { MOCK_MODE } from '../../client/mockMode';

import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';

/**
 * Pantalla inicial pública de autenticación.
 *
 * En modo mock únicamente permite iniciar sesión
 * con las credenciales de prueba.
 *
 * @returns Pantalla de autenticación.
 */
export default function AuthPage() {

    /** Estado y acciones de autenticación necesarios para esta pantalla. */
    const {
        hasToken,
        user,
        isLoading,
        sessionError,
        logout,
        retryProfile
    } = useAuth();

    /** Estado que alterna entre los formularios de inicio de sesión y registro. */
    const [showRegister, setShowRegister] =
        useState(false);

    if (isLoading) {
        return (
            <p className="status-loading">
                Comprobando sesión...
            </p>
        );
    }

    if (hasToken) {

        return (
            <section className="form-page auth-page">

                <h1>
                    {user
                        ? 'Acceso restringido'
                        : 'Comprobar sesión'}
                </h1>

                <div
                    className="status-error"
                    role="alert"
                >
                    {user
                        ? 'Tu cuenta no tiene acceso al panel de administración. Se requiere el rol ADMIN y una cuenta activa.'
                        : sessionError ??
                          'No se ha podido recuperar el perfil.'}
                </div>

                {!user && (
                    <button
                        type="button"
                        className="btn-submit"
                        onClick={retryProfile}
                    >
                        Reintentar conexión
                    </button>
                )}

                <button
                    type="button"
                    className="form-back-link"
                    onClick={logout}
                >
                    Cerrar sesión
                </button>

            </section>
        );
    }

    return (
        <section className="form-page auth-page">

            {showRegister && !MOCK_MODE ? (

                <RegisterPage
                    onRegistered={() => setShowRegister(false)}
                />

            ) : (

                <>
                    <LoginPage />

                    {!MOCK_MODE && (
                        <button
                            type="button"
                            className="form-back-link"
                            onClick={() => setShowRegister(true)}
                        >
                            ¿No tienes cuenta? Registrarse
                        </button>
                    )}
                </>
            )}

        </section>
    );
}
