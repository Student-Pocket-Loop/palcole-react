import { useAuth } from '../hooks/useAuth';
import AuthPage from './auth/AuthPage';
import MainPage from './MainPage';

/**
 * Decide qué se muestra en / sin modificar la ruta principal del dashboard.
 * @returns Dashboard para administradores o pantalla de autenticación.
 */
export default function HomePage() {
    const { isAdmin } = useAuth();
    return isAdmin ? <MainPage /> : <AuthPage />;
}
