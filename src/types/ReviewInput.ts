import type { Review } from './Review';

/** Datos que el participante autenticado envía para crear una valoración. */
export type ReviewInput = Pick<Review, 'transactionId' | 'rating' | 'comment'>;
