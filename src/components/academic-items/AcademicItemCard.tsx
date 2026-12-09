import { Link } from 'react-router-dom';
import type { AcademicItem } from '../../types/AcademicItem';

/** Propiedades de la tarjeta de artículo académico. */
interface AcademicItemCardProps {
    /** Entidad que se muestra. */
    item: AcademicItem;
    /** Indica si la entidad procede del archivo JSON. */
    isMock?: boolean;
}

/**
 * Muestra un resumen de la entidad y sus acciones disponibles.
 * @param props Entidad y procedencia.
 * @returns Tarjeta de artículo académico.
 */
export function AcademicItemCard({ item, isMock = false }: AcademicItemCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">{item.title}</h3>
                <span className="card-badge">#{item.itemId}</span>
            </div>

            <div className="card-body">
                <p><strong>Precio:</strong> {item.price == null ? 'Sin precio' : `${item.price} €`}</p>
                <p><strong>Estado:</strong> {item.saleStatus}</p>
                <p><strong>Condición:</strong> {item.itemCondition}</p>
                <p><strong>Tipo:</strong> {item.listingType}</p>
                <p><strong>Estudiante ID:</strong> {item.studentId}</p>
                <p><strong>Categoría ID:</strong> {item.categoryId}</p>
            </div>

            <div className="card-actions">
                <Link to={`/academic-items/${item.itemId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
                {!isMock && (
                    <Link to={`/academic-items/edit/${item.itemId}`} className="card-link">Editar</Link>
                )}
            </div>
        </article>
    );
}
