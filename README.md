# CineClub · Examen final

CineClub es una aplicación de películas y clientes desarrollada con Node.js, Express, el driver nativo de MongoDB y React. Incluye catálogo público, registro, login y un BackOffice donde cada usuario administra las fichas que creó.

## Requisitos y versiones

- Node.js 24 LTS. Versión verificada: 24.21.0.
- pnpm 12.4.2.
- MongoDB local o MongoDB Atlas. Las pruebas usan MongoDB 7.0.24 temporal.

Dependencias verificadas: Express 5.3.0, MongoDB driver 7.9.1, bcrypt 6.0.0, jsonwebtoken 9.0.3, Multer 2.5.0, React 19.3.1, React Router 7.18.7, React Hook Form 7.92.0, Zod 4.6.7 y Vite 7.3.8. Los lockfiles de cada carpeta conservan las versiones resueltas.

## Estructura

```text
back/
  main.js                 conexión y arranque
  app.js                  Express, API, imágenes y frontend compilado
  api/routes/             URIs y cadenas de middlewares
  api/controllers/        solicitudes y respuestas HTTP
  services/               MongoDB, usuarios, propiedad y archivos
  middlewares/            JWT, propiedad, validación y Multer
  schemas/                validación con Zod
  data/                   15 películas iniciales y géneros
  public/img/             imágenes originales
  scripts/                seed, arranque de producción y prueba temporal
  tests/                  pruebas unitarias y de integración
front/
  src/main.jsx            router y proveedor de sesión
  src/pages/              páginas públicas y administración
  src/components/         componentes de catálogo, formularios y BackOffice
  src/hooks/              carga, búsqueda, autenticación, imágenes y guardado
  src/context/            sesión
  src/services/           consumo HTTP centralizado
  src/schemas/            validación de formularios
  tests/                  recorridos de navegador
scripts/build.mjs         instalación y build para el hosting
render.yaml               despliegue de un servicio gratuito
```

## Correcciones incorporadas

El formulario de fichas se divide entre la página `Ficha`, los componentes `FormularioFicha`, `CamposPelicula` y `SelectorImagen`, y los hooks `useCargarFicha`, `useImagenFicha` y `useGuardarFicha`. El catálogo y la autenticación también separan sus controles y lógica en componentes y hooks.

Al crear una película o un cliente, el backend toma `propietarioId` del usuario autenticado por JWT. No acepta ese campo desde el body. Antes de editar o eliminar verifica que la ficha pertenezca a esa cuenta; la actualización en MongoDB vuelve a incluir al propietario en el filtro. Otra cuenta recibe 403 y no modifica el documento.

Las fichas del seed y los documentos anteriores sin propietario no se asignan automáticamente a ninguna cuenta. Las películas de ese grupo permanecen públicas y de consulta; ningún usuario común puede apropiárselas editando una URL. Para probar el CRUD se crean fichas con una cuenta registrada.

## Parte pública y administración

- `/` y `/peliculas`: catálogo público con búsqueda y filtros combinables.
- `/peliculas/:id`: detalle público y enlace al tráiler.
- `/registro` y `/login`: acceso de usuarios.
- `/admin`: resumen del BackOffice, protegido.
- `/admin/peliculas`: películas creadas por la cuenta actual.
- `/admin/clientes`: clientes creados por la cuenta actual.
- `/admin/peliculas/nueva` y `/admin/clientes/nuevo`: altas.
- `/admin/peliculas/:id` y `/admin/clientes/:id`: detalles propios.
- `/:tipo/:id/editar` y `/:tipo/:id/eliminar`, dentro de `/admin`: edición y baja con confirmación.
- `/logout`: cierre de sesión.

Las rutas protegidas de React controlan la navegación. La autorización real se aplica en Express. Los enlaces antiguos del parcial redirigen a sus equivalentes de administración.

## Variables de entorno

Cada carpeta incluye `.env.example`. Copiarlo como `.env` y completar los valores. Los `.env` reales se entregan aparte y no se suben a GitHub.

| Carpeta | Variable | Uso |
| --- | --- | --- |
| back | `MONGO_URI` | URI local o conexión propia de Atlas. |
| back | `MONGO_DB` | Usar `cineclub_final` para separar la base del parcial. Si se omite, se conserva el valor compatible `AH20232CP1`. |
| back | `JWT_SECRET` | Secreto propio de al menos 32 caracteres. |
| back | `PORT` | Puerto local 3333. El hosting asigna su propio puerto. |
| back | `FRONTEND_ORIGIN` | Origen permitido en desarrollo: `http://localhost:5173`. En Render se utiliza automáticamente `RENDER_EXTERNAL_URL` si se omite esta variable. |
| front | `VITE_API_URL` | Desarrollo: `http://localhost:3333/api`. Producción en el mismo servidor: `/api`. |

Para generar un secreto:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Guardar el resultado únicamente en el `.env` del backend. Reiniciar ambos procesos después de cambiar variables.

## Ejecución local

Desde la carpeta del proyecto, abrir dos terminales. Si PowerShell bloquea scripts, reemplazar `pnpm` por `pnpm.cmd`.

Primera terminal:

```powershell
cd back
pnpm install
Copy-Item .env.example .env
```

Completar `.env` con una base propia disponible y un secreto nuevo. Luego:

```powershell
pnpm run seed
pnpm run dev
```

Segunda terminal:

```powershell
cd front
pnpm install
Copy-Item .env.example .env
pnpm run dev
```

No volver a copiar las plantillas sobre archivos ya configurados. La interfaz está en `http://localhost:5173`; la API en `http://localhost:3333/api/peliculas`. Mantener ambos procesos activos. Ctrl+C los detiene.

Para una prueba temporal sin configurar MongoDB, ejecutar `node scripts/dev-test.js` desde `back/`, y luego iniciar Vite desde `front/`. Ese modo no lee `.env`, carga el seed y descarta los datos al cerrar el backend. El arranque normal usa la base configurada y conserva sus datos.

## Seed e imágenes

`pnpm run seed` carga 15 películas, cinco géneros y dos fichas iniciales de Clientes. No crea usuarios ni contraseñas predeterminadas. Es repetible: utiliza IDs estables y `$setOnInsert`, conserva documentos existentes y no reactiva bajas. No ejecuta `drop` ni reemplazos masivos.

Las imágenes originales se sirven desde `back/public/img/`. Las imágenes nuevas se reciben mediante Multer, se validan y se almacenan como datos binarios dentro de la ficha de MongoDB. Se guardan en la misma escritura que la ficha; si falla la operación, no queda un archivo separado huérfano. Esto permite conservarlas después de reiniciar o redesplegar un hosting con disco temporal.

Cada archivo admite hasta 5 MB, por debajo del límite de documento de MongoDB. Las respuestas JSON excluyen el contenido binario. Las imágenes se solicitan por `/img/subida-<UUID>.jpg|png|webp`.

## API

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/health` | Público; comprobación del servicio. |
| GET | `/api/peliculas` | Público; filtros `titulo`, `genero`, `anio`. |
| GET | `/api/peliculas/mias` | JWT; solo películas propias. |
| GET | `/api/peliculas/:id` | Público. |
| POST | `/api/peliculas` | JWT; propietario tomado del token. |
| PUT/PATCH | `/api/peliculas/:id` | JWT y propietario. |
| DELETE | `/api/peliculas/:id` | JWT y propietario; baja lógica. |
| GET | `/api/clientes` | JWT; solo clientes propios. |
| GET | `/api/clientes/:id` | JWT y propietario. |
| POST | `/api/clientes` | JWT; propietario tomado del token. |
| PUT/DELETE | `/api/clientes/:id` | JWT y propietario. |
| POST | `/api/usuarios` | Público; registro. |
| POST | `/api/usuarios/login` | Público; login. |

Registro: `name`, `username`, `email`, `password`, `passwordConfirm`. Login: `email`, `password`. Las contraseñas se guardan con bcrypt y nunca se devuelven. El email se normaliza y tiene índice único. El JWT usa HS256, incluye el ID y vence a las dos horas.

La sesión se mantiene en Context y `cineclub.session.v2` de localStorage. Un 401 de una llamada protegida limpia esa sesión y lleva al login. El cierre de sesión elimina únicamente la clave de CineClub.

Películas utiliza `titulo`, `descripcion`, `genero`, `anio`, `director`, `enlace` e `imagen`; Clientes utiliza `nombre`, `foto` y `descripcion`. Zod rechaza campos adicionales como `_id`, `eliminado`, `propietarioId`, privilegios y contenido binario enviado por JSON.

Para imágenes por URL, enviar JSON con `imagen` o `foto`. Se admite HTTP/HTTPS sin credenciales o rutas `/img/...` existentes. Para archivo local, enviar FormData con los demás campos y un único `archivoImagen`, sin enviar a la vez el campo URL. Se aceptan JPG, PNG y WebP con MIME y firma válidos. En edición se conserva la imagen si se omite una nueva.

Estados: 200 lectura/edición, 201 alta, 204 baja, 400 validación, 401 sesión inválida, 403 ficha ajena, 404 recurso inexistente, 409 email duplicado y 413 tamaño excedido. Los errores incluyen `message` y, cuando corresponde, `errors` por campo.

## Despliegue gratuito en Render y Atlas

El proyecto incluye `render.yaml` para un único Web Service gratuito. Express sirve la API, las imágenes y el build de React bajo la misma URL. Las rutas de React funcionan al refrescar directamente una página privada.

1. Subir el contenido actualizado de este proyecto a la raíz de un repositorio de GitHub, incluyendo `render.yaml`, `scripts/`, `back/`, `front/` y este README. Conservar `.gitignore` y los dos `.env.example`; excluir `.env`, dependencias instaladas y salidas de pruebas.
2. En una cuenta propia de Atlas, disponer de una base `cineclub_final` y de un usuario de base con acceso de lectura/escritura a esa base. No usar la base original del parcial para verificar cambios.
3. En Render, crear un Blueprint desde el repositorio actualizado y seleccionar el plan `free` indicado por el archivo.
4. Completar `MONGO_URI` en el formulario privado de Render. El resto está definido en el Blueprint: base `cineclub_final`, secreto JWT generado y `VITE_API_URL=/api`.
5. En Atlas, autorizar en Network Access las IP de salida del servicio de Render. Esas direcciones se consultan en el panel del servicio.
6. Esperar el despliegue. El arranque carga el seed de forma repetible antes de escuchar. Abrir la URL `https://<nombre-del-servicio>.onrender.com` devuelta por Render.
7. Registrar una cuenta y comprobar catálogo, administración, carga de imagen y permisos entre dos cuentas. Entregar la URL real del servicio, además del repositorio.

Render ejecuta `corepack enable && corepack prepare pnpm@12.4.2 --activate && node scripts/build.mjs` para construir, y `node back/scripts/start-production.js` para iniciar. La comprobación de salud usa `/api/health`. El primer acceso tras un periodo de inactividad puede tardar mientras se inicia el servicio gratuito.

La existencia de `render.yaml` prepara el despliegue; la publicación solo queda completada cuando Render devuelve una URL accesible y la conexión con Atlas funciona.

Referencias: [Web Services de Render](https://render.com/docs/web-services), [plan gratuito](https://render.com/docs/free), [Blueprints](https://render.com/docs/blueprint-spec), [conexiones de Atlas](https://www.mongodb.com/docs/atlas/troubleshoot-connection/).

## Pruebas y recorrido de defensa

Desde `back/`:

```powershell
pnpm test
pnpm run test:integration
```

Desde `front/`, con las dependencias de ambas carpetas instaladas:

```powershell
pnpm run build
pnpm run test:e2e
```

`pnpm run test:e2e` compila automáticamente con `VITE_API_URL=/api` antes de iniciar las pruebas. Así también verifica el build servido por Express, además del frontend de desarrollo.

La integración y los recorridos E2E crean bases temporales independientes y no leen los `.env` reales. La primera ejecución requiere descargar MongoDB 7.0.24. Las pruebas de navegador usan los puertos 3334 y 5174; en Windows requieren Edge y, en otros sistemas, Chromium de Playwright.

Se verifican registro, duplicados, contraseñas con hash, login correcto/incorrecto, tokens inválidos/expirados, los 15 pósters, filtros, seed repetible, CRUD de ambas entidades, imágenes persistentes, rechazo de cambios entre dos usuarios y acceso directo a rutas privadas. También se prueba el frontend compilado servido por Express bajo la misma URL.

Para defender las correcciones: crear una ficha con la cuenta A; entrar con B y comprobar que no figura en su administración, que el detalle público no ofrece editar/eliminar y que un PUT/DELETE directo con el token de B responde 403. Volver a A y realizar la edición y baja.
