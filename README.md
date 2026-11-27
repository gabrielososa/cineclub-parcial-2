# CineClub

Proyecto del segundo parcial de Aplicaciones Híbridas. CineClub permite consultar un catálogo de películas, buscar por título, género y año, ver fichas y tráileres, y gestionar películas y clientes mediante una sesión de usuario.

El backend es una API REST con Node.js, Express y el driver nativo de MongoDB. El frontend utiliza React, Vite, React Router, Context, React Hook Form y Zod. Las colecciones son `Peliculas`, `Clientes` y `Usuarios`. Los clientes son fichas del catálogo, independientes de los usuarios que inician sesión.

## Requisitos y versiones

- Node.js 24 LTS y pnpm 12.4.2. Se verificó con Node 24.21.0.
- MongoDB local o una instancia propia accesible. Las pruebas se realizaron con MongoDB 7.0.24.
- Dos terminales para ejecutar backend y frontend.

Versiones verificadas: Express 5.3.0, driver MongoDB 7.9.1, Multer 2.5.0, bcrypt 6.0.0, jsonwebtoken 9.0.3, React 19.3.1, React Router 7.18.7, Vite 7.3.8, React Hook Form 7.92.0 y Zod 4.6.7. Los archivos `pnpm-lock.yaml` fijan las versiones resueltas.

## Estructura

```text
back/
  main.js                 conexión y arranque del servidor
  app.js                  configuración de Express y errores
  api/routes/             rutas y cadenas de middlewares
  api/controllers/        solicitudes y respuestas HTTP
  services/               MongoDB, usuarios y archivos
  middlewares/            autenticación, validación y carga de imágenes
  schemas/                esquemas Zod
  data/                   películas iniciales y géneros
  public/img/             pósters y fotos
  scripts/                seed y entorno temporal de prueba
  tests/                  pruebas unitarias y de integración
front/
  src/main.jsx            router y proveedor de sesión
  src/components/         componentes reutilizables y rutas protegidas
  src/pages/              páginas del catálogo, CRUD y autenticación
  src/context/            sesión
  src/services/           consumo centralizado de la API
  src/schemas/            validación de formularios
  tests/                  pruebas de navegador
```

## Variables de entorno

Cada carpeta incluye `.env.example`. Copiarlo como `.env` y completar los valores antes de iniciar la aplicación. Los `.env` reales se entregan aparte por el canal privado de la cátedra; no deben subirse a un repositorio público.

| Carpeta | Variable | Configuración |
| --- | --- | --- |
| back | `MONGO_URI` | URI propia. Local: `mongodb://127.0.0.1:27017`. |
| back | `MONGO_DB` | Nombre de la base. Si se omite, se usa `AH20232CP1`. La configuración local de entrega usa `cineclub_entrega`. |
| back | `PORT` | Puerto del backend. Predeterminado: `3333`. |
| back | `FRONTEND_ORIGIN` | Origen permitido por CORS: `http://localhost:5173`. |
| back | `JWT_SECRET` | Secreto propio de al menos 32 caracteres, exclusivo del backend. |
| front | `VITE_API_URL` | URL de la API: `http://localhost:3333/api`. |

Si se reciben los `.env` privados junto a la entrega, colocar el de `back/` en `back/.env` y el de `front/` en `front/.env`. Esa configuración requiere MongoDB iniciado en el puerto 27017. Si se usa otro servidor, ajustar `MONGO_URI` y `MONGO_DB`.

Para generar un secreto nuevo:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Guardar el resultado únicamente en `back/.env`. Ninguna variable `VITE_` debe contener secretos. Reiniciar los procesos después de cambiar sus variables.

## Instalación y ejecución

Abrir dos terminales desde la carpeta del proyecto. Si PowerShell bloquea los scripts de pnpm, usar `pnpm.cmd` en lugar de `pnpm`.

Primera terminal:

```powershell
cd back
pnpm install
```

Colocar o completar `back/.env`, iniciar MongoDB y ejecutar:

```powershell
pnpm run seed
pnpm run dev
```

Segunda terminal:

```powershell
cd front
pnpm install
```

Colocar o completar `front/.env` y ejecutar:

```powershell
pnpm run dev
```

Para crear los `.env` a partir de las plantillas, ejecutar `Copy-Item .env.example .env` dentro de cada carpeta y luego editarlos. No sobrescribir archivos ya configurados.

- Interfaz: http://localhost:5173.
- API de películas: http://localhost:3333/api/peliculas.
- Imágenes: http://localhost:3333/img/inception.jpg.
- Backend sin watch: `pnpm start` desde `back/`.
- Compilación del frontend: `pnpm run build` desde `front/`.

Para reproducir exactamente las dependencias del lockfile, usar `pnpm install --frozen-lockfile` en ambas carpetas. Los archivos `pnpm-workspace.yaml` habilitan los scripts de instalación necesarios de bcrypt y esbuild.

Abrir la interfaz con `localhost`. Si se utiliza `127.0.0.1` u otro origen, ajustar también `FRONTEND_ORIGIN`. Mantener ambas terminales abiertas mientras se usa la aplicación. Para detenerlas, presionar Ctrl+C.

## Datos iniciales

El seed carga 15 películas, cinco géneros y dos fichas de Clientes: Alex Demo y Valen Demo. No crea cuentas de acceso; los usuarios se registran desde la interfaz.

El seed utiliza `$setOnInsert`, reconoce registros existentes y no los reemplaza. Los registros que crea tienen IDs estables para conservar sus ediciones y bajas al repetir la carga. No ejecuta `drop` ni reemplazos masivos. Las bajas son lógicas y se excluyen de los listados y detalles. Los documentos antiguos sin `eliminado` siguen siendo visibles.

Películas mantiene `titulo`, `descripcion`, `genero`, `anio`, `director`, `enlace`, `imagen` y `_id`. Clientes utiliza `nombre`, `foto`, `descripcion` y `_id`. Se conservan los 15 registros, pósters y enlaces del catálogo inicial.

## API y permisos

| Método | URI | Permiso |
| --- | --- | --- |
| GET | `/api/peliculas` | Público. Admite `titulo`, `genero` y `anio` combinables. |
| GET | `/api/peliculas/:id` | Público. |
| POST | `/api/peliculas` | JWT. |
| PUT | `/api/peliculas/:id` | JWT. |
| PATCH | `/api/peliculas/:id` | JWT; actualización parcial. |
| DELETE | `/api/peliculas/:id` | JWT; baja lógica. |
| GET | `/api/clientes` | JWT. |
| GET | `/api/clientes/:id` | JWT. |
| POST | `/api/clientes` | JWT. |
| PUT | `/api/clientes/:id` | JWT. |
| DELETE | `/api/clientes/:id` | JWT; baja lógica. |
| POST | `/api/usuarios` | Público; registro. |
| POST | `/api/usuarios/login` | Público; inicio de sesión. |

Las solicitudes protegidas requieren `Authorization: Bearer <token>`. Todos los usuarios registrados tienen los mismos permisos.

El registro recibe `name`, `username`, `email`, `password` y `passwordConfirm`. El login recibe `email` y `password`, y devuelve `_id`, `name`, `username`, `email` y `token`. Las respuestas nunca incluyen la contraseña ni su hash.

Los listados devuelven arrays; el detalle, alta y edición devuelven objetos JSON. Estados: 200 para lectura y edición, 201 para alta, 204 para baja, 400 para datos inválidos, 401 para credenciales o sesión inválidas, 404 para recursos inexistentes, 409 para email duplicado y 413 para exceso de tamaño. Los errores incluyen `message` y, cuando corresponde, `errors` con mensajes por campo.

## Validación, imágenes y sesión

Los formularios y la API validan con Zod. Se rechazan campos adicionales como `_id`, `eliminado` o privilegios enviados en el cuerpo. Los IDs deben tener 24 caracteres hexadecimales. El año debe ser un entero entre 1888 y el año actual más cinco. Los géneros son `accion`, `comedia`, `drama`, `terror` y `animacion`.

Para referir una imagen existente, enviar JSON con `imagen` o `foto`. Se admiten URLs HTTP/HTTPS sin credenciales y rutas `/img/archivo.ext`; se comprueba la existencia de imágenes locales. Las URLs externas se validan sintácticamente.

Para subir una imagen, enviar `FormData` con los campos y un único archivo llamado `archivoImagen`, sin enviar a la vez el campo URL. Se acepta JPG, PNG o WebP de hasta 5 MB. Se verifican MIME y firma y se genera un nombre nuevo. La ficha se valida antes de guardar el archivo. En edición, omitir la imagen conserva la anterior. Si falla una escritura, se elimina únicamente el archivo nuevo de esa operación.

Las contraseñas se guardan con bcrypt. El registro exige ocho caracteres mínimos, mayúscula, minúscula, número, un símbolo de `@#!~%/()=` y un máximo de 72 bytes UTF-8. El email se normaliza y tiene índice único.

Los JWT usan HS256 y vencen a las dos horas. Express verifica firma y vencimiento. React mantiene la sesión en Context y en la clave `cineclub.session.v2` de localStorage. Un 401 de una solicitud protegida elimina la sesión y lleva al login. Cerrar sesión borra únicamente la clave de CineClub.

## Recorrido y pruebas

1. Ejecutar el seed dos veces y comprobar que siguen apareciendo 15 películas.
2. Combinar drama, 1994 y título `suenos`; debe aparecer Sueños de libertad.
3. Entrar a Clientes sin sesión; debe redirigir al login.
4. Registrar una cuenta, probar una contraseña incorrecta e iniciar sesión correctamente.
5. Crear una película con imagen local, ver su detalle, editar sin cambiar la imagen y refrescar una página protegida.
6. Cancelar una eliminación y luego confirmar la baja de la ficha de prueba.
7. Repetir alta, listado, detalle, edición y baja con Clientes.
8. Cerrar sesión y comprobar que volver a Clientes lleva al login.

Backend, desde `back/`:

```powershell
pnpm test
pnpm run test:integration
```

La integración usa MongoDB real temporal, una base independiente y un secreto aleatorio; no lee `.env`. La primera ejecución descarga MongoDB 7.0.24 y requiere Internet; después utiliza la caché.

Frontend, desde `front/`, con las dependencias de ambas carpetas instaladas:

```powershell
pnpm run build
pnpm run test:e2e
```

Los recorridos E2E usan los puertos 3334 y 5174 y otra base temporal. En Windows usan Microsoft Edge; en Linux/macOS instalar Chromium con `pnpm exec playwright install chromium`. Se verificaron siete pruebas unitarias, siete de integración contando el caso contenedor y dos recorridos de navegador. El build se completó correctamente.

Para una demostración temporal sin instalar MongoDB como servicio, ejecutar `node scripts/dev-test.js` desde `back/` y levantar Vite desde `front/`. Ese modo carga los datos iniciales automáticamente, no lee `.env` y descarta cambios y cuentas al cerrar el backend. Para conservar los datos, usar el arranque normal con la configuración propia de MongoDB.
