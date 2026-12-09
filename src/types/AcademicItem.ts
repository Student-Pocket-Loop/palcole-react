import type { AcademicItemImage } from './AcademicItemImage';

/** Condiciones de conservación admitidas. */
export type ItemCondition =
    'NUEVO' | 'COMO_NUEVO' | 'USADO' | 'DETERIORADO';

/** Tipos de anuncio admitidos. */
export type ListingType =
    'VENTA' | 'INTERCAMBIO' | 'REGALO';

/** Estados de disponibilidad admitidos. */
export type SaleStatus =
    'DISPONIBLE' | 'RESERVADO' | 'ENTREGADO';

/** Representa un artículo académico. */
export interface AcademicItem {

    /** Identificador único del artículo. */
    itemId: number;

    /** Identificador del propietario. */
    studentId: number;

    /** Identificador de la categoría. */
    categoryId: number;

    /** Título del artículo. */
    title: string;

    /** Descripción del artículo. */
    description: string;

    /** Precio del artículo. */
    price: number | null;

    /** Estado de conservación. */
    itemCondition: ItemCondition;

    /** Tipo de anuncio. */
    listingType: ListingType;

    /** Estado de disponibilidad. */
    saleStatus: SaleStatus;

    /** Fecha de publicación. */
    publishedAt: string;

    /** Imágenes asociadas al artículo. */
    images: AcademicItemImage[];
}
