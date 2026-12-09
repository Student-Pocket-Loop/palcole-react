import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { User } from '../../types/User';
import type { UserInput } from '../../types/UserInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Formulario para crear usuario en el backend.
 * @returns Formulario y estado de la operación.
 */
export default function UserForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<User, Error, UserInput>({
        mutationFn: (newEntity) => saveEntity<User>('/users/', 'POST', newEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['users'] });
        }
    });

    /**
     * Recoge los datos del formulario y solicita la creación real.
     * @param event Evento de envío del formulario.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (mutation.isPending) return;
        const formData = new FormData(event.currentTarget);
        const newEntity: UserInput = {
            username: String(formData.get('username') ?? '').trim(),
            email: String(formData.get('email') ?? '').trim(),
            password: String(formData.get('password') ?? ''),
        };
        mutation.mutate(newEntity);
    };

    return (
        <>
            {mutation.isError && (
                <div className="status-error" role="alert">Error al insertar: {mutation.error.message}</div>
            )}
            {mutation.isSuccess ? (
                <div className="status-success" role="status">Registro insertado correctamente en la base de datos.</div>
            ) : (
            <form onSubmit={handleSubmit} className="entity-form">
                <label htmlFor="username">Nombre de usuario:</label>
                <input type="text" id="username" name="username" maxLength={100} required autoComplete="username" />

                <label htmlFor="email">Email:</label>
                <input type="email" id="email" name="email" maxLength={150} required autoComplete="email" />

                <label htmlFor="password">Contraseña:</label>
                <input type="password" id="password" name="password" maxLength={255} required autoComplete="new-password" />

                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Enviando...' : 'Insertar'}
                </button>
            </form>
            )}
        </>
    );
}
