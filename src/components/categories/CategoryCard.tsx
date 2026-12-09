import type { Category } from '../../types/Category';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de categoría. */
interface CategoryCardProps {

    /** Categoría mostrada. */
    category: Category;

    /** Indica si la categoría es simulada. */
    isMock?: boolean;
}

/**
 * Muestra una categoría mediante GetEntity.
 *
 * @param props Categoría y procedencia.
 * @returns Tarjeta de categoría.
 */
export function CategoryCard({
    category,
    isMock = false
}: CategoryCardProps) {

    return (
        <GetEntity
            title={category.name}
            badge={`#${category.categoryId}`}
            detailPath={`/categories/${category.categoryId}`}
            editPath={`/categories/edit/${category.categoryId}`}
            isMock={isMock}
        />
    );
}
