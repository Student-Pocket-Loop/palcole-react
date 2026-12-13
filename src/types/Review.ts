/** Representa una valoración entre participantes de una compra completada. */
export interface Review {

    /** Identificador de la valoración. */
    reviewId: number;

    /** Identificador de la transacción completada. */
    transactionId: number;

    /** Identificador del artículo asociado a la transacción. */
    itemId: number;

    /** Identificador del usuario que escribe la valoración. */
    reviewerId: number;

    /** Identificador del usuario valorado. */
    revieweeId: number;

    /** Puntuación entre una y cinco estrellas. */
    rating: number;

    /** Comentario de la valoración. */
    comment: string;

    /** Fecha de creación. */
    createdAt: string;

    /** Fecha de borrado lógico, si se ha eliminado. */
    deletedAt: string | null;
}
