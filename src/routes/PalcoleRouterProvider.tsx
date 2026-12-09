import { RouterProvider } from 'react-router-dom';
import { PalcoleRouter } from './PalcoleRouter';

/**
 * Inicializa React Router con las rutas públicas y protegidas de Palcole.
 * @returns Proveedor encargado de renderizar la ruta activa.
 */
export function PalcoleRouterProvider() {
    return <RouterProvider router={PalcoleRouter} />;
}
