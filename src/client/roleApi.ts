import { apiRequest } from './apiRequest';
import type { Role } from '../types/Role';
import { validatePage } from './responseValidation';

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

        const response = await apiRequest<unknown>(
            `/roles/?page=${page}&size=100`
        );
        const result = validatePage<Role>(response);

        // El selector necesita identificadores y nombres válidos de roles reales.
        if (result.number !== page || result.content.some(role =>
            !Number.isSafeInteger(role.roleId) || role.roleId <= 0 ||
            typeof role.name !== 'string' || !role.name.trim()
        )) {
            throw new Error('No se ha recibido un listado válido de roles.');
        }

        roles.push(...result.content);

        totalPages = result.totalPages;

        page++;

    } while (page < totalPages);

    return roles;
}
