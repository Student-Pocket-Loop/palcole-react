import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Category } from '../../types/Category';
import type { CategoryInput } from '../../types/CategoryInput';
import { saveEntity } from '../../client/entityApi';

/**
 * Formulario para crear categoría en el backend.
 * @returns Formulario y estado de la operación.
 */
export default function CategoryForm() {
    const queryClient = useQueryClient();
    const mutation = useMutation<Category, Error, CategoryInput>({
        mutationFn: (newEntity) => saveEntity<Category>('/categories/', 'POST', newEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['categories'] });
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
        const newEntity: CategoryInput = {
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
                <label htmlFor="name">Nombre de la categoría:</label>
                <input type="text" id="name" name="name" maxLength={100} required />

                <button type="submit" className="btn-submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Enviando...' : 'Insertar'}
                </button>
            </form>
            )}
        </>
    );
}
