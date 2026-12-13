import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { LoginInput } from '../../types/Auth';
import { useAuth } from '../../hooks/useAuth';

/**
 * Formulario de inicio de sesión con React Hook Form.
 * @returns Formulario y posibles errores de autenticación.
 */
export default function LoginPage() {
    /** Estado y acciones de autenticación necesarios para esta pantalla. */
    const { login, isLoggingIn, sessionError } = useAuth();
    /** Mensaje de error devuelto por el Context. */
    const [error, setError] = useState('');
    /** Registra y valida las credenciales antes del login. */
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>();

    /**
     * Envía credenciales válidas al Context de autenticación.
     * @param input Credenciales validadas.
     * @returns Promesa de la solicitud de acceso.
     */
    const submit = async (input: LoginInput) => {
        if (isLoggingIn) return;
        setError('');
        try {
            await login({ username: input.username.trim(), password: input.password });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al iniciar sesión.');
        }
    };

    return (
        <>
            <h1>Iniciar sesión</h1>
            <p>Accede al panel con una cuenta de administrador.</p>
            {(error || sessionError) && <div className="status-error" role="alert">{error || sessionError}</div>}
            <form onSubmit={handleSubmit(submit)} className="entity-form" noValidate>
                <label htmlFor="login-username">Nombre de usuario:</label>
                <input id="login-username" autoComplete="username" aria-invalid={Boolean(errors.username)}
                    {...register('username', { required: 'Introduce tu usuario.', validate: value => !!value.trim() || 'Introduce tu usuario.' })} />
                {errors.username && <span className="status-error" role="alert">{errors.username.message}</span>}
                <label htmlFor="login-password">Contraseña:</label>
                <input id="login-password" type="password" autoComplete="current-password" aria-invalid={Boolean(errors.password)}
                    {...register('password', { required: 'Introduce tu contraseña.' })} />
                {errors.password && <span className="status-error" role="alert">{errors.password.message}</span>}
                <button type="submit" className="btn-submit" disabled={isLoggingIn || isSubmitting}>
                    {isLoggingIn ? 'Entrando...' : 'Iniciar sesión'}
                </button>
            </form>
        </>
    );
}
