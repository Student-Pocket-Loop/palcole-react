import type { AcademicItemImage } from '../../types/AcademicItemImage';
import GetEntity from '../common/GetEntity';

/** Propiedades de la tarjeta de imagen. */
interface AcademicItemImageCardProps {

    /** Imagen mostrada. */
    image: AcademicItemImage;

    /** Indica si la imagen es simulada. */
    isMock?: boolean;
}

/**
 * Muestra una imagen mediante GetEntity.
 *
 * @param props Imagen y procedencia.
 * @returns Tarjeta de imagen de artículo.
 */
export function AcademicItemImageCard({
    image,
    isMock = false
}: AcademicItemImageCardProps) {

    return (
        <GetEntity
            title="Imagen de artículo"
            badge={`#${image.imageId}`}
            detailPath={`/academic-item-images/${image.itemId}/${image.imageId}`}
            deleteEndpoint={`/academic-items/${image.itemId}/images/${image.imageId}`}
            editPath={`/academic-item-images/edit/${image.itemId}/${image.imageId}`}
            editLabel="Reemplazar"
            isMock={isMock}
        >

            <img
                src={image.imageUrl}
                alt={`Imagen del artículo ${image.itemId}`}
                width={150}
                loading="lazy"
            />

            <p>
                <strong>Artículo ID:</strong> {image.itemId}
            </p>

            <p>
                <strong>Posición:</strong> {image.position}
            </p>

        </GetEntity>
    );
}
