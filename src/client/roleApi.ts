import { apiRequest } from './apiRequest';
import type { Role } from '../types/Role';
import type { PageResponse } from '../types/PageResponse';

/**
 * Recupera todos los roles reales disponibles.
 *
 * Recorre las páginas de Spring para construir
 * el selector de roles del formulario de usuario.
 *
 * @returns Listado completo de roles.
 */
export async function getAvailableRoles(): Promise<Role[]> {

    const roles: Role[] = [];

    let page = 0;
    let totalPages: number;

    do {

        const result = await apiRequest<PageResponse<Role>>(
            `/roles/?page=${page}&size=100`
        );

        if (
            !result ||
            !Array.isArray(result.content) ||
            !Number.isInteger(result.totalPages) ||
            result.totalPages < 0
        ) {
            throw new Error(
                'No se ha recibido un listado válido de roles.'
            );
        }

        roles.push(...result.content);

        totalPages = result.totalPages;

        page++;

    } while (page < totalPages);

    return roles;
}
