import { Link } from 'react-router-dom';
import type { User } from '../../types/User';

/** Propiedades de la tarjeta de usuario. */
interface UserCardProps {
    /** Entidad que se muestra. */
    user: User;
    /** Indica si la entidad procede del archivo JSON. */
    isMock?: boolean;
}

/**
 * Muestra un resumen de la entidad y sus acciones disponibles.
 * @param props Entidad y procedencia.
 * @returns Tarjeta de usuario.
 */
export function UserCard({ user, isMock = false }: UserCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">{user.username}</h3>
                <span className="card-badge">#{user.userId}</span>
            </div>

            <div className="card-body">
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Centro:</strong> {user.educationalCenter ?? 'Sin centro'}</p>
                <p><strong>Rol ID:</strong> {user.rolesRoleId}</p>
                <p><strong>Estado:</strong> {`${user.isEnabled ? 'Activo' : 'Inactivo'} | ${user.isLocked ? 'Bloqueado' : 'Desbloqueado'}`}</p>
            </div>

            <div className="card-actions">
                <Link to={`/users/${user.userId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
            </div>
        </article>
    );
}
