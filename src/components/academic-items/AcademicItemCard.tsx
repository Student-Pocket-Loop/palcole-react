import type { AcademicItem } from '../../types/AcademicItem';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de artículo académico. */
interface AcademicItemCardProps {

    /** Artículo mostrado. */
    item: AcademicItem;

    /** Indica si el artículo es simulado. */
    isMock?: boolean;
}

/**
 * Muestra un artículo académico mediante GetEntity.
 *
 * @param props Artículo y procedencia.
 * @returns Tarjeta de artículo académico.
 */
export function AcademicItemCard({
    item,
    isMock = false
}: AcademicItemCardProps) {

    return (
        <GetEntity
            title={item.title}
            badge={`#${item.itemId}`}
            detailPath={`/academic-items/${item.itemId}`}
            editPath={`/academic-items/edit/${item.itemId}`}
            isMock={isMock}
        >

            <p>
                <strong>Precio:</strong>{' '}
                {item.price == null
                    ? 'Sin precio'
                    : `${item.price} €`}
            </p>

            <p>
                <strong>Estado:</strong> {item.saleStatus}
            </p>

            <p>
                <strong>Condición:</strong> {item.itemCondition}
            </p>

            <p>
                <strong>Tipo:</strong> {item.listingType}
            </p>

            <p>
                <strong>Estudiante ID:</strong> {item.studentId}
            </p>

            <p>
                <strong>Categoría ID:</strong> {item.categoryId}
            </p>

        </GetEntity>
    );
}
