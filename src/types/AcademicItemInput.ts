import type { AcademicItem } from './AcademicItem';

/**
 * Datos necesarios para crear un artículo académico.
 */
export type AcademicItemInput = Omit<
    AcademicItem,
    'itemId' | 'publishedAt' | 'images'
>;
