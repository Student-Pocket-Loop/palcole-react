import type { Promotion } from './Promotion';

/**
 * Datos necesarios para crear o actualizar una promoción.
 * Excluye el identificador generado por el backend.
 */
export type PromotionInput =
    Omit<Promotion, 'promotionId'>;
