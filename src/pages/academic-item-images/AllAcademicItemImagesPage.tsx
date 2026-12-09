import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import type { AcademicItem } from '../../types/AcademicItem';

import {
    getAcademicItemImages,
    MAX_IMAGES_PER_ITEM
} from '../../client/academicItemImageApi';

import academicItemsMock from '../../data/academic-items.json';

import { AcademicItemImageCard } from '../../components/academic-item-images/AcademicItemImageCard';
import MockNotice from '../../components/common/MockNotice';
import PaginationControls from '../../components/common/PaginationControls';
import usePagination from '../../hooks/usePagination';

/**
 * Permite seleccionar un artículo mediante un listado paginado
 * y consultar todas sus imágenes asociadas.
 *
 * El backend devuelve un array de imágenes por artículo.
 *
 * @returns Panel de administración de imágenes.
 */
export default function AllAcademicItemImagesPage() {

    const [searchParams, setSearchParams] = useSearchParams();

    const articlesPagination = usePagination<AcademicItem>(
        '/academic-items/',
        academicItemsMock as AcademicItem[]
    );

    const articles = articlesPagination.data;
    const articlesAreMock = articlesPagination.isMock;

    const selected = searchParams.get('itemId');

    const itemId = selected === null
        ? (articles[0]?.itemId ?? 0)
        : Number(selected);

    const validItem =
        Number.isSafeInteger(itemId) && itemId > 0;

    const mockOnly =
        searchParams.get('mock') === '1' ||
        (selected === null && articlesAreMock);

    const imagesQuery = useQuery({
        queryKey: [
            'academic-item-images',
            itemId,
            mockOnly ? 'mock' : 'list'
        ],

        queryFn: () => getAcademicItemImages(
            itemId,
            mockOnly
        ),

        enabled: validItem,
        retry: false
    });

    const images = imagesQuery.data?.data ?? [];

    const isMock =
        imagesQuery.data?.source === 'mock';

    /**
     * Consulta las imágenes de un artículo introducido por ID.
     *
     * @param event Evento de envío del formulario.
     */
    const handleSearch = (
        event: FormEvent<HTMLFormElement>
    ): void => {

        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const id = Number(formData.get('itemId'));

        if (Number.isSafeInteger(id) && id > 0) {
            setSearchParams({
                itemId: String(id)
            });
        }
    };

    /**
     * Reintenta la conexión con el backend, evitando confundir
     * los identificadores simulados con los reales.
     */
    const handleRetry = (): void => {

        if (mockOnly) {
            setSearchParams({});
            articlesPagination.refetch();
        } else {
            if (validItem) {
                void imagesQuery.refetch();
            }

            articlesPagination.refetch();
        }
    };

    return (
        <section className="list-page">

            <div className="list-header">

                <h1>Academic Item Images</h1>

                {validItem &&
                    imagesQuery.isSuccess &&
                    !isMock &&
                    !mockOnly &&
                    !imagesQuery.isFetching &&
                    !articlesPagination.isFetching &&
                    images.length < MAX_IMAGES_PER_ITEM && (

                        <Link
                            to={`/academic-item-images/new/${itemId}`}
                            className="btn-create"
                        >
                            + Añadir imágenes
                        </Link>
                    )
                }

            </div>

            <p>
                Selecciona el artículo cuyas imágenes quieres
                gestionar. El servidor permite un máximo
                de cinco imágenes por artículo.
            </p>

            {articlesPagination.isPending && (
                <p className="status-loading">
                    Cargando artículos...
                </p>
            )}

            {articlesPagination.isError && (
                <div className="status-error" role="alert">
                    No se pudo cargar el selector:
                    {' '}{articlesPagination.error?.message}.
                    Puedes introducir el ID manualmente.

                    <button
                        type="button"
                        className="btn-back"
                        onClick={articlesPagination.refetch}
                        disabled={articlesPagination.isFetching}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {articlesAreMock && (
                <MockNotice
                    onRetry={handleRetry}
                    isFetching={articlesPagination.isFetching}
                />
            )}

            <div className="entity-form">

                <label htmlFor="article-select">
                    Artículos disponibles
                    {articlesAreMock ? ' (mock)' : ''}:
                </label>

                <select
                    id="article-select"
                    disabled={
                        articlesPagination.isFetching ||
                        articlesPagination.isError
                    }
                    value={
                        articles.some(
                            item => item.itemId === itemId
                        )
                            ? String(itemId)
                            : ''
                    }
                    onChange={event => {
                        if (event.target.value) {
                            setSearchParams({
                                itemId: event.target.value,
                                ...(articlesAreMock
                                    ? { mock: '1' }
                                    : {})
                            });
                        }
                    }}
                >

                    <option value="" disabled>
                        Selecciona un artículo
                    </option>

                    {articles.map(item => (
                        <option
                            key={item.itemId}
                            value={item.itemId}
                        >
                            #{item.itemId} — {item.title}
                        </option>
                    ))}

                </select>

                <PaginationControls
                    pagination={articlesPagination}
                />

            </div>

            <form
                key={itemId}
                onSubmit={handleSearch}
                className="entity-form"
            >

                <label htmlFor="image-item-id">
                    O consultar un artículo real por ID:
                </label>

                <input
                    type="number"
                    id="image-item-id"
                    name="itemId"
                    min="1"
                    step="1"
                    defaultValue={validItem ? itemId : undefined}
                    required
                />

                <button
                    type="submit"
                    className="btn-submit"
                >
                    Consultar imágenes
                </button>

            </form>

            {validItem && (
                <h2>Imágenes del artículo #{itemId}</h2>
            )}

            {validItem && imagesQuery.isLoading && (
                <p className="status-loading">
                    Cargando imágenes...
                </p>
            )}

            {imagesQuery.isError && (
                <div className="status-error" role="alert">

                    {imagesQuery.error.message}

                    <button
                        type="button"
                        className="btn-back"
                        onClick={handleRetry}
                        disabled={imagesQuery.isFetching}
                    >
                        Reintentar
                    </button>

                </div>
            )}

            {(isMock || (mockOnly && validItem)) &&
                !articlesAreMock && (

                    <MockNotice
                        onRetry={handleRetry}
                        retryLabel={
                            mockOnly
                                ? 'Recuperar listado real'
                                : undefined
                        }
                        isFetching={
                            imagesQuery.isFetching ||
                            articlesPagination.isFetching
                        }
                    />

                )
            }

            {!validItem && !articlesPagination.isPending && (
                <p className="empty-state">
                    Selecciona un artículo para consultar
                    sus imágenes.
                </p>
            )}

            {validItem && imagesQuery.isSuccess && (

                images.length === 0 ? (

                    <p className="empty-state">
                        Este artículo no tiene imágenes
                        {isMock ? ' simuladas' : ''}.
                    </p>

                ) : (

                    <div className="cards-grid">

                        {images.map(image => (
                            <AcademicItemImageCard
                                key={image.imageId}
                                image={image}
                                isMock={isMock || mockOnly}
                            />
                        ))}

                    </div>

                )

            )}

            {validItem &&
                imagesQuery.isSuccess &&
                images.length >= MAX_IMAGES_PER_ITEM && (

                    <p>
                        Se ha alcanzado el máximo de
                        imágenes por artículo.
                    </p>

                )
            }

            <Link
                to="/academic-items"
                className="btn-back"
            >
                ← Volver a artículos
            </Link>

        </section>
    );
}
