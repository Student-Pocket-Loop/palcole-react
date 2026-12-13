import type { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import type { FieldValues } from 'react-hook-form';

/** Propiedades del formulario compartido que valida antes de enviar. */
interface ValidatedFormProps {
    /** Campos registrados y botones del formulario. */
    children: ReactNode;
    /** Acción que se ejecuta únicamente con valores válidos. */
    onValid: (formData: FormData) => void | Promise<void>;
    /** Impide el envío durante una consulta o mutación. */
    disabled?: boolean;
}

/**
 * Convierte los valores ya validados por React Hook Form al formato
 * que utilizan los conversores de DTO existentes de Palcole.
 * Conserva archivos, números y el comportamiento de las casillas HTML.
 * @param values Valores registrados del formulario.
 * @returns FormData compatible con los formularios existentes.
 */
function toFormData(values: FieldValues): FormData {
    /** Campos del formulario recopilados para su lectura o conversión a DTO. */
    const formData = new FormData();
    for (const [name, value] of Object.entries(values)) {
        if (value === undefined || value === null || value === false) continue;
        if (value instanceof FileList) {
            for (const file of Array.from(value)) formData.append(name, file);
        } else if (value instanceof File) {
            formData.append(name, value);
        } else if (value === true) {
            formData.append(name, 'on');
        } else if (typeof value === 'string' || typeof value === 'number') {
            formData.append(name, String(value));
        }
    }
    return formData;
}

/**
 * Comparte una instancia de React Hook Form entre los campos registrados.
 * Los errores se presentan en los campos y solo se ejecuta onValid si
 * las reglas se cumplen. Las peticiones siguen siendo responsabilidad de React Query.
 * @param props Campos, acción y estado de bloqueo.
 * @returns Formulario reutilizable con validación.
 */
export default function ValidatedForm({ children, onValid, disabled = false }: ValidatedFormProps) {
    /** Instancia compartida de React Hook Form con sus reglas y métodos. */
    const methods = useForm<FieldValues>({
        mode: 'onSubmit',
        reValidateMode: 'onChange',
        shouldUnregister: true
    });

    return (
        <FormProvider {...methods}>
            <form className="entity-form" noValidate onSubmit={methods.handleSubmit(async values => {
                if (!disabled) await onValid(toFormData(values));
            })}>
                {children}
            </form>
        </FormProvider>
    );
}
