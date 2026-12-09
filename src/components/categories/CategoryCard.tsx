import { Link } from 'react-router-dom';
import type { Category } from '../../types/Category';

/** Propiedades de la tarjeta de categoría. */
interface CategoryCardProps {
    /** Entidad que se muestra. */
    category: Category;
    /** Indica si la entidad procede del archivo JSON. */
    isMock?: boolean;
}

/**
 * Muestra un resumen de la entidad y sus acciones disponibles.
 * @param props Entidad y procedencia.
 * @returns Tarjeta de categoría.
 */
export function CategoryCard({ category, isMock = false }: CategoryCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">{category.name}</h3>
                <span className="card-badge">#{category.categoryId}</span>
            </div>

            <div className="card-actions">
                <Link to={`/categories/${category.categoryId}${isMock ? '?mock=1' : ''}`} className="card-link">
                    Ver detalle
                </Link>
                {!isMock && (
                    <Link to={`/categories/edit/${category.categoryId}`} className="card-link">Editar</Link>
                )}
            </div>
        </article>
    );
}
