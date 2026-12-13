/** Datos de actualización admitidos por la API para valoración. */
export interface ReviewUpdateInput {
    /** Puntuación entre una y cinco estrellas. */
    rating: number;
    /** Comentario no vacío de hasta 2000 caracteres. */
    comment: string;
}
