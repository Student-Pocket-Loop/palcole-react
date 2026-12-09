import type { ReactNode } from 'react';

/** Atributo de la entidad que se muestra en el detalle. */
export interface EntityDetailField {
    /** Nombre visible del atributo. */
    label: string;
    /** Valor: texto, número, booleano, enlace, imagen u otro elemento React. */
    value: ReactNode;
}

/** Propiedades de la tarjeta de detalle. */
interface GetEntityCardProps {
    /** Título de la entidad seleccionada. */
    title: string;
    /** Todos los atributos visibles de la entidad. */
    fields: EntityDetailField[];
    /** Aviso sobre la procedencia de los datos. */
    notice?: ReactNode;
    /** Vista previa opcional de una imagen. */
    preview?: ReactNode;
    /** Mensajes y acciones de gestión del registro. */
    children?: ReactNode;
}

/**
 * Muestra los atributos de cualquier entidad mediante una tarjeta común.
 * @param props Título, atributos, aviso, vista previa y acciones.
 * @returns Tarjeta de detalle de la entidad.
 */
export default function GetEntityCard({ title, fields, notice, preview, children }: GetEntityCardProps) {
    return (
        <section className="detail-page">
            {notice}
            <h1>{title}</h1>
            {preview}
            <ul className="detail-list">
                {fields.map(({ label, value }) => (
                    <li key={label}>
                        <strong>{label}:</strong>
                        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                            {typeof value === 'boolean' ? (value ? 'Sí' : 'No') : (value ?? 'Sin datos')}
                        </div>
                    </li>
                ))}
            </ul>
            {children}
        </section>
    );
}
