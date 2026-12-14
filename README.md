# Palcole React

<p align="center">
  <img src="public/logo1.png" alt="Logotipo de Palcole" width="180">
</p>

<p align="center"><strong>Panel de administración de Palcole</strong></p>

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![TanStack Query 5](https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white)
![React Hook Form 7](https://img.shields.io/badge/React_Hook_Form-7-EC5990)
![GSAP 3](https://img.shields.io/badge/GSAP-3-88CE02?logo=greensock&logoColor=black)
![GPL v3](https://img.shields.io/badge/Licencia-GPL_v3-blue)

[Backend Spring Boot](https://github.com/Student-Pocket-Loop/palcole-backend) · [Frontend Astro](https://github.com/Student-Pocket-Loop/palcole-astro) · [Releases](https://github.com/Student-Pocket-Loop/palcole-react/releases) · [Licencia](LICENSE)

## Índice

- [Palcole React](#palcole-react)
  - [Índice](#índice)
  - [Descripción y objetivos](#descripción-y-objetivos)
  - [Funcionalidades](#funcionalidades)
  - [Tecnologías](#tecnologías)
  - [Puesta en marcha](#puesta-en-marcha)
    - [Requisitos previos](#requisitos-previos)
    - [1. Clonar e instalar](#1-clonar-e-instalar)
    - [2. Preparar el backend](#2-preparar-el-backend)
    - [3. Configurar y ejecutar el frontend](#3-configurar-y-ejecutar-el-frontend)
  - [Configuración](#configuración)
  - [Comandos disponibles](#comandos-disponibles)
  - [Arquitectura y estructura](#arquitectura-y-estructura)
  - [Autenticación y autorización](#autenticación-y-autorización)
  - [Entidades y operaciones CRUD](#entidades-y-operaciones-crud)
  - [Rutas de navegación](#rutas-de-navegación)
  - [Integración con la API REST](#integración-con-la-api-rest)
    - [Ejemplos de cuerpos de actualización](#ejemplos-de-cuerpos-de-actualización)
  - [Componentes y hooks reutilizables](#componentes-y-hooks-reutilizables)
    - [Paginación](#paginación)
  - [Formularios y validación](#formularios-y-validación)
  - [Animaciones de scroll](#animaciones-de-scroll)
  - [Datos simulados](#datos-simulados)
    - [Respaldo automático](#respaldo-automático)
    - [Modo de desarrollo sin backend](#modo-de-desarrollo-sin-backend)
  - [Gestión de errores](#gestión-de-errores)
  - [Pruebas y validación](#pruebas-y-validación)
    - [Lista de comprobación](#lista-de-comprobación)
  - [Documentación y mantenimiento](#documentación-y-mantenimiento)
  - [Control de versiones](#control-de-versiones)
  - [Resolución de problemas](#resolución-de-problemas)
  - [Autoría y licencia](#autoría-y-licencia)

## Descripción y objetivos

Palcole es un proyecto de segundo curso de Desarrollo de Aplicaciones Web (DAW) de Santa Joaquina de Vedruna, destinado a facilitar la compraventa, el intercambio y la reutilización de material académico en la comunidad educativa. También permite consultar promociones, guardar favoritos, mantener conversaciones y valorar transacciones completadas.

Este repositorio contiene el panel web de administración, desarrollado para el trabajo de Entorno Cliente del primer trimestre del curso 2026-2027. Se comunica con la API REST de Palcole y permite gestionar las doce entidades del sistema desde una interfaz común.

Sus objetivos son gestionar los registros respetando los permisos y las reglas de negocio, reutilizar componentes y hooks, centralizar las peticiones HTTP, validar formularios, ofrecer información clara sobre el estado de las operaciones y mantener una estructura de código documentada.

## Funcionalidades

- Registro, inicio y cierre de sesión; autenticación JWT y renovación del token de acceso.
- Acceso administrativo restringido a cuentas activas con rol `ADMIN`.
- Dashboard de bienvenida y navegación entre las doce entidades.
- Listados paginados, tarjetas de resumen y páginas de detalle.
- Creación, edición y eliminación de registros según las reglas de cada entidad.
- Administración de usuarios y roles, gestión de artículos e imágenes, promociones, favoritos, mensajes, reservas y valoraciones.
- Validación de formularios con React Hook Form y gestión de consultas y mutaciones mediante React Query.
- Mensajes de carga, error y éxito, confirmación de eliminaciones y animaciones de aparición al hacer scroll.
- Modo de desarrollo con datos simulados y sin escrituras en el servidor.

## Tecnologías

| Tecnología | Versión principal | Responsabilidad |
|---|---|---|
| React | 19 | Componentes e interfaz de usuario |
| TypeScript | 6 | Tipado de datos, props y DTO |
| Vite | 8 | Desarrollo y compilación |
| TanStack React Query | 5 | Consultas, mutaciones e invalidación de caché |
| React Router DOM | 7 | Navegación y rutas protegidas |
| React Hook Form | 7 | Estado y validación de formularios |
| GSAP + ScrollTrigger | 3 | Animaciones vinculadas al scroll |
| ESLint | 10 | Análisis estático |
| CSS | — | Estilos y diseño adaptable |
| JSDoc | — | Documentación del código fuente |
| Git, GitHub y Azure DevOps | — | Control de versiones y planificación |

Las versiones declaradas se encuentran en [`package.json`](package.json); las versiones resueltas se conservan en [`package-lock.json`](package-lock.json).

El backend relacionado utiliza Java 25, Spring Boot, MySQL 8 y Cloudinary para las imágenes alojadas en ese servicio. Su configuración se documenta en su propio repositorio.

## Puesta en marcha

### Requisitos previos

- Git y npm.
- Node.js compatible con las dependencias del proyecto. Se recomienda Node.js 24 LTS para este entorno de desarrollo.
- Navegador web moderno.
- Para trabajar con datos reales: backend configurado, base de datos actualizada y una cuenta administrativa activa.

### 1. Clonar e instalar

```bash
git clone https://github.com/Student-Pocket-Loop/palcole-react.git
cd palcole-react
git checkout develop
git pull --ff-only origin develop
node -v
npm -v
npm ci
```

La rama `develop` contiene el trabajo integrado más reciente. La rama `main` conserva las versiones estables publicadas. `npm ci` instala las dependencias a partir del fichero de bloqueo sin actualizar sus versiones.

### 2. Preparar el backend

Seguir las instrucciones del [README de Palcole Backend](https://github.com/Student-Pocket-Loop/palcole-backend/blob/develop/README.md) para configurar Java, MySQL, el esquema de datos y las variables necesarias. Para probar subidas reales de imágenes también se necesita la configuración de Cloudinary.

Una vez configurado, ejecutar desde la raíz del backend:

```cmd
mvnw.cmd spring-boot:run
```

En Linux o macOS:

```bash
./mvnw spring-boot:run
```

La URL habitual de la API es `http://localhost:8080/api/v1`. La documentación interactiva está disponible en [Swagger UI](http://localhost:8080/swagger-ui/index.html) cuando el servidor está iniciado.

### 3. Configurar y ejecutar el frontend

Crear `.env.local` siguiendo el apartado de configuración y ejecutar:

```bash
npm run dev
```

Abrir [http://localhost:5173](http://localhost:5173) e iniciar sesión con una cuenta `ADMIN` habilitada y no bloqueada. Para probar sin backend, consultar el apartado de datos simulados.

## Configuración

El archivo [`.env.example`](.env.example) contiene la plantilla de variables de entorno. Crear `.env.local` en la raíz del frontend con los valores adecuados al entorno:

```env
VITE_PALCOLE_BACKEND=http://localhost:8080/api/v1
VITE_PALCOLE_MOCK_MODE=false
```

| Variable | Descripción |
|---|---|
| `VITE_PALCOLE_BACKEND` | URL base de la API REST, incluido el prefijo `/api/v1` |
| `VITE_PALCOLE_MOCK_MODE` | Activa el modo simulado únicamente durante el desarrollo cuando vale `true` |

Vite utiliza el puerto 5173 y tiene `strictPort: true` en [`vite.config.ts`](vite.config.ts). El origen del frontend debe estar permitido por CORS en el backend.

Los archivos `.env` y `*.local` están excluidos por `.gitignore`. Las variables `VITE_` son visibles en el código del navegador: no deben contener contraseñas, tokens ni claves privadas. Reiniciar Vite después de cambiar la configuración. Para una compilación destinada a un entorno real, configurar la URL correcta antes de ejecutar el build.

## Comandos disponibles

| Comando | Finalidad |
|---|---|
| `npm ci` | Instalar las dependencias fijadas en el lockfile |
| `npm run dev` | Iniciar Vite en desarrollo |
| `npm run build` | Comprobar TypeScript y generar `dist/` |
| `npm run lint` | Analizar el código con ESLint |
| `npm run preview` | Servir localmente la compilación generada |

```bash
npm run build
npm run lint
npm run preview
```

La vista previa se ejecuta en el origen que indique Vite, que también debe estar autorizado por CORS si consulta datos reales. Para publicar la SPA en un servidor web, configurar la devolución de `index.html` al acceder directamente a rutas del frontend. La vista previa de Vite no sustituye a un servidor de producción.

## Arquitectura y estructura

La aplicación separa la presentación, la navegación, la autenticación, las consultas y la comunicación HTTP. `App.tsx` inicializa el proveedor de React Query, selecciona el proveedor de autenticación y renderiza el router.

```mermaid
flowchart TD
    A[Administrador] --> B[React Router]
    B --> C[ProtectedRoute y AuthContext]
    B --> D[Páginas y componentes]
    D --> E[React Hook Form]
    E --> F[React Query: mutaciones]
    D --> G[React Query: consultas]
    C --> G
    F --> H[Cliente API]
    G --> H
    H --> I[Spring Boot REST API]
    I --> J[MySQL]
    I --> K[Cloudinary]
    G --> L[Respaldo JSON en consultas admitidas]
```

El frontend no accede directamente a la base de datos. El servidor valida permisos, relaciones y reglas de negocio; React Query conserva el estado de las consultas y actualiza la interfaz después de las operaciones.

```text
palcole-react/
├── public/
│   └── logo1.png
├── src/
│   ├── client/
│   │   ├── responseValidation.ts
│   │   └── ... servicios y cliente HTTP
│   ├── components/
│   │   ├── common/
│   │   └── ... carpetas de las doce entidades
│   ├── context/
│   ├── data/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   │   ├── auth/
│   │   ├── RouteErrorPage.tsx
│   │   └── ... páginas de las doce entidades
│   ├── routes/
│   ├── styles/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── LICENSE
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

| Carpeta | Responsabilidad |
|---|---|
| [`src/client`](src/client) | Cliente HTTP, JWT, proveedor QueryClient y servicios API |
| [`src/components`](src/components) | Tarjetas, formularios y componentes comunes |
| [`src/context`](src/context) | Estado compartido de autenticación real y simulada |
| [`src/data`](src/data) | Registros JSON de prueba |
| [`src/hooks`](src/hooks) | Autenticación, paginación y animaciones |
| [`src/layouts`](src/layouts) | Estructura común de las páginas |
| [`src/pages`](src/pages) | Dashboard, autenticación, listados, altas, detalles y ediciones |
| [`src/routes`](src/routes) | Definición y protección de rutas |
| [`src/styles`](src/styles) | Hojas de estilo |
| [`src/types`](src/types) | Interfaces de entidades y contratos de entrada |

## Autenticación y autorización

`AuthContext.ts` y `AuthProvider.tsx` gestionan la sesión. Los componentes consumen el contexto mediante `useAuth`. `authApi.ts` contiene las peticiones de autenticación y `authTokens.ts` centraliza el almacenamiento de los tokens.

```mermaid
flowchart TD
    A[Formulario de login] --> B[POST /auth/login]
    B --> C{Credenciales válidas}
    C -->|No| D[Mensaje de error]
    C -->|Sí| E[Guardar tokens]
    E --> F[GET /auth/me]
    F --> G{ADMIN habilitado y no bloqueado}
    G -->|Sí| H[Dashboard]
    G -->|No| I[Acceso restringido]
```

El registro público crea cuentas con rol `USER`; no concede acceso administrativo. Para gestionar las entidades es necesario disponer de una cuenta `ADMIN` autorizada por el backend. El registro y el login se muestran en la ruta `/` mientras no existe una sesión administrativa válida.

La sesión real guarda las claves `access_token`, `refresh_token` y `access_token_expires_at` en `localStorage`. El cliente añade `Authorization: Bearer TOKEN_DE_ACCESO` cuando procede, intenta renovar el acceso si caduca y controla la expiración de la sesión. No guarda las contraseñas del formulario en `localStorage`.

`ProtectedRoute` impide el acceso a las rutas administrativas cuando el usuario no tiene permisos. El cierre de sesión elimina los tokens y limpia el estado y la caché. Los controles del frontend complementan, pero no sustituyen, las comprobaciones del servidor. En un entorno real se debe utilizar HTTPS y proteger la aplicación frente a la inyección de scripts.

## Entidades y operaciones CRUD

CRUD significa crear, consultar, actualizar y eliminar. Las siguientes operaciones están implementadas en el panel, con las restricciones de la API:

| Entidad | Crear | Consultar | Editar | Eliminar |
|---|---|---|---|---|
| Users | Sí | Sí | Sí | Sí |
| Roles | Sí | Sí | Sí | Sí |
| Categories | Sí | Sí | Sí | Sí |
| Academic Items | Sí | Sí | Sí | Sí |
| Academic Item Images | Subir | Sí | Reemplazar | Sí |
| Promotions | Sí | Sí | Sí | Sí |
| Favorite Items | Sí | Sí | Sí | Sí |
| Favorite Promotions | Sí | Sí | Sí | Sí |
| Conversations | Sí | Sí | Condicionado | Sí |
| Messages | Sí | Sí | Sí | Sí |
| Marketplace Transactions | Reservar | Sí | Condicionado | Cancelar reserva |
| Reviews | Condicionado | Sí | Condicionado | Borrado lógico |

**Reglas de negocio relevantes:**

- **Users:** permite asignar un rol al crear o editar usuarios. Al editar, el centro educativo es obligatorio y la contraseña es opcional. El backend controla la protección del último administrador activo.
- **Roles y Categories:** gestionan permisos y clasificación. El servidor puede rechazar eliminaciones incompatibles con las relaciones existentes.
- **Academic Items:** administra título, descripción, categoría, precio, condición, tipo de publicación y estado de venta según el DTO correspondiente.
- **Academic Item Images:** hasta cinco imágenes por artículo, cada una de hasta 10 MiB, en JPEG, PNG o WebP. El listado selecciona artículos paginados y consulta sus imágenes; no existe un listado global paginado de imágenes en la API.
- **Promotions:** gestiona precios, descuentos, códigos y fechas de vigencia.
- **Favorite Items y Favorite Promotions:** la edición cambia el destino del favorito conservando su usuario; el servidor evita duplicados. Al cambiar la clave compuesta se navega al nuevo detalle.
- **Conversations:** solo admite edición si no hay mensajes. Antes de habilitar el formulario se consultan los mensajes reales de la conversación.
- **Messages:** la edición modifica el contenido; los permisos se verifican en el servidor.
- **Marketplace Transactions:** solo se editan reservas `RESERVADO`. Si cambia el artículo, el servidor calcula el vendedor y el importe y actualiza los estados de los artículos. La confirmación de entrega corresponde al vendedor autorizado. Cancelar una reserva conserva el historial.
- **Reviews:** la creación exige una transacción completada y un usuario autenticado participante que todavía pueda valorarla. La edición permite cambiar puntuación y comentario si la valoración no está eliminada. El artículo se obtiene de la transacción y se muestra en el detalle. El borrado es lógico y conserva el historial.

## Rutas de navegación

La definición completa se encuentra en [`src/routes/PalcoleRouter.tsx`](src/routes/PalcoleRouter.tsx). Las rutas de administración son hijas de `ProtectedRoute`.

| Entidad | Listado | Creación | Detalle | Edición |
|---|---|---|---|---|
| Principal | `/` | — | — | — |
| Users | `/users` | `/users/new` | `/users/:id` | `/users/edit/:id` |
| Roles | `/roles` | `/roles/new` | `/roles/:id` | `/roles/edit/:id` |
| Categories | `/categories` | `/categories/new` | `/categories/:id` | `/categories/edit/:id` |
| Academic Items | `/academic-items` | `/academic-items/new` | `/academic-items/:id` | `/academic-items/edit/:id` |
| Academic Item Images | `/academic-item-images` | `/academic-item-images/new/:itemId` | `/academic-item-images/:itemId/:imageId` | `/academic-item-images/edit/:itemId/:imageId` |
| Promotions | `/promotions` | `/promotions/new` | `/promotions/:id` | `/promotions/edit/:id` |
| Favorite Items | `/favorite-items` | `/favorite-items/new` | `/favorite-items/:userId/:itemId` | `/favorite-items/edit/:userId/:itemId` |
| Favorite Promotions | `/favorite-promotions` | `/favorite-promotions/new` | `/favorite-promotions/:userId/:promotionId` | `/favorite-promotions/edit/:userId/:promotionId` |
| Conversations | `/conversations` | `/conversations/new` | `/conversations/:id` | `/conversations/edit/:id` |
| Messages | `/messages` | `/messages/new` | `/messages/:id` | `/messages/edit/:id` |
| Marketplace Transactions | `/marketplace-transactions` | `/marketplace-transactions/new` | `/marketplace-transactions/:id` | `/marketplace-transactions/edit/:id` |
| Reviews | `/reviews` | `/reviews/new` | `/reviews/:id` | `/reviews/edit/:id` |

La cabecera presenta el nombre de la aplicación, la navegación por entidades y el usuario autenticado con la opción de cerrar sesión. Una ruta no reconocida redirige a `/`.

## Integración con la API REST

El cliente [`apiRequest.ts`](src/client/apiRequest.ts) centraliza `fetch`, las cabeceras, la autenticación, las respuestas HTTP y la renovación de tokens. `entityApi.ts` proporciona operaciones genéricas para recuperar páginas, consultar entidades y guardar registros. Los servicios específicos gestionan autenticación, imágenes y roles disponibles.

Las peticiones se realizan mediante `useQuery` y `useMutation` de TanStack Query. La actualización o eliminación invalida las consultas afectadas para que los listados y detalles recuperen información actualizada.

Las rutas de esta sección son relativas a `VITE_PALCOLE_BACKEND`; no deben confundirse con las rutas de React Router.

| Método | Endpoint | Uso |
|---|---|---|
| POST | `/auth/register` | Registro público |
| POST | `/auth/login` | Inicio de sesión |
| GET | `/auth/me` | Perfil autenticado |
| POST | `/auth/refresh` | Renovación de tokens |
| GET | `/roles/?page=0&size=6` | Ejemplo de consulta paginada |
| POST | `/users/` | Creación administrativa de usuario |
| PUT | `/users/{id}/admin` | Edición administrativa de usuario |
| PUT | `/favorite-items/{userId}/{itemId}` | Cambiar artículo favorito |
| PUT | `/favorite-promotions/{userId}/{promotionId}` | Cambiar promoción favorita |
| GET | `/conversations/{id}/messages` | Consultar mensajes de una conversación |
| PUT | `/conversations/{id}` | Editar conversación sin mensajes |
| PUT | `/marketplace-transactions/{id}` | Editar reserva activa |
| POST | `/marketplace-transactions/{id}/complete` | Confirmar entrega con el permiso correspondiente |
| DELETE | `/marketplace-transactions/{id}` | Cancelación administrativa |
| PUT | `/reviews/{id}` | Editar puntuación y comentario |
| DELETE | `/reviews/{id}` | Borrado lógico |
| GET / POST | `/academic-items/{itemId}/images` | Consultar o subir imágenes |
| GET / PUT / DELETE | `/academic-items/{itemId}/images/{imageId}` | Consultar, reemplazar o eliminar una imagen |

Para el contrato íntegro y las demás operaciones, consultar [Swagger UI](http://localhost:8080/swagger-ui/index.html) y el [README del backend](https://github.com/Student-Pocket-Loop/palcole-backend/blob/develop/README.md).

### Ejemplos de cuerpos de actualización

Cambiar un artículo favorito, manteniendo el usuario:

```json
{
  "newItemId": 5
}
```

Cambiar una promoción favorita:

```json
{
  "newPromotionId": 3
}
```

Editar una conversación sin mensajes o una reserva activa:

```json
{
  "itemId": 5,
  "buyerId": 3
}
```

Editar una valoración activa:

```json
{
  "rating": 5,
  "comment": "Entrega puntual y buen trato."
}
```

Los identificadores anteriores son ilustrativos: deben corresponder a registros reales compatibles con las reglas de negocio. La subida de imágenes utiliza `multipart/form-data`: el campo `images` para subir y `image` para reemplazar.

## Componentes y hooks reutilizables

| Elemento | Responsabilidad |
|---|---|
| [`GetEntity`](src/components/common/GetEntity.tsx) | Tarjeta de entidad con enlace al detalle y acciones de edición y eliminación según disponibilidad |
| [`GetEntityCard`](src/components/common/GetEntityCard.tsx) | Presentación común de los atributos del detalle y sus acciones |
| [`CrearEntidad`](src/components/common/CrearEntidad.tsx) | Formulario reutilizable para guardar datos mediante mutaciones e invalidar consultas |
| [`PaginatedList`](src/components/common/PaginatedList.tsx) | Listado, estados de carga y error, acceso al alta y paginación |
| [`PaginationControls`](src/components/common/PaginationControls.tsx) | Botones anterior y siguiente e indicador de página |
| [`ValidatedForm`](src/components/common/ValidatedForm.tsx) | Contexto de React Hook Form y envío de valores válidos |
| [`FormFields`](src/components/common/FormFields.tsx) | Inputs, selectores y áreas de texto registrados, con errores asociados |
| [`MockNotice`](src/components/common/MockNotice.tsx) | Aviso del origen simulado y opción de reintentar |
| [`useAuth`](src/hooks/useAuth.ts) | Acceso al contexto de autenticación |
| [`usePagination`](src/hooks/usePagination.ts) | Estado de página, elementos, errores y navegación |
| [`useScrollReveal`](src/hooks/useScrollReveal.ts) | Animaciones de aparición mediante GSAP y ScrollTrigger |

### Paginación

`usePagination` recibe la URL del endpoint, los datos de respaldo y, opcionalmente, el tamaño de página y la página inicial. Recupera un objeto `Page` de Spring con `content`, `number`, `totalPages`, `totalElements` y otros metadatos. La página interna empieza en cero; la interfaz presenta su número a partir de uno.

```tsx
const pagination = usePagination<Role>('/roles/', rolesMock);
```

El tamaño por defecto es de seis registros. El hook proporciona `data`, `page`, `totalPages`, `hasPreviousPage`, `hasNextPage`, `handlePreviousPageChange` y `handleNextPageChange`, además de los estados de consulta y reintento. Los controles impiden solicitar páginas fuera de rango. Las imágenes constituyen un caso particular: la paginación corresponde a los artículos y se muestran las imágenes del artículo seleccionado.

## Formularios y validación

React Hook Form gestiona el registro de los campos, las reglas de validación y sus errores. Los formularios de autenticación utilizan `useForm` directamente; los formularios de entidades comparten `ValidatedForm` y los componentes `FormInput`, `FormSelect` y `FormTextarea`.

El formulario común convierte los valores válidos en `FormData` para conservar los conversores de DTO existentes, incluyendo archivos y casillas de verificación. `CrearEntidad` y las páginas de edición utilizan React Query para enviar la petición correspondiente.

```tsx
<FormInput type="text" id="name" name="name" maxLength={100} required />
```

Se validan, según el formulario, los campos obligatorios, las longitudes máximas, el formato de correo, la contraseña de registro, los identificadores, precios, fechas, puntuaciones e imágenes. Los errores se muestran junto a los campos o mediante avisos de la operación. Las comprobaciones del cliente mejoran la experiencia, pero el servidor siempre vuelve a validar los datos.

## Animaciones de scroll

`useScrollReveal` registra ScrollTrigger y crea una animación de opacidad en cada tarjeta `GetEntity` cuando entra en la zona visible. La animación dura 0,45 segundos y no modifica la paginación ni las operaciones CRUD.

El hook utiliza `gsap.matchMedia` para respetar `prefers-reduced-motion` y ejecuta `revert()` al desmontarse, liberando las animaciones y restaurando los estilos. El efecto se aplica a los listados que utilizan las tarjetas comunes, tanto con datos reales como simulados.

## Datos simulados

Los JSON de [`src/data`](src/data) permiten consultar ejemplos de las doce entidades. El sistema distingue los datos reales (`source: 'api'`) de los simulados (`source: 'mock'`).

### Respaldo automático

En las consultas que utilizan `mockFallback`, se intenta primero la API. Si se produce un error de red o una respuesta HTTP 5xx, se recuperan los JSON correspondientes. No se utiliza el respaldo para ocultar errores de autorización, registros inexistentes ni respuestas vacías válidas. Este mecanismo no simula un inicio de sesión real ni guarda cambios en los JSON.

### Modo de desarrollo sin backend

En `.env.local`:

```env
VITE_PALCOLE_BACKEND=http://localhost:8080/api/v1
VITE_PALCOLE_MOCK_MODE=true
```

Reiniciar `npm run dev`. Las credenciales **ficticias, exclusivamente para este modo de prueba**, son:

| Campo | Valor |
|---|---|
| Usuario | `admin_palcole` |
| Contraseña simulada | `PalcoleMock123!` |

`MockAuthProvider` mantiene una sesión de prueba en `sessionStorage` sin generar JWT reales. El registro público está deshabilitado en este modo. Las escrituras reales se bloquean y las tarjetas simuladas no permiten modificar ni eliminar registros. El parámetro `?mock=1` conserva el origen simulado al acceder a los detalles correspondientes.

Para volver al backend real, cerrar la sesión simulada, establecer `VITE_PALCOLE_MOCK_MODE=false` y reiniciar Vite. El modo mock explícito solo está disponible durante el desarrollo (`import.meta.env.DEV`). No puede activarse en una compilación de producción.

## Gestión de errores

| Situación | Tratamiento esperado |
|---|---|
| Datos de formulario inválidos | Mensajes de validación; no enviar la operación |
| HTTP 400 | Mostrar el error de los datos enviados |
| HTTP 401 | Intentar renovar la sesión cuando corresponde o solicitar un nuevo login |
| HTTP 403 | Mostrar la falta de permisos |
| HTTP 404 | Mostrar que el recurso no existe |
| HTTP 409 | Mostrar el conflicto de integridad o estado |
| HTTP 429 | Mostrar el error de limitación de solicitudes; evitar insistir en el login |
| Error de red o HTTP 5xx | Avisar del error o utilizar el respaldo en las consultas que lo admiten |
| Respuesta JSON incorrecta o estructura de página inválida | Mostrar un error de respuesta; no sustituirlo automáticamente por datos mock |
| Respuesta de escritura vacía o con formato incorrecto | Avisar y comprobar si la operación se realizó antes de repetirla |
| Error inesperado capturado por React Router | Mostrar una pantalla de recuperación con acceso al inicio y opción de recargar |

[`responseValidation.ts`](src/client/responseValidation.ts) centraliza la comprobación de la estructura de `Page` y la extracción de mensajes HTTP. `entityApi.ts` y `roleApi.ts` reutilizan la validación de páginas; el cliente genérico de entidades comprueba también la identidad del registro consultado y que las respuestas de creación y edición sean objetos no vacíos. Estas comprobaciones estructurales no sustituyen la validación completa de los DTO en el servidor. El cliente HTTP distingue los errores de red y de estado HTTP de los JSON incorrectos, y `authTokens.ts` comprueba los tokens y su duración antes de almacenarlos.

El router registra [`RouteErrorPage.tsx`](src/pages/RouteErrorPage.tsx) como `errorElement` de la ruta raíz. Si React Router captura un error inesperado, se muestra una pantalla de recuperación en lugar de la pantalla de error predeterminada. Las consultas y mutaciones siguen mostrando sus errores específicos. La pantalla de recuperación no implica que todos los errores posibles queden capturados.

Las peticiones de escritura no se sustituyen por operaciones sobre mocks. Las eliminaciones requieren confirmación y las acciones se bloquean durante las mutaciones correspondientes. En el caso de las conversaciones se bloquea la edición si no se puede comprobar que no contienen mensajes.

## Pruebas y validación

Antes de integrar un cambio, ejecutar:

```bash
npm ci
npm run build
npm run lint
npm run dev
```

El proyecto no declara un script `npm test`. La comprobación de la integración con la API se realiza manualmente con el backend configurado y registros de prueba.

### Lista de comprobación

- [ ] Registro válido y errores de registro y login mostrados correctamente.
- [ ] Login con `ADMIN` activo; acceso rechazado para `USER` o cuentas no autorizadas.
- [ ] Persistencia de sesión, renovación del token y cierre de sesión.
- [ ] Acceso directo a una ruta protegida sin sesión redirige a `/`.
- [ ] Navegación, listados y detalles de las doce entidades.
- [ ] Paginación anterior y siguiente, listado vacío y última página.
- [ ] Creación, edición y eliminación con registros desechables de cada entidad.
- [ ] Usuario: asignación de rol, centro educativo y edición sin cambiar contraseña.
- [ ] Favoritos: edición de la clave compuesta y conflicto al duplicar un registro.
- [ ] Conversaciones: permitir edición sin mensajes y rechazarla con mensajes.
- [ ] Reservas: edición activa, rechazo de reservas cerradas y cancelación coherente con el artículo.
- [ ] Valoraciones: creación por participante autorizado, edición activa y borrado lógico.
- [ ] Imágenes: subida, reemplazo, eliminación y rechazo de archivos inválidos.
- [ ] Formularios inválidos sin peticiones de escritura y errores de servidor visibles.
- [ ] Scroll con movimiento normal y con la preferencia de movimiento reducido.
- [ ] Modo mock: listados, detalles, paginación y bloqueo de escrituras.
- [ ] Backend no disponible y recuperación posterior de consultas reales.

No utilizar cuentas administrativas principales ni datos importantes para probar bloqueos, eliminaciones o cambios de roles. Revisar la consola del navegador y la pestaña Network durante las pruebas.

## Documentación y mantenimiento

El código utiliza comentarios JSDoc para explicar las responsabilidades de componentes, hooks, servicios, interfaces y operaciones, incluyendo las entradas, los resultados y el estado de las consultas y mutaciones. La revisión final documenta también las variables de estado, los identificadores de ruta, los DTO de edición, los controles de paginación y la procedencia de los datos simulados. Las validaciones compartidas reducen la duplicación del cliente de API y del selector de roles. No se han añadido dependencias para estas mejoras. Los DTO TypeScript reflejan los atributos que admite la API. Las páginas de cada entidad conservan la separación entre listado, detalle, creación y edición.

Para modificar una entidad, comprobar primero su controlador y DTO en el backend, adaptar los tipos del frontend, reutilizar los componentes comunes y revisar las claves de caché afectadas. Validar las reglas de negocio y las respuestas de error antes de integrar la modificación.

## Control de versiones

El proyecto utiliza GitFlow, GitHub para el repositorio y Azure DevOps para las User Stories y criterios de aceptación.

| Rama | Finalidad |
|---|---|
| `main` | Versiones estables |
| `develop` | Integración del desarrollo |
| `feature/...` | Funcionalidades o mejoras |
| `release/...` | Preparación de una versión |
| `hotfix/...` | Correcciones urgentes de una versión estable, cuando sean necesarias |

```bash
git checkout develop
git pull --ff-only origin develop
git checkout -b feature/nombre-tarea
```

Tras modificar y comprobar los archivos, realizar un commit descriptivo y subir la rama para abrir una Pull Request hacia `develop`. Vincular la PR a la tarea correspondiente. Se utilizan mensajes de commit en español con prefijos como `feat:`, `fix:`, `docs:`, `refactor:` y `chore:`.

La primera versión estable, [v1.0.0](https://github.com/Student-Pocket-Loop/palcole-react/releases/tag/v1.0.0), constituye el primer hito del proyecto. La versión definitiva para la entrega es [v2.0.1](https://github.com/Student-Pocket-Loop/palcole-react/releases/tag/v2.0.1), que incorpora todas las mejoras del CRUD, formularios, animaciones, documentación y tratamiento de errores desarrolladas mediante GitFlow. Este README documenta la versión `v2.0.1` de Palcole React.

## Resolución de problemas

| Problema | Comprobación o solución |
|---|---|
| Error `EPERM` al ejecutar npm en Windows | Detener Vite con `Ctrl+C`, cerrar procesos que estén usando los archivos y repetir `npm ci`. No borrar el lockfile. |
| No se encuentra una dependencia | Ejecutar `npm ci` y verificar que se trabaja en la raíz correcta del proyecto. |
| El puerto 5173 está ocupado | Detener el proceso que utiliza el puerto. Si se cambia, revisar también CORS. |
| Error de red o CORS | Comprobar que el backend está iniciado, la URL incluye `/api/v1` y el origen está permitido. |
| Solo aparecen datos simulados | Revisar `.env.local`, reiniciar Vite y comprobar la disponibilidad de la API. |
| Acceso restringido | Verificar que la cuenta tiene rol `ADMIN`, está habilitada y no está bloqueada. |
| No se puede editar un registro | Comprobar el origen mock, permisos, estado y reglas de negocio de la entidad. |
| Error al subir imágenes | Revisar formato, tamaño, cantidad y configuración de almacenamiento del backend. |
| Error al crear valoraciones | Comprobar la transacción completada, la identidad del participante y que el esquema de base de datos esté actualizado. |
| Una ruta directa falla tras desplegar | Configurar el servidor web para servir `index.html` en las rutas de la SPA. |

## Autoría y licencia

Proyecto académico desarrollado en el ámbito de **Student Pocket Loop**, segundo curso de Desarrollo de Aplicaciones Web, Santa Joaquina de Vedruna (curso 2026-2027).

- Panel de administración: [palcole-react](https://github.com/Student-Pocket-Loop/palcole-react).
- API REST y persistencia: [palcole-backend](https://github.com/Student-Pocket-Loop/palcole-backend).
- Aplicación web para estudiantes: [palcole-astro](https://github.com/Student-Pocket-Loop/palcole-astro).
- Historial de contribuciones: [contribuidores del repositorio](https://github.com/Student-Pocket-Loop/palcole-react/graphs/contributors).

El repositorio incluye la licencia GNU General Public License, versión 3. Consultar el archivo [LICENSE](LICENSE) para conocer sus condiciones.
