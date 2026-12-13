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

    /** Acumulador de los roles reales recuperados de todas las páginas. */
    const roles: Role[] = [];

    /** Índice de la página que se consulta, comenzando en cero. */
    let page = 0;
    /** Número total de páginas disponibles. */
    let totalPages: number;

    do {

        /** Respuesta HTTP recibida del servidor. */
        const response = await apiRequest<unknown>(
            `/roles/?page=${page}&size=100`
        );
        /** Página de roles validada antes de acumular sus registros. */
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
