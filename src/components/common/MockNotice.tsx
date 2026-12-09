/** Propiedades del aviso de datos simulados. */
interface MockNoticeProps {
    /** Acción para recuperar la conexión o regresar al listado. */
    onRetry: () => void;
    /** Texto del botón; por defecto, permite reintentar la conexión. */
    retryLabel?: string;
    /** Indica que hay una consulta en curso. */
    isFetching?: boolean;
}

/**
 * Advierte de que los datos visibles son simulados.
 * @param props Configuración del aviso.
 * @returns Aviso de datos mock y acción de recuperación.
 */
export default function MockNotice({
    onRetry,
    retryLabel = 'Reintentar conexión',
    isFetching = false
}: MockNoticeProps) {
    return (
        <div className="mock-notice" role="status">
            <span>Mostrando datos simulados de src/data. No son registros de la base de datos.</span>
            <button type="button" onClick={onRetry} disabled={isFetching}>
                {isFetching ? 'Consultando...' : retryLabel}
            </button>
        </div>
    );
}
