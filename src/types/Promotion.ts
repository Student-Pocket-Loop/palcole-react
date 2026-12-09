/** Representa una promoción de Palcole. */
export interface Promotion {

    /** Identificador de la promoción. */
    promotionId: number;

    /** Identificador de la categoría. */
    categoryId: number;

    /** Título de la promoción. */
    title: string;

    /** Descripción de la promoción. */
    description: string | null;

    /** Precio original. */
    originalPrice: number;

    /** Precio con descuento. */
    discountPrice: number;

    /** Porcentaje de descuento. */
    discountPercentage: number;

    /** Código promocional. */
    promoCode: string | null;

    /** Fecha de inicio. */
    startDate: string;

    /** Fecha de finalización. */
    endDate: string;
}
