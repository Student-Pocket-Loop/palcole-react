import { useState } from 'react';
import type { ReactNode } from 'react';
import ValidatedForm from './ValidatedForm';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MOCK_MODE } from '../../client/mockMode';

/**
 * Configuración de un formulario reutilizable de escritura.
 * @template TInput Datos que recibe el servidor.
 * @template TResult Resultado devuelto por el servidor.
 */
interface CrearEntidadProps<TInput, TResult> {
    /** Campos específicos del formulario. */
    children: ReactNode;
    /** Convierte y valida los campos antes de la petición. */
    readInput: (formData: FormData) => TInput;
    /** Ejecuta la escritura real mediante el cliente HTTP. */
    save: (input: TInput) => Promise<TResult>;
    /** Prefijos de las consultas que deben actualizarse. */
    queryKeys: readonly (readonly unknown[])[];
    /** Texto del botón de envío. */
    submitLabel?: string;
    /** Texto del botón durante la petición. */
    pendingLabel?: string;
    /** Mensaje de éxito construido con la respuesta real. */
    successMessage?: (result: TResult) => string;
    /** Detecta resultados que no coinciden con lo solicitado. */
    resultWarning?: (result: TResult, input: TInput) => string | null;
    /** Bloquea el envío si falta algún requisito. */
    disabled?: boolean;
}

/**
 * Gestiona la creación de registros y permite reutilizar la misma
 * lógica en formularios de edición, sin simular escrituras.
 * @template TInput Datos de entrada.
 * @template TResult Resultado de la escritura.
 * @param props Campos, conversión, petición y consultas afectadas.
 * @returns Formulario y estado de la operación.
 */
export default function CrearEntidad<TInput, TResult>({
    children,
    readInput,
    save,
    queryKeys,
    submitLabel = 'Insertar',
    pendingLabel = 'Enviando...',
    successMessage = () => 'Registro insertado correctamente en la base de datos.',
    resultWarning,
    disabled = false
}: CrearEntidadProps<TInput, TResult>) {
    /** Cliente compartido utilizado para invalidar consultas tras la escritura. */
    const queryClient = useQueryClient();
    /** Estado del mensaje de validación local, previo a la petición. */
    const [validationError, setValidationError] = useState('');

    /** Mutación genérica que ejecuta la función save y actualiza las consultas afectadas. */
    const mutation = useMutation<TResult, Error, TInput>({
        /** Comprueba las restricciones de escritura y delega el envío real en save. */
        mutationFn: (input) => {
            if (MOCK_MODE || disabled) {
                throw new Error('No se permite guardar en este momento.');
            }
            return save(input);
        },
        retry: false,
        /** Invalida los prefijos indicados después de una respuesta correcta del servidor. */
        onSuccess: async () => {
            await Promise.all(queryKeys.map(queryKey =>
                queryClient.invalidateQueries({ queryKey })
            ));
        }
    });

    /**
     * Recoge y valida los campos, y ejecuta una única mutación.
     * @param formData Datos validados por React Hook Form.
     * @returns No devuelve ningún valor.
     */
    const submitValid = (formData: FormData): void => {
        if (MOCK_MODE || disabled || mutation.isPending || mutation.isSuccess) return;

        setValidationError('');
        mutation.reset();

        try {
            /** Datos de entrada del DTO construidos por el conversor del formulario. */
            const input = readInput(formData);
            mutation.mutate(input);
        } catch (error) {
            setValidationError(error instanceof Error ? error.message : 'Datos no válidos.');
        }
    };

    if (MOCK_MODE) {
        return (
            <div className="mock-notice" role="status">
                No se pueden guardar registros en modo mock.
            </div>
        );
    }

    if (mutation.isSuccess) {
        /** Comprueba si la respuesta real coincide con los datos solicitados. */
        const warning = mutation.variables !== undefined
            ? resultWarning?.(mutation.data, mutation.variables)
            : null;

        if (warning) {
            return <div className="status-error" role="alert">{warning}</div>;
        }

        return (
            <div className="status-success" role="status">
                {successMessage(mutation.data)}
            </div>
        );
    }

    return (
        <>
            {validationError && (
                <div className="status-error" role="alert">{validationError}</div>
            )}
            {mutation.isError && (
                <div className="status-error" role="alert">{mutation.error.message}</div>
            )}
            <ValidatedForm onValid={submitValid} disabled={disabled || mutation.isPending}>
                {children}
                <button type="submit" className="btn-submit"
                    disabled={disabled || mutation.isPending}>
                    {mutation.isPending ? pendingLabel : submitLabel}
                </button>
            </ValidatedForm>
        </>
    );
}
