import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Protege las rutas administrativas, incluido el acceso mediante URL directa.
 * @returns Ruta hija autorizada o redirección a la pantalla inicial.
 */
export default function ProtectedRoute() {
    /** Estado y acciones de autenticación necesarios para esta pantalla. */
    const { isLoading, isAdmin } = useAuth();
    if (isLoading) return <p className="status-loading">Comprobando sesión...</p>;
    if (!isAdmin) return <Navigate to="/" replace />;
    return <Outlet />;
}
