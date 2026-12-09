import { Link } from 'react-router-dom';
import type { Role } from '../../types/Role';

/** Propiedades de la tarjeta de rol. */
interface RoleCardProps {
    /** Entidad que se muestra. */
    role: Role;
    /** Indica si la entidad procede del archivo JSON. */
    isMock?: boolean;
}

/**
 * Muestra un resumen de la entidad y sus acciones disponibles.
 * @param props Entidad y procedencia.
 * @returns Tarjeta de rol.
 */
export function RoleCard({ role, isMock = false }: RoleCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">{role.name}</h3>
                <span className="card-badge">#{role.roleId}</span>
            </div>

            <div className="card-actions">
                <Link to={`/roles/${role.roleId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
                {!isMock && (
                    <Link to={`/roles/edit/${role.roleId}`} className="card-link">Editar</Link>
                )}
            </div>
        </article>
    );
}
