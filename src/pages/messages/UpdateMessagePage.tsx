import { FormTextarea } from '../../components/common/FormFields';
import ValidatedForm from '../../components/common/ValidatedForm';
import { MOCK_MODE } from '../../client/mockMode';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { id } = useParams<{ id: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Mantiene los registros mock separados de los reales. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Identificador entero positivo. */
    const validId = Number.isSafeInteger(Number(id)) && Number(id) > 0;
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Endpoint real utilizado para consultar y actualizar el registro. */
    const endpoint = `/messages/${id}`;

    /** Consulta del registro que proporciona los valores iniciales del formulario. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['messages', id, 'edit', mockOnly ? 'mock' : 'api'],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<Message>(endpoint, messagesMock as Message[], (entity) => entity.messageId === Number(id), mockOnly),
        enabled: validId,
        retry: false
    });

    /** Registro de mensaje recuperado por la consulta. */
    const message = result?.data;
    /** Identifica si el registro recuperado pertenece al respaldo simulado. */
    const isMock = mockOnly || result?.source === 'mock';

    /** Mutación que envía únicamente los campos editables y actualiza la caché. */
    const mutation = useMutation<Message, Error, MessageUpdateInput>({
        /**
         * Valida las condiciones de escritura y envía los datos admitidos al backend.
         * @param updatedEntity Datos de entrada de la operación.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: (updatedEntity) => {
            if (isMock || isFetching || !validId || !message) throw new Error('No se puede editar este registro.');
            return saveEntity<Message>(endpoint, 'PUT', updatedEntity);
        },
        retry: false,
        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @returns No devuelve ningún valor.
         */
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['messages'] });
            navigate(`/messages/${id}`);
        }
    });

    /**
     * Envía únicamente los atributos editables al servidor.
     * @param formData Datos validados por React Hook Form.
     * @returns No devuelve ningún valor.
     */
    const submitValid = (formData: FormData) => {
        if (!validId || isMock || isFetching || mutation.isPending || !message) return;
        /** DTO con los atributos editables que se enviarán al servidor. */
        const updatedEntity: MessageUpdateInput = {
            content: String(formData.get('content') ?? '').trim(),
        };
        mutation.mutate(updatedEntity);
    };

    if (isLoading) return <p className="status-loading">Cargando datos...</p>;
    if (!validId || isError || !message) {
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

            <ValidatedForm key={message.messageId} onValid={submitValid} disabled={isFetching || mutation.isPending}>
                <label htmlFor="content">Contenido del mensaje:</label>
                <FormTextarea id="content" name="content" defaultValue={message.content} rows={4} required />

                <button type="submit" className="btn-submit" disabled={isFetching || mutation.isPending}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </ValidatedForm>

            <Link to={`/messages/${id}`} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
