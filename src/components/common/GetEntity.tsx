import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
    useMutation,
    useQueryClient,
    useIsFetching,
    useIsMutating
} from '@tanstack/react-query';

import { apiRequest } from '../../client/apiRequest';
import { MOCK_MODE } from '../../client/mockMode';
import useScrollReveal from '../../hooks/useScrollReveal';

/** Propiedades de una tarjeta de entidad. */
interface GetEntityProps {

    /** Nombre visible de la entidad. */
    title: string;

    /** Identificador mostrado en la tarjeta. */
    badge: string;

    /** Ruta del detalle en React Router. */
    detailPath: string;

    /** Endpoint DELETE, si es distinto de detailPath. */
    deleteEndpoint?: string;

    /** Ruta del formulario de edición, si existe. */
    editPath?: string;

    /** Texto del enlace de edición. */
    editLabel?: string;

    /** Indica que los datos son simulados. */
    isMock?: boolean;

    /** Indica si el estado del registro permite eliminarlo. */
    canDelete?: boolean;

    /** Texto del botón de eliminación. */
    deleteLabel?: string;

    /** Mensaje de confirmación de la eliminación. */
    confirmationMessage?: string;

    /** Mensaje mostrado después de una eliminación correcta. */
    successMessage?: string;

    /** Datos de la entidad que aparecen dentro de la tarjeta. */
    children?: ReactNode;
}

/**
 * Representa una entidad mediante una tarjeta reutilizable.
 * Permite consultar el detalle, editar y eliminar registros.
 *
 * Incorpora una animación de aparición mediante GSAP
 * cuando la tarjeta entra en la zona visible.
 *
 * @param props Datos y acciones de la entidad.
 * @returns Tarjeta de administración animada.
 */
export default function GetEntity({

    title,
    badge,
    detailPath,
    deleteEndpoint = detailPath,
    editPath,
    editLabel = 'Editar',
    isMock = false,
    canDelete = true,
    deleteLabel = 'Eliminar',
    confirmationMessage = '¿Seguro que quieres eliminar este registro?',
    successMessage = 'Registro eliminado correctamente.',
    children

}: GetEntityProps) {

    /** Cliente compartido de React Query para actualizar o limpiar las consultas afectadas. */
    const queryClient = useQueryClient();

    /** Referencia utilizada para animar la tarjeta. */
    const cardRef = useScrollReveal();

    /** Impide la edición y el borrado de registros simulados. */
    const readOnly = MOCK_MODE || isMock;

    /** Prefijo que permite identificar las consultas activas de esta entidad. */
    const entityName = detailPath.split('/')[1];

    /** Indica si se está consultando algún registro o listado de esta entidad. */
    const isFetching = useIsFetching({
        queryKey: [entityName]
    }) > 0;

    /** Indica si hay una eliminación de entidad en curso en cualquier tarjeta. */
    const isDeleting = useIsMutating({
        mutationKey: ['delete-entity']
    }) > 0;

    /** Mutación DELETE que realiza el borrado autorizado y actualiza las consultas. */
    const deleteMutation = useMutation<void, Error>({

        mutationKey: ['delete-entity'],

        /** Comprueba la procedencia y el estado del registro antes de efectuar la petición. */
        mutationFn: () => {

            if (readOnly || !canDelete) {
                throw new Error(
                    'No se permite eliminar este registro.'
                );
            }

            return apiRequest<void>(
                deleteEndpoint,
                {
                    method: 'DELETE'
                }
            );
        },

        retry: false,

        /** Invalida la caché tras el borrado para actualizar también las entidades relacionadas. */
        onSuccess: async () => {

            // Actualiza las entidades y sus posibles relaciones.
            await queryClient.invalidateQueries();
        }
    });

    /** Bloquea temporalmente las acciones durante una consulta o una eliminación. */
    const busy =
        isFetching ||
        isDeleting ||
        deleteMutation.isPending;

    /**
     * Confirma la eliminación y ejecuta la petición DELETE.
     * @returns No devuelve ningún valor.
     */
    const handleDelete = (): void => {

        if (
            readOnly ||
            !canDelete ||
            busy ||
            deleteMutation.isSuccess
        ) {
            return;
        }

        if (confirm(confirmationMessage)) {
            deleteMutation.mutate();
        }
    };

    return (
        <article
            ref={cardRef}
            className="entity-card"
        >

            <div className="card-header">

                <h3 className="card-title">

                    <Link
                        to={`${detailPath}${readOnly ? '?mock=1' : ''}`}
                        className="card-title-link"
                    >
                        {title}
                    </Link>

                </h3>

                <span className="card-badge">
                    {badge}
                </span>

            </div>

            {children && (

                <div className="card-body">
                    {children}
                </div>

            )}

            {deleteMutation.isError && (

                <div
                    className="status-error"
                    role="alert"
                >
                    {deleteMutation.error.message}
                </div>

            )}

            {deleteMutation.isSuccess && (

                <div
                    className="status-success"
                    role="status"
                >
                    {successMessage}
                </div>

            )}

            <div className="card-actions">

                {editPath &&
                    !readOnly &&
                    !busy &&
                    !deleteMutation.isSuccess && (

                    <Link
                        to={editPath}
                        className="card-link"
                    >
                        {editLabel}
                    </Link>

                )}

                <button
                    type="button"
                    className="card-delete"
                    disabled={
                        readOnly ||
                        !canDelete ||
                        busy ||
                        deleteMutation.isSuccess
                    }
                    onClick={handleDelete}
                    aria-label={`${deleteLabel}: ${title}`}
                    title={
                        readOnly
                            ? 'No disponible con datos simulados'
                            : !canDelete
                                ? 'El estado del registro no permite esta operación'
                                : undefined
                    }
                >
                    {deleteMutation.isPending
                        ? 'Procesando...'
                        : deleteLabel}
                </button>

            </div>

        </article>
    );
}
