import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../../hooks/useAuth';

/**
 * Formulario de inicio de sesión, adaptado del ejemplo del profesor.
 * @returns Formulario y posibles errores de autenticación.
 */
export default function LoginPage() {
    const { login, isLoggingIn, sessionError } = useAuth();
    /** Nombre de usuario introducido en el formulario de acceso. */
    const [username, setUsername] = useState('');
    /** Contraseña introducida en memoria durante el login; no se guarda en localStorage. */
    const [password, setPassword] = useState('');
    /** Mensaje de error local del formulario. */
    const [error, setError] = useState('');

    /**
     * Valida las credenciales y solicita el inicio de sesión al Context.
     * @param event Evento de envío del formulario.
     * @returns Promesa que finaliza cuando termina la solicitud.
     */
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        if (!username.trim() || !password) {
            setError('Rellena el usuario y la contraseña.');
            return;
        }
        if (isLoggingIn) return;
        try {
            await login({ username: username.trim(), password });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al iniciar sesión.');
        }
    };

    return (
        <>
            <h1>Iniciar sesión</h1>
            <p>Accede al panel con una cuenta de administrador.</p>
            {(error || sessionError) && <div className="status-error" role="alert">{error || sessionError}</div>}
            <form onSubmit={handleSubmit} className="entity-form">
                <label htmlFor="login-username">Nombre de usuario:</label>
                <input id="login-username" name="username" autoComplete="username" value={username}
                    onChange={event => setUsername(event.target.value)} required />
                <label htmlFor="login-password">Contraseña:</label>
                <input id="login-password" name="password" type="password" autoComplete="current-password"
                    value={password} onChange={event => setPassword(event.target.value)} required />
                <button type="submit" className="btn-submit" disabled={isLoggingIn}>
                    {isLoggingIn ? 'Entrando...' : 'Iniciar sesión'}
                </button>
            </form>
        </>
    );
}
