import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import { defineConfig } from 'vite';

/**
 * Configuración de Vite para compilar React y ejecutar el servidor de desarrollo.
 * Utiliza el puerto 5173.
 */
export default defineConfig({
    /** Plugins de React y Babel que participan en la transformación del código. */
    plugins: [
        react(),
        babel({ presets: [reactCompilerPreset()] })
    ],
    /** Configuración del servidor local de desarrollo. */
    server: {
        /** Puerto HTTP del frontend. */
        port: 5173,
        /** Impide que Vite cambie automáticamente de puerto si el configurado está ocupado. */
        strictPort: true
    }
});
