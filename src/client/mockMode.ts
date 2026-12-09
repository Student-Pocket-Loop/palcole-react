/**
 * Indica si la aplicación se ejecuta en modo de pruebas
 * con datos y autenticación simulados.
 *
 * Solo puede activarse durante el desarrollo con Vite.
 */
export const MOCK_MODE =
    import.meta.env.DEV &&
    import.meta.env.VITE_PALCOLE_MOCK_MODE === 'true';
