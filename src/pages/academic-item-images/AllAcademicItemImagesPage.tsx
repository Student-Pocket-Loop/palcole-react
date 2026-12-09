import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { AcademicItem } from '../../types/AcademicItem';
import { getEntities } from '../../client/entityApi';
import { getAcademicItemImages, MAX_IMAGES_PER_ITEM } from '../../client/academicItemImageApi';
import academicItemsMock from '../../data/academic-items.json';
import { AcademicItemImageCard } from '../../components/academic-item-images/AcademicItemImageCard';
import MockNotice from '../../components/common/MockNotice';

/**
 * Permite seleccionar un artículo y consultar sus imágenes.
 * El backend no ofrece un listado global; la consulta siempre incluye itemId.
 * @returns Selector de artículo y listado de imágenes.
 */
export default function AllAcademicItemImagesPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const articlesQuery = useQuery({
        queryKey: ['academic-items'],
        queryFn: () => getEntities<AcademicItem>('/academic-items/', academicItemsMock as AcademicItem[]),
        retry: false
    });
    const articles = articlesQuery.data?.data ?? [];
    const articlesAreMock = articlesQuery.data?.source === 'mock';
    const selected = searchParams.get('itemId');
    const itemId = selected === null ? (articles[0]?.itemId ?? 0) : Number(selected);
    const validItem = Number.isSafeInteger(itemId) && itemId > 0;
    const mockOnly = searchParams.get('mock') === '1' || (selected === null && articlesAreMock);

    const imagesQuery = useQuery({
        queryKey: ['academic-item-images', itemId, mockOnly ? 'mock' : 'list'],
        queryFn: () => getAcademicItemImages(itemId, mockOnly),
        enabled: validItem,
        retry: false
    });
    const images = imagesQuery.data?.data ?? [];
    const isMock = imagesQuery.data?.source === 'mock';

    /**
     * Abre un artículo por su ID; el dato se consulta en la API antes de permitir escrituras.
     * @param event Evento de envío del buscador.
     */
    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const id = Number(formData.get('itemId'));
        if (Number.isSafeInteger(id) && id > 0) setSearchParams({ itemId: String(id) });
    };

    /**
     * Recupera la conexión sin confundir los identificadores simulados con los reales.
     */
    const handleRetry = () => {
        if (mockOnly) {
            setSearchParams({});
            void articlesQuery.refetch();
        } else {
            void imagesQuery.refetch();
            void articlesQuery.refetch();
        }
    };

    return (
        <section className="list-page">
            <div className="list-header">
                <h1>Academic Item Images</h1>
                {validItem && imagesQuery.isSuccess && !isMock && !mockOnly && !imagesQuery.isFetching &&
                    !articlesQuery.isFetching && images.length < MAX_IMAGES_PER_ITEM && (
                    <Link to={`/academic-item-images/new/${itemId}`} className="btn-create">+ Añadir imágenes</Link>
                )}
            </div>
            <p>Selecciona el artículo cuyas imágenes quieres gestionar. El servidor permite un máximo de cinco imágenes por artículo.</p>
            {articlesQuery.isLoading && <p className="status-loading">Cargando artículos...</p>}
            {articlesQuery.isError && <div className="status-error" role="alert">No se pudo cargar el selector: {articlesQuery.error.message}. Puedes introducir el ID manualmente.</div>}
            <div className="entity-form">
                <label htmlFor="article-select">Artículos disponibles (primera página{articlesAreMock ? ', mock' : ''}):</label>
                <select id="article-select" value={articles.some(item => item.itemId === itemId) ? String(itemId) : ''}
                    onChange={event => {
                        if (event.target.value) setSearchParams({ itemId: event.target.value, ...(articlesAreMock ? { mock: '1' } : {}) });
                    }}>
                    <option value="" disabled>Selecciona un artículo</option>
                    {articles.map(item => <option key={item.itemId} value={item.itemId}>#{item.itemId} — {item.title}</option>)}
                </select>
            </div>
            <form key={itemId} onSubmit={handleSearch} className="entity-form">
                <label htmlFor="image-item-id">O consultar un artículo real por ID:</label>
                <input type="number" id="image-item-id" name="itemId" min="1" step="1" defaultValue={validItem ? itemId : undefined} required />
                <button type="submit" className="btn-submit">Consultar imágenes</button>
            </form>
            {validItem && <h2>Imágenes del artículo #{itemId}</h2>}
            {validItem && imagesQuery.isLoading && <p className="status-loading">Cargando imágenes...</p>}
            {imagesQuery.isError && (
                <div className="status-error" role="alert">
                    {imagesQuery.error.message} <button type="button" className="btn-back" onClick={handleRetry}>Reintentar</button>
                </div>
            )}
            {(isMock || (mockOnly && validItem)) && <MockNotice onRetry={handleRetry}
                retryLabel={mockOnly ? 'Recuperar listado real' : undefined}
                isFetching={imagesQuery.isFetching || articlesQuery.isFetching} />}
            {!validItem && !articlesQuery.isLoading && <p className="empty-state">Selecciona un artículo para consultar sus imágenes.</p>}
            {validItem && imagesQuery.isSuccess && (
                images.length === 0 ? <p className="empty-state">Este artículo no tiene imágenes{isMock ? ' simuladas' : ''}.</p> : (
                    <div className="cards-grid">
                        {images.map(image => <AcademicItemImageCard key={image.imageId} image={image} isMock={isMock || mockOnly} />)}
                    </div>
                )
            )}
            {validItem && imagesQuery.isSuccess && images.length >= MAX_IMAGES_PER_ITEM && <p>Se ha alcanzado el máximo de imágenes por artículo.</p>}
            <Link to="/academic-items" className="btn-back">← Volver a artículos</Link>
        </section>
    );
}
