import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Category } from '../../types/Category';
import type { CategoryInput } from '../../types/CategoryInput';
import categoriesMock from '../../data/categories.json';
import { getEntity, saveEntity } from '../../client/entityApi';
import MockNotice from '../../components/common/MockNotice';

/**
 * Edita los atributos admitidos por el backend para categoría.
 * @returns Formulario de actualización de registros reales.
 */
export default function UpdateCategoryPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    /** Endpoint real utilizado para consultar y actualizar el registro. */
    const endpoint = `/categories/${id}`;

    /** Consulta del registro que proporciona los valores iniciales del formulario. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['categories', id],
        queryFn: () => getEntity<Category>(endpoint, categoriesMock as Category[], (entity) => entity.categoryId === Number(id)),
        enabled: Boolean(id),
        retry: false
    });

    const category = result?.data;
    /** Identifica si el registro recuperado pertenece al respaldo simulado. */
    const isMock = result?.source === 'mock';

    /** Mutación que envía únicamente los campos editables y actualiza la caché. */
    const mutation = useMutation<Category, Error, CategoryInput>({
        mutationFn: (updatedEntity) => saveEntity<Category>(endpoint, 'PUT', updatedEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['categories'] });
            navigate(`/categories/${id}`);
        }
    });

    /**
     * Envía únicamente los atributos editables al servidor.
     * @param event Evento de envío del formulario.
     * @returns No devuelve ningún valor.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isMock || isFetching || mutation.isPending || !category) return;
        const formData = new FormData(event.currentTarget);
        const updatedEntity: CategoryInput = {
            name: String(formData.get('name') ?? '').trim(),
        };
        mutation.mutate(updatedEntity);
    };

    if (isLoading) return <p className="status-loading">Cargando datos...</p>;
    if (isError || !category) {
        return (
            <section className="form-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/categories" className="form-back-link">← Volver al listado</Link>
            </section>
        );
    }

    if (isMock) {
        return (
            <section className="form-page">
                <MockNotice
                    onRetry={() => navigate('/categories')}
                    retryLabel="Volver al listado y reintentar"
                    isFetching={isFetching}
                />
                <p>No se pueden editar datos simulados.</p>
                <Link to="/categories" className="form-back-link">← Volver al listado</Link>
            </section>
        );
    }

    return (
        <section className="form-page">
            <h1>Editar categoría #{category.categoryId}</h1>

            {mutation.isError && (
                <div className="status-error" role="alert">Error al actualizar: {mutation.error.message}</div>
            )}

            <form key={category.categoryId} onSubmit={handleSubmit} className="entity-form">
                <label htmlFor="name">Nombre de la categoría:</label>
                <input type="text" id="name" name="name" defaultValue={category.name} maxLength={100} required />

                <button type="submit" className="btn-submit" disabled={isFetching || mutation.isPending}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </form>

            <Link to={`/categories/${id}`} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
