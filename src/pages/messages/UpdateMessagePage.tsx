import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Message } from '../../types/Message';
import type { MessageUpdateInput } from '../../types/MessageUpdateInput';
import messagesMock from '../../data/messages.json';
import { getEntity, saveEntity } from '../../client/entityApi';
import MockNotice from '../../components/common/MockNotice';

/**
 * Edita los atributos admitidos por el backend para mensaje.
 * @returns Formulario de actualización de registros reales.
 */
export default function UpdateMessagePage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    /** Endpoint real utilizado para consultar y actualizar el registro. */
    const endpoint = `/messages/${id}`;

    /** Consulta del registro que proporciona los valores iniciales del formulario. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['messages', id],
        queryFn: () => getEntity<Message>(endpoint, messagesMock as Message[], (entity) => entity.messageId === Number(id)),
        enabled: Boolean(id),
        retry: false
    });

    const message = result?.data;
    /** Identifica si el registro recuperado pertenece al respaldo simulado. */
    const isMock = result?.source === 'mock';

    /** Mutación que envía únicamente los campos editables y actualiza la caché. */
    const mutation = useMutation<Message, Error, MessageUpdateInput>({
        mutationFn: (updatedEntity) => saveEntity<Message>(endpoint, 'PUT', updatedEntity),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['messages'] });
            navigate(`/messages/${id}`);
        }
    });

    /**
     * Envía únicamente los atributos editables al servidor.
     * @param event Evento de envío del formulario.
     * @returns No devuelve ningún valor.
     */
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isMock || isFetching || mutation.isPending || !message) return;
        const formData = new FormData(event.currentTarget);
        const updatedEntity: MessageUpdateInput = {
            content: String(formData.get('content') ?? '').trim(),
        };
        mutation.mutate(updatedEntity);
    };

    if (isLoading) return <p className="status-loading">Cargando datos...</p>;
    if (isError || !message) {
        return (
            <section className="form-page">
                <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
                <Link to="/messages" className="form-back-link">← Volver al listado</Link>
            </section>
        );
    }

    if (isMock) {
        return (
            <section className="form-page">
                <MockNotice
                    onRetry={() => navigate('/messages')}
                    retryLabel="Volver al listado y reintentar"
                    isFetching={isFetching}
                />
                <p>No se pueden editar datos simulados.</p>
                <Link to="/messages" className="form-back-link">← Volver al listado</Link>
            </section>
        );
    }

    return (
        <section className="form-page">
            <h1>Editar mensaje #{message.messageId}</h1>

            {mutation.isError && (
                <div className="status-error" role="alert">Error al actualizar: {mutation.error.message}</div>
            )}

            <form key={message.messageId} onSubmit={handleSubmit} className="entity-form">
                <label htmlFor="content">Contenido del mensaje:</label>
                <textarea id="content" name="content" defaultValue={message.content} rows={4} required />

                <button type="submit" className="btn-submit" disabled={isFetching || mutation.isPending}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </form>

            <Link to={`/messages/${id}`} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
