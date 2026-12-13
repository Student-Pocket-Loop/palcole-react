import { apiRequest } from './apiRequest';
import { mockFallback } from './mockFallback';
import type { DataResult } from './mockFallback';
import type { AcademicItemImage } from '../types/AcademicItemImage';
import imagesMock from '../data/academic-item-images.json';

/** Número máximo de imágenes por artículo. */
export const MAX_IMAGES_PER_ITEM = 5;
/** Tamaño máximo de un archivo (10 MiB). */
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
/** Tipos MIME admitidos por el backend. */
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Consulta las imágenes de un artículo; este endpoint devuelve un array, no Page.
 * @param itemId Identificador del artículo.
 * @param mockOnly Indica si el artículo procede de un listado simulado.
 * @returns Imágenes y procedencia de los datos.
 */
export async function getAcademicItemImages(
    itemId: number,
    mockOnly = false
): Promise<DataResult<AcademicItemImage[]>> {
    /** Imágenes locales que pertenecen exclusivamente al artículo solicitado. */
    const mocks: AcademicItemImage[] = imagesMock.filter(image => image.itemId === itemId);
    if (mockOnly) return { data: mocks, source: 'mock' };

    return mockFallback(async () => {
        /** Imágenes recuperadas del artículo; la lista está vacía mientras no hay datos. */
        const images = await apiRequest<AcademicItemImage[]>(`/academic-items/${itemId}/images`);
        if (!Array.isArray(images)) {
            throw new Error('La API no ha devuelto un listado de imágenes válido');
        }
        return images;
    }, () => mocks);
}

/**
 * Valida el número, tamaño y tipo de archivos antes de enviarlos.
 * La comprobación definitiva del contenido corresponde al backend.
 * @param files Archivos seleccionados.
 * @param maxFiles Número máximo que se puede enviar en esta operación.
 * @returns No devuelve ningún valor si todos los archivos son válidos.
 * @throws Error si algún archivo incumple las restricciones.
 */
export function validateImageFiles(files: File[], maxFiles: number): void {
    if (files.length === 0) throw new Error('Selecciona al menos una imagen.');
    if (files.length > maxFiles) throw new Error(`Puedes añadir como máximo ${maxFiles} imágenes.`);
    for (const file of files) {
        if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
            throw new Error(`${file.name}: el tamaño debe ser mayor que cero y como máximo 10 MB.`);
        }
        if (!IMAGE_TYPES.includes(file.type)) {
            throw new Error(`${file.name}: solo se admiten JPEG, PNG y WebP.`);
        }
    }
}

/**
 * Añade imágenes mediante multipart/form-data.
 * @param itemId Artículo real que recibirá las imágenes.
 * @param files Archivos seleccionados.
 * @returns Imágenes creadas por el servidor.
 */
export function uploadAcademicItemImages(itemId: number, files: File[]): Promise<AcademicItemImage[]> {
    /** Cuerpo multipart que contiene los archivos de imagen seleccionados. */
    const body = new FormData();
    files.forEach(file => body.append('images', file));
    return apiRequest<AcademicItemImage[]>(`/academic-items/${itemId}/images`, { method: 'POST', body });
}

/**
 * Sustituye una imagen existente mediante multipart/form-data.
 * @param itemId Identificador del artículo.
 * @param imageId Identificador de la imagen.
 * @param file Nuevo archivo de imagen.
 * @returns Imagen actualizada por el servidor.
 */
export function replaceAcademicItemImage(itemId: number, imageId: number, file: File): Promise<AcademicItemImage> {
    /** Cuerpo multipart que contiene los archivos de imagen seleccionados. */
    const body = new FormData();
    body.append('image', file);
    return apiRequest<AcademicItemImage>(`/academic-items/${itemId}/images/${imageId}`, { method: 'PUT', body });
}
