import type { ComponentPropsWithoutRef } from 'react';
import { useFormContext } from 'react-hook-form';
import type { RegisterOptions } from 'react-hook-form';

/** Reglas de validación que pueden personalizarse por campo. */
type FieldRules = Pick<RegisterOptions, 'required' | 'min' | 'max' | 'minLength' | 'maxLength' | 'pattern' | 'validate'>;

/** Propiedades comunes de los campos registrados. */
interface RegisteredFieldProps {
    /** Nombre del campo utilizado por React Hook Form y los DTO. */
    name: string;
    /** Reglas adicionales específicas del campo. */
    rules?: FieldRules;
}

/** Propiedades de un input HTML no controlado y registrado. */
type FormInputProps = Omit<ComponentPropsWithoutRef<'input'>, 'name' | 'value' | 'checked' | 'onChange' | 'onBlur'> & RegisteredFieldProps;
/** Propiedades de un selector HTML registrado. */
type FormSelectProps = Omit<ComponentPropsWithoutRef<'select'>, 'name' | 'value' | 'onChange' | 'onBlur'> & RegisteredFieldProps;
/** Propiedades de un área de texto HTML registrada. */
type FormTextareaProps = Omit<ComponentPropsWithoutRef<'textarea'>, 'name' | 'value' | 'onChange' | 'onBlur'> & RegisteredFieldProps;

/**
 * Construye las reglas de texto a partir de las restricciones del campo.
 * @param props Restricciones de longitud y obligatoriedad.
 * @returns Reglas de React Hook Form.
 */
function textRules(props: { required?: boolean; minLength?: number; maxLength?: number }): FieldRules {
    return {
        required: props.required ? 'Este campo es obligatorio.' : false,
        minLength: props.minLength === undefined ? undefined : {
            value: props.minLength, message: `Introduce al menos ${props.minLength} caracteres.`
        },
        maxLength: props.maxLength === undefined ? undefined : {
            value: props.maxLength, message: `No puede superar ${props.maxLength} caracteres.`
        },
        validate: value => !props.required || typeof value !== 'string' || value.trim().length > 0
            || 'Este campo no puede contener solo espacios.'
    };
}

/**
 * Obtiene las reglas de un input según su tipo y restricciones HTML.
 * @param props Propiedades del campo.
 * @returns Reglas aplicadas antes del envío.
 */
function inputRules(props: FormInputProps): FieldRules {
    const rules = textRules(props);
    if (props.type === 'email') {
        rules.pattern = { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Introduce un correo electrónico válido.' };
    }
    if (props.type === 'number') {
        if (props.min !== undefined) rules.min = { value: Number(props.min), message: `El valor mínimo es ${props.min}.` };
        if (props.max !== undefined) rules.max = { value: Number(props.max), message: `El valor máximo es ${props.max}.` };
        rules.validate = value => {
            if (value === '' || value === undefined || value === null) return true;
            const number = Number(value);
            if (!Number.isFinite(number)) return 'Introduce un número válido.';
            if (props.step !== 'any') {
                const step = Number(props.step ?? 1);
                const base = Number(props.min ?? 0);
                const units = (number - base) / step;
                if (Math.abs(units - Math.round(units)) > 1e-7) return `Introduce un valor con incrementos de ${step}.`;
            }
            return true;
        };
    }
    return { ...rules, ...props.rules };
}

/**
 * Presenta un error de validación junto al campo correspondiente.
 * @param props Identificador del campo y mensaje de error.
 * @returns Mensaje accesible o null si el campo es válido.
 */
function FieldError({ id, message }: { id: string; message?: string }) {
    return message ? <span id={id} className="status-error" role="alert">{message}</span> : null;
}

/**
 * Registra un input en el formulario compartido, aplicando sus reglas.
 * @param props Atributos HTML y reglas adicionales.
 * @returns Input y mensaje de validación.
 */
export function FormInput({ name, rules, ...props }: FormInputProps) {
    const { register, formState: { errors } } = useFormContext();
    const message = errors[name]?.message;
    const errorId = `${props.id ?? name}-error`;
    return (
        <>
            <input {...props} {...register(name, { ...inputRules({ ...props, name, rules }), disabled: props.disabled })}
                aria-invalid={Boolean(message)} aria-describedby={message ? errorId : undefined} />
            <FieldError id={errorId} message={typeof message === 'string' ? message : undefined} />
        </>
    );
}

/**
 * Registra un selector en el formulario compartido.
 * @param props Atributos HTML, opciones y reglas adicionales.
 * @returns Selector y mensaje de validación.
 */
export function FormSelect({ name, rules, ...props }: FormSelectProps) {
    const { register, formState: { errors } } = useFormContext();
    const message = errors[name]?.message;
    const errorId = `${props.id ?? name}-error`;
    return (
        <>
            <select {...props} {...register(name, {
                required: props.required ? 'Selecciona una opción.' : false,
                ...rules, disabled: props.disabled
            })} aria-invalid={Boolean(message)} aria-describedby={message ? errorId : undefined} />
            <FieldError id={errorId} message={typeof message === 'string' ? message : undefined} />
        </>
    );
}

/**
 * Registra un área de texto, incluyendo longitud y obligatoriedad.
 * @param props Atributos HTML y reglas adicionales.
 * @returns Área de texto y mensaje de validación.
 */
export function FormTextarea({ name, rules, ...props }: FormTextareaProps) {
    const { register, formState: { errors } } = useFormContext();
    const message = errors[name]?.message;
    const errorId = `${props.id ?? name}-error`;
    return (
        <>
            <textarea {...props} {...register(name, { ...textRules(props), ...rules, disabled: props.disabled })}
                aria-invalid={Boolean(message)} aria-describedby={message ? errorId : undefined} />
            <FieldError id={errorId} message={typeof message === 'string' ? message : undefined} />
        </>
    );
}
