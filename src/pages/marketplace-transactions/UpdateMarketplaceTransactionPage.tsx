import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { MarketplaceTransaction } from '../../types/MarketplaceTransaction';
import type { MarketplaceTransactionUpdateInput } from '../../types/MarketplaceTransactionUpdateInput';
import transactionsMock from '../../data/marketplace-transactions.json';
import { getEntity, saveEntity } from '../../client/entityApi';
import { MOCK_MODE } from '../../client/mockMode';
import { FormInput } from '../../components/common/FormFields';
import ValidatedForm from '../../components/common/ValidatedForm';
import MockNotice from '../../components/common/MockNotice';

/**
 * Consulta y actualiza reserva con el DTO autorizado por el backend.
 * Mantiene los registros simulados en solo lectura.
 * @returns Formulario de actualización o aviso si no se puede editar.
 */
export default function UpdateMarketplaceTransactionPage() {
    /** Parámetros de ruta que identifican el registro solicitado. */
    const { id } = useParams<{ id: string }>();
    /** Parámetros de búsqueda de la URL utilizados para conservar la selección o el origen de los datos. */
    const [searchParams] = useSearchParams();
    /** Función de navegación de React Router para volver al detalle o al listado. */
    const navigate = useNavigate();
    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();
    /** Conserva la procedencia mock incluso al acceder por URL directa. */
    const mockOnly = MOCK_MODE || searchParams.get('mock') === '1';
    /** Comprueba que los identificadores de ruta son válidos. */
    const validIds = Number.isSafeInteger(Number(id)) && Number(id) > 0;
    /** Ruta del registro original, utilizada para GET y PUT. */
    const endpoint = `/marketplace-transactions/${id}`;
    /** Ruta del listado. */
    const listPath = '/marketplace-transactions';

    /** Recupera los valores iniciales y separa la caché real de la simulada. */
    const { data: result, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['marketplace-transactions', id, 'edit', mockOnly ? 'mock' : 'api'],
        /**
         * Recupera los datos de esta consulta mediante el cliente de API.
         * @returns Promesa con los datos solicitados o el error de la consulta.
         */
        queryFn: () => getEntity<MarketplaceTransaction>(endpoint, transactionsMock as MarketplaceTransaction[],
            entity => entity.transactionId === Number(id), mockOnly),
        enabled: validIds,
        retry: false
    });
    /** Registro recuperado. */
    const transaction = result?.data;
    /** Bloquea escrituras de datos simulados. */
    const isMock = mockOnly || result?.source === 'mock';
    /** Comprueba las restricciones de negocio antes de permitir la edición. */
    const canEdit = Boolean(transaction) && (transaction?.status === 'RESERVADO');
    /** Mutación PUT real; el backend sigue siendo la autoridad de validación. */
    const mutation = useMutation<MarketplaceTransaction, Error, MarketplaceTransactionUpdateInput>({
        /**
         * Valida las condiciones de escritura y envía los datos admitidos al backend.
         * @param input Datos de entrada de la operación.
         * @returns Promesa con el resultado de la operación o su error.
         */
        mutationFn: input => {
            if (!validIds || isMock || isError || isFetching || !canEdit) {
                throw new Error('No se puede editar este registro.');
            }
            if (!Number.isSafeInteger(input.itemId) || input.itemId <= 0 || input.itemId > 2147483647 || !Number.isSafeInteger(input.buyerId) || input.buyerId <= 0 || input.buyerId > 2147483647) {
                throw new Error('Introduce identificadores enteros positivos válidos.');
            }
            return saveEntity<MarketplaceTransaction>(endpoint, 'PUT', input);
        },
        retry: false,
        /**
         * Actualiza las consultas afectadas y, cuando corresponde, navega al registro guardado o al listado.
         * @param updated Resultado devuelto por la operación.
         * @returns Promesa que finaliza tras actualizar la caché.
         */
        onSuccess: async updated => {
            // Marca las consultas como obsoletas sin volver a pedir una clave antigua.
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['marketplace-transactions'], refetchType: 'none' }),
                queryClient.invalidateQueries({ queryKey: ['academic-items'], refetchType: 'none' })
            ]);
            // Conserva la respuesta real bajo la identidad devuelta por el servidor.
            queryClient.setQueryData(['marketplace-transactions', String(updated.transactionId)], { data: updated, source: 'api' });
            navigate(`/marketplace-transactions/${updated.transactionId}`, { replace: true });
        }
    });
    /** Impide envíos durante consultas o después de guardar. */
    const busy = isMock || isError || isFetching || !canEdit || mutation.isPending || mutation.isSuccess;

    /**
     * Convierte los campos validados de React Hook Form al DTO de actualización.
     * @param formData Valores validados del formulario.
     * @returns No devuelve ningún valor.
     */
    const submitValid = (formData: FormData): void => {
        if (busy || !validIds) return;
        /** DTO construido a partir de los campos ya validados. */
        const input: MarketplaceTransactionUpdateInput = {
            itemId: Number(formData.get('itemId')),
            buyerId: Number(formData.get('buyerId'))
        };
        mutation.mutate(input);
    };

    if (isLoading) return <p className="status-loading">Cargando datos...</p>;
    if (!validIds || isError || !transaction) return (
        <section className="form-page">
            <div className="status-error" role="alert">{error?.message ?? 'Registro no encontrado'}</div>
            <Link to={listPath} className="form-back-link">← Volver al listado</Link>
        </section>
    );
    if (isMock) return (
        <section className="form-page">
            <MockNotice onRetry={() => navigate(listPath)} retryLabel="Volver al listado y reintentar" isFetching={isFetching} />
            <p>No se pueden editar datos simulados.</p>
            <Link to={listPath} className="form-back-link">← Volver al listado</Link>
        </section>
    );
    if (!canEdit) return (
        <section className="form-page">
            <div className="status-error" role="alert">Solo se pueden editar transacciones en estado RESERVADO.</div>
            <Link to={endpoint} className="form-back-link">← Volver al detalle</Link>
        </section>
    );

    return (
        <section className="form-page">
            <h1>Editar reserva</h1>
            <p>Solo se pueden modificar reservas activas. El nuevo artículo debe estar disponible para venta si cambia; el servidor calcula el vendedor y el importe.</p>
            {mutation.isError && <div className="status-error" role="alert">Error al actualizar: {mutation.error.message}</div>}
            <ValidatedForm key={transaction.transactionId} onValid={submitValid} disabled={busy}>
                <label htmlFor="itemId">Artículo ID:</label>
                <FormInput type="number" id="itemId" name="itemId" defaultValue={transaction.itemId} min={1} max={2147483647} step={1} required />
                <label htmlFor="buyerId">Comprador ID:</label>
                <FormInput type="number" id="buyerId" name="buyerId" defaultValue={transaction.buyerId} min={1} max={2147483647} step={1} required />
                <button type="submit" className="btn-submit" disabled={busy}>
                    {mutation.isPending ? 'Guardando...' : 'Actualizar'}
                </button>
            </ValidatedForm>
            <Link to={endpoint} className="form-back-link">← Cancelar y volver</Link>
        </section>
    );
}
