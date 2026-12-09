import { Link } from 'react-router-dom';
import type { AcademicItemImage } from '../../types/AcademicItemImage';

/** Propiedades de la tarjeta de imagen. */
interface AcademicItemImageCardProps {
    /** Imagen mostrada en la tarjeta. */
    image: AcademicItemImage;
    /** Indica que la imagen procede de los datos simulados. */
    isMock?: boolean;
}

/**
 * Muestra una imagen con su artículo, posición y acciones permitidas.
 * @param props Imagen y procedencia.
 * @returns Tarjeta de imagen.
 */
export function AcademicItemImageCard({ image, isMock = false }: AcademicItemImageCardProps) {
    return (
        <article className="entity-card">
            <div className="card-header">
                <h3 className="card-title">Imagen de artículo</h3>
                <span className="card-badge">#{image.imageId}</span>
            </div>
            <div className="card-body">
                <img src={image.imageUrl} alt={`Imagen del artículo ${image.itemId}`} width={150} loading="lazy" />
                <p><strong>Artículo ID:</strong> {image.itemId}</p>
                <p><strong>Posición:</strong> {image.position}</p>
            </div>
            <div className="card-actions">
                <Link to={`/academic-item-images/${image.itemId}/${image.imageId}${isMock ? '?mock=1' : ''}`} className="card-link">Ver detalle</Link>
                {!isMock && (
                    <Link to={`/academic-item-images/edit/${image.itemId}/${image.imageId}`} className="card-link">Reemplazar</Link>
                )}
            </div>
        </article>
    );
}
