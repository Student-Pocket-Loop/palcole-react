import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import type { RegisterInput } from '../../types/Auth';
import { registerRequest } from '../../client/authApi';

/** Regla de contraseña del ejemplo de autenticación del profesor. */
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

/** Propiedades del formulario de registro. */
interface RegisterPageProps {
    /** Acción para volver al formulario de login. */
    onRegistered: () => void;
}

/**
 * Registra una cuenta mediante React Hook Form y React Query.
 * @param props Acción para cambiar al login.
 * @returns Formulario y resultado de la petición.
 */
export default function RegisterPage({ onRegistered }: RegisterPageProps) {
    /** Mutación que registra una cuenta real mediante la API. */
    const mutation = useMutation({ mutationFn: registerRequest, retry: false });
    /** Registro de campos y reglas de validación. */
    const { register, handleSubmit, formState: { errors } } = useForm<RegisterInput>();

    /**
     * Envía los datos de registro validados al servidor.
     * @param input Datos de la nueva cuenta.
     * @returns No devuelve ningún valor.
     */
    const submit = (input: RegisterInput) => {
        if (mutation.isPending || mutation.isSuccess) return;
        mutation.mutate({ username: input.username.trim(), email: input.email.trim(), password: input.password });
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
            {mutation.isError && <div className="status-error" role="alert">{mutation.error.message}</div>}
            <form onSubmit={handleSubmit(submit)} className="entity-form" noValidate>
                <label htmlFor="register-username">Nombre de usuario:</label>
                <input id="register-username" autoComplete="username" maxLength={100} aria-invalid={Boolean(errors.username)}
                    {...register('username', { required: 'Introduce un usuario.', maxLength: { value: 100, message: 'Máximo 100 caracteres.' },
                        /**
                         * Comprueba la longitud del nombre de usuario una vez normalizado.
                         * @param value Valor que se desea validar.
                         * @returns true si es válido o un mensaje de error.
                         */
                        validate: value => value.trim().length >= 3 || 'El usuario debe tener al menos 3 caracteres.' })} />
                {errors.username && <span className="status-error" role="alert">{errors.username.message}</span>}
                <label htmlFor="register-email">Correo electrónico:</label>
                <input id="register-email" type="email" autoComplete="email" maxLength={150} aria-invalid={Boolean(errors.email)}
                    {...register('email', { required: 'Introduce un correo.', maxLength: { value: 150, message: 'Máximo 150 caracteres.' },
                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Introduce un correo electrónico válido.' } })} />
                {errors.email && <span className="status-error" role="alert">{errors.email.message}</span>}
                <label htmlFor="register-password">Contraseña:</label>
                <input id="register-password" type="password" autoComplete="new-password" maxLength={255} aria-invalid={Boolean(errors.password)}
                    {...register('password', { required: 'Introduce una contraseña.', maxLength: { value: 255, message: 'Máximo 255 caracteres.' },
                        pattern: { value: PASSWORD_REGEX, message: 'Usa al menos 8 caracteres, una mayúscula, una minúscula, un número y un símbolo.' } })} />
                {errors.password && <span className="status-error" role="alert">{errors.password.message}</span>}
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
