/**
 * Representa una imagen asociada a un artículo académico.
 */
export interface AcademicItemImage {

    /** Identificador único de la imagen. */
    imageId: number;

    /** Identificador del artículo asociado. */
    itemId: number;

    /** URL de la imagen. */
    imageUrl: string;

    /** Posición de la imagen dentro del listado. */
    position: number;
}
