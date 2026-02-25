# Backend Node.js + Express + MongoDB Atlas + Cloudinary (DAW)

Proyecto backend para FP (DAW) donde se aplican los contenidos de **NodeJS y Backend**: servidor con **Express**, base de datos en **MongoDB Atlas**, autenticación con **JWT**, **roles** (`user` / `admin`), subida de imágenes a **Cloudinary** y eliminación de archivos al borrar el usuario. Incluye **semilla (seed)**, **CRUD completo** de las colecciones y relación **1:N** (un usuario tiene un array de referencias a otra colección) evitando duplicados.

---

## Requisitos cumplidos

- [x] **2 modelos mínimo**: `User` y `Post`
- [x] **1 dato relacionado mínimo**: `User.posts` (array de IDs referenciando `Post`)
- [x] **Roles y permisos** + **middleware Auth**
- [x] **Subida de ficheros con Cloudinary** + **borrado en Cloudinary** al eliminar usuario
- [x] **README.md** documentado
- [x] **Seed** para una colección (`posts`)
- [x] Evitar **duplicados** en el array relacionado y **no pisar** datos anteriores (`$addToSet + $each`)
- [x] **CRUD completo** de todas las colecciones
- [x] Roles funcionando según lo indicado:
  - Usuarios se crean **solo** con rol `user`
  - Primer admin se crea cambiando el rol en Atlas
  - Solo admin puede cambiar el rol a otros usuarios
  - Un user no puede cambiar roles (ni el suyo ni de otros)
  - Un user solo puede borrar su propia cuenta, admin puede borrar cualquier cuenta

---

## Tecnologías usadas

- Node.js
- Express
- MongoDB Atlas + Mongoose
- JWT (jsonwebtoken)
- bcrypt (hash de contraseñas)
- Multer (subida de archivos)
- Cloudinary (almacenamiento de imágenes)
- dotenv
- nodemon (desarrollo)

---

## Estructura del proyecto
- src/
    - app.js
    - server.js
    - config/
        - db.js
        - cloudinary.js
    - middlewares/
        - auth.middleware.js
        - role.middleware.js
        - upload.middleware.js
    - models/
        - User.model.js
        - Post.model.js
    - routes/
        - auth.routes.js
        - users.routes.js
        - posts.routes.js
    - controllers/
        - auth.controller.js
        - users.controller.js
        - posts.controller.js
    - utils/
        - token.js
        - seed.js
    - scripts/
        - seed.run.js
- .env
- README.md


---



## Instalación y arranque

```bash
npm install
npm run dev
Servidor: http://localhost:3000

```

### Variables de entorno (.env)
PORT=3000
MONGO_URI=mongodb+srv://USUARIO:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
JWT_SECRET=una_clave_super_secreta
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx


```

## Seed

Este proyecto incluye una semilla para la colección posts.

```bash
npm run seed
```

## Roles y permisos
- Roles

    - user: rol por defecto al registrarse

    - admin: rol con permisos extra

- Reglas

    - Un usuario solo puede registrarse como user

    - El primer admin se crea manualmente en Mongo Atlas cambiando el campo role

    - Un admin puede:

        - cambiar el rol de otros usuarios

        - borrar cuentas de otros usuarios

        - crear/editar/borrar posts (según configuración de rutas)

    - Un user:

        - no puede cambiar roles

        - no puede borrar a otros usuarios

        - solo puede borrar su propia cuenta

## Subida imagen

En el registro de usuario se envía una imagen desde el equipo.

- Campo esperado: image

- Tipo de body: form-data

- Al eliminar el usuario, también se elimina la imagen en Cloudinary usando su public_id.

## Relacion entre colecciones 

El modelo User tiene un campo:

- posts: [ObjectId] que referencia Post

Para añadir posts al array sin duplicar y sin sobrescribir los anteriores se utiliza MongoDB:

- $addToSet + $each

Esto evita duplicados y mantiene los datos previos.

## Endpoints

## Endpoints

### Auth

| Método | Endpoint | Auth | Body | Descripción |
|---|---|---|---|---|
| POST | /api/auth/register | No | form-data: username, email, password, image | Registro con imagen (Cloudinary) |
| POST | /api/auth/login | No | JSON: email, password | Login y token |

### Users

| Método | Endpoint | Auth | Body | Descripción |
|---|---|---|---|---|
| GET | /api/users/me | Sí | - | Devuelve el usuario logueado |
| GET | /api/users | Admin | - | Lista todos los usuarios |
| PATCH | /api/users/me | Sí | form-data opcional: username, email, password, image | Actualiza mis datos |
| PATCH | /api/users/:id/role | Admin | JSON: role | Cambia el rol de un usuario |
| PATCH | /api/users/:id/posts | Sí | JSON: postIds[] | Añade posts sin duplicados (valida existencia) |
| DELETE | /api/users/:id | Sí | - | Borra cuenta (propia o cualquier cuenta si admin) |

### Posts

| Método | Endpoint | Auth | Body | Descripción |
|---|---|---|---|---|
| GET | /api/posts | No | - | Lista posts |
| GET | /api/posts/:id | No | - | Obtiene 1 post |
| POST | /api/posts | Admin | JSON: title, content | Crea post |
| PUT | /api/posts/:id | Admin | JSON | Actualiza post |
| DELETE | /api/posts/:id | Admin | - | Elimina post |

## Usuario Admin (para corrección)

Email: pedro1@gmail.com  
Password: Admin1234

## Scripts disponibles
```bash
npm run dev     # Arranca con nodemon
npm start       # Arranca normal
npm run seed    # Ejecuta la semilla
```