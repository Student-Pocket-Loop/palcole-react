import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Role } from '../../types/Role';
import type { RoleInput } from '../../types/RoleInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Formulario para crear rol en el backend.
 * @returns Formulario y estado de la operación.
 */
export default function RoleForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<Role, Error, RoleInput>({
        mutationFn: (newEntity) => saveEntity<Role>('/roles/', 'POST', newEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['roles'] });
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
        const newEntity: RoleInput = {
            name: String(formData.get('name') ?? '').trim(),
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
                <label htmlFor="name">Nombre del rol:</label>
                <input type="text" id="name" name="name" maxLength={100} required />

                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Enviando...' : 'Insertar'}
                </button>
            </form>
            )}
        </>
    );
}
