/**
 * Pantalla de recuperación para errores inesperados capturados por React Router.
 * Evita mostrar una página en blanco o información técnica del error.
 * Las consultas y mutaciones siguen mostrando sus propios errores controlados.
 * @returns Mensaje de recuperación y opciones para volver a abrir la aplicación.
 */
export default function RouteErrorPage() {
    return (
        <main className="detail-page">
            <h1>No se ha podido mostrar esta página</h1>
            <div className="status-error" role="alert">
                Ha ocurrido un error inesperado. Si estabas guardando datos,
                comprueba el resultado antes de repetir la operación.
            </div>
            <div className="detail-actions">
                <a href="/" className="btn-back">Volver al inicio</a>
                <button type="button" className="btn-edit" onClick={() => window.location.reload()}>
                    Recargar página
                </button>
            </div>
        </main>
    );
}
