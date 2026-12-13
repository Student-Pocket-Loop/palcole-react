import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/** Enlaces a las doce entidades del panel. */
const NAV_ITEMS = [
    { path: '/users', label: 'Users' },
    { path: '/roles', label: 'Roles' },
    { path: '/categories', label: 'Categories' },
    { path: '/academic-items', label: 'Academic Items' },
    { path: '/academic-item-images', label: 'Academic Item Images' },
    { path: '/promotions', label: 'Promotions' },
    { path: '/favorite-items', label: 'Favorite Items' },
    { path: '/favorite-promotions', label: 'Favorite Promotions' },
    { path: '/conversations', label: 'Conversations' },
    { path: '/messages', label: 'Messages' },
    { path: '/marketplace-transactions', label: 'Marketplace Transactions' },
    { path: '/reviews', label: 'Reviews' },
];

/**
 * Cabecera con marca, navegación y usuario autenticado.
 * Oculta los enlaces administrativos para usuarios sin permisos.
 * @returns Cabecera pública o privada.
 */
export default function Header() {
    /** Estado y acciones de autenticación necesarios para esta pantalla. */
    const { user, isAdmin, logout } = useAuth();
    return (
        <header className="navbar">
            <nav className="navbar-container" aria-label="Navegación principal">
                <Link to="/" className="navbar-brand">Palcole</Link>
                {isAdmin && (
                    <>
                        <ul className="navbar-links">
                            {NAV_ITEMS.map(item => (
                                <li key={item.path}>
                                    <NavLink to={item.path} className={({ isActive }) =>
                                        isActive ? 'navbar-link active' : 'navbar-link'
                                    }>{item.label}</NavLink>
                                </li>
                            ))}
                        </ul>
                        <div className="navbar-user">
                            <div className="navbar-user-info">
                                <strong>{user?.username}</strong>
                                <small>{user?.userRolName}</small>
                            </div>
                            <button type="button" className="navbar-logout" onClick={logout}>Cerrar sesión</button>
                        </div>
                    </>
                )}
            </nav>
        </header>
    );
}
