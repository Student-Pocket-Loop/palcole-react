import type { AcademicItemInput } from './AcademicItemInput';

/** Datos editables de un artículo académico. */
export type AcademicItemUpdateInput =
    Omit<AcademicItemInput, 'studentId'>;
