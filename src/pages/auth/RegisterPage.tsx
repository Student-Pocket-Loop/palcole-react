import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { registerRequest } from '../../client/authApi';

/** Regla de contraseña del ejemplo de autenticación del profesor. */
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

/** Propiedades del formulario de registro. */
interface RegisterPageProps {
    /** Acción para volver al formulario de login. */
    onRegistered: () => void;
}

/**
 * Permite registrar un usuario con las reglas del ejemplo y el email de Palcole.
 * @param props Acción para cambiar al login.
 * @returns Formulario y resultado de la petición.
 */
export default function RegisterPage({ onRegistered }: RegisterPageProps) {
    /** Nombre de usuario que se desea registrar. */
    const [username, setUsername] = useState('');
    /** Correo electrónico de la cuenta que se desea registrar. */
    const [email, setEmail] = useState('');
    /** Contraseña introducida para el registro, mantenida en memoria del formulario. */
    const [password, setPassword] = useState('');
    /** Mensaje de validación local o de error del registro. */
    const [error, setError] = useState('');
    /** Mutación que registra una cuenta real mediante la API de autenticación. */
    const mutation = useMutation({ mutationFn: registerRequest, retry: false });

    /**
     * Comprueba los campos y registra el usuario en la API.
     * @param event Evento de envío del formulario.
     * @returns No devuelve ningún valor.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (mutation.isPending) return;
        mutation.reset();
        setError('');
        if (username.trim().length < 3) {
            setError('El usuario debe tener al menos 3 caracteres.');
            return;
        }
        if (!PASSWORD_REGEX.test(password)) {
            setError('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un símbolo.');
            return;
        }
        mutation.mutate({ username: username.trim(), email: email.trim(), password });
    };

    if (mutation.isSuccess) return (
        <>
            <h1>Registro completado</h1>
            <div className="status-success" role="status">Cuenta creada correctamente.</div>
            <p>El backend asigna el rol USER. Para acceder al panel necesitas que un administrador autorizado te conceda el rol ADMIN.</p>
            <button type="button" className="btn-submit" onClick={onRegistered}>Volver al inicio de sesión</button>
        </>
    );

    return (
        <>
            <h1>Registrarse</h1>
            <p>Crea una cuenta en Palcole.</p>
            {(error || mutation.isError) && <div className="status-error" role="alert">{error || mutation.error?.message}</div>}
            <form onSubmit={handleSubmit} className="entity-form">
                <label htmlFor="register-username">Nombre de usuario:</label>
                <input id="register-username" name="username" autoComplete="username" value={username}
                    onChange={event => setUsername(event.target.value)} required />
                <label htmlFor="register-email">Correo electrónico:</label>
                <input id="register-email" name="email" type="email" autoComplete="email" value={email}
                    onChange={event => setEmail(event.target.value)} required />
                <label htmlFor="register-password">Contraseña:</label>
                <input id="register-password" name="password" type="password" autoComplete="new-password" value={password}
                    onChange={event => setPassword(event.target.value)} required />
                <small>Al menos 8 caracteres, una mayúscula, una minúscula, un número y un símbolo.</small>
                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Registrando...' : 'Registrarme'}
                </button>
            </form>
            <button type="button" className="form-back-link" onClick={onRegistered} disabled={mutation.isPending}>
                ¿Ya tienes cuenta? Iniciar sesión
            </button>
        </>
    );
}
