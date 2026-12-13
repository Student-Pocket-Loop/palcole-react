import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/** Describe una tarjeta de acceso a un panel de administración. */
interface EntityCard {
    /** Nombre visible de la entidad. */
    title: string;
    /** Descripción de su funcionalidad. */
    description: string;
    /** Ruta del listado. */
    path: string;
    /** Grupo funcional de la entidad. */
    group: string;
}

/** Tarjetas de acceso a las doce entidades del panel. */
const ENTITIES: EntityCard[] = [
    { title: "Users", description: "Gestión de cuentas y perfiles de usuario", path: "/users", group: "Usuarios" },
    { title: "Roles", description: "Administración de roles y permisos", path: "/roles", group: "Usuarios" },
    { title: "Categories", description: "Categorías para organizar los recursos", path: "/categories", group: "Catálogo" },
    { title: "Academic Items", description: "Apuntes, materiales y recursos académicos", path: "/academic-items", group: "Catálogo" },
    { title: "Academic Item Images", description: "Imágenes asociadas a los artículos académicos", path: "/academic-item-images", group: "Catálogo" },
    { title: "Promotions", description: "Descuentos y promociones activas", path: "/promotions", group: "Catálogo" },
    { title: "Favorite Items", description: "Recursos guardados como favoritos", path: "/favorite-items", group: "Favoritos" },
    { title: "Favorite Promotions", description: "Promociones marcadas como favoritas", path: "/favorite-promotions", group: "Favoritos" },
    { title: "Conversations", description: "Hilos de chat entre usuarios", path: "/conversations", group: "Mensajería" },
    { title: "Messages", description: "Historial de mensajes enviados", path: "/messages", group: "Mensajería" },
    { title: "Marketplace Transactions", description: "Reservas, entregas y cancelaciones del marketplace", path: "/marketplace-transactions", group: "Ventas" },
    { title: "Reviews", description: "Valoraciones de los participantes de compras completadas", path: "/reviews", group: "Ventas" },
];

/**
 * Presenta el dashboard y los accesos a los paneles de entidades.
 * @returns Página principal de Palcole.
 */
export default function MainPage() {
    /** Estado y acciones de autenticación necesarios para esta pantalla. */
    const { user } = useAuth();
    return (
        <section className="main-page">
            <div>
                <h1>Bienvenido, <span className="hero-highlight">{user?.username}</span></h1>
                <p>Panel de administración de Palcole. Gestiona las {ENTITIES.length} entidades de la aplicación.</p>
            </div>
            <div className="entities-grid">
                {ENTITIES.map(entity => (
                    <article key={entity.path} className="entity-tile">
                        <div>
                            <small className="card-badge">{entity.group}</small>
                            <h2 className="entity-tile-title">{entity.title}</h2>
                            <p className="entity-tile-desc">{entity.description}</p>
                        </div>
                        <Link to={entity.path} className="entity-tile-link">Gestionar →</Link>
                    </article>
                ))}
            </div>
        </section>
    );
}
