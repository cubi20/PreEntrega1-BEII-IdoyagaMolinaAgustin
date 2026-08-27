# Pre-entrega 1 - BE II: Diseño y arquitectura Backend

**Alumno:** Agustín Idoyaga Molina
**Curso:** BE II: Diseño y arquitectura Backend (diplomatura) — CoderHouse

## Descripción

Sobre el proyecto de ecommerce (Express + MongoDB) se agrega un **CRUD de usuarios** con
**autenticación y autorización** completas:

- Modelo `User` con contraseña encriptada mediante `bcrypt.hashSync`.
- Estrategias de **Passport**: `register`, `login` y `current`.
- **Login con JWT**: el token se firma al iniciar sesión y se devuelve en la respuesta,
  además de guardarse en una cookie `httpOnly`.
- Ruta **`GET /api/sessions/current`**, que valida el token y devuelve los datos del
  usuario asociado.

Los productos, carritos, vistas de Handlebars y websockets del proyecto base siguen
funcionando igual que antes.

## Requisitos

- Node.js 18 o superior
- MongoDB (local o Atlas)

## Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env      # y editar MONGO_URI / JWT_SECRET si hace falta

# 3. (Opcional) Cargar productos de ejemplo
npm run seed

# 4. Levantar el servidor
npm start
```

El servidor escucha en el puerto **8080** → http://localhost:8080

### Variables de entorno

| Variable         | Descripción                              | Default                                    |
| ---------------- | ---------------------------------------- | ------------------------------------------ |
| `MONGO_URI`      | Cadena de conexión a MongoDB             | `mongodb://127.0.0.1:27017/preEntrega1BE2` |
| `PORT`           | Puerto del servidor                      | `8080`                                     |
| `JWT_SECRET`     | Clave de firma de los JWT                | `coderSecretPreEntrega1`                   |
| `JWT_EXPIRES_IN` | Tiempo de vida del token                 | `24h`                                      |

## Modelo de usuario

| Campo        | Tipo     | Detalle                                        |
| ------------ | -------- | ---------------------------------------------- |
| `first_name` | String   | requerido                                      |
| `last_name`  | String   | requerido                                      |
| `email`      | String   | requerido y **único**                          |
| `age`        | Number   | requerido                                      |
| `password`   | String   | **hash** generado con `bcrypt.hashSync`        |
| `cart`       | ObjectId | referencia a `Carts` (se crea junto al usuario) |
| `role`       | String   | valor por defecto `'user'`                     |

La contraseña nunca se devuelve en las respuestas de la API: el `UserManager` la quita
antes de responder.

## Endpoints

### Autenticación — `/api/sessions`

| Método | Ruta        | Descripción                                                        |
| ------ | ----------- | ------------------------------------------------------------------ |
| POST   | `/register` | Registra un usuario (estrategia `register` de Passport)            |
| POST   | `/login`    | Valida credenciales y devuelve un **JWT** (estrategia `login`)     |
| GET    | `/current`  | Valida el JWT y devuelve el usuario (estrategia `current`)         |
| POST   | `/logout`   | Borra la cookie con el token                                       |

### CRUD de usuarios — `/api/users`

| Método | Ruta    | Descripción                                              |
| ------ | ------- | -------------------------------------------------------- |
| GET    | `/`     | Lista todos los usuarios                                 |
| GET    | `/:uid` | Trae un usuario por id                                   |
| POST   | `/`     | Crea un usuario (contraseña hasheada con bcrypt)         |
| PUT    | `/:uid` | Actualiza el usuario (si viene `password`, la re-hashea) |
| DELETE | `/:uid` | Elimina el usuario                                       |

### Del proyecto base

- `/api/products` → listado con paginación, filtros y ordenamiento, y ABM de productos.
- `/api/carts` → creación y gestión de carritos.
- Vistas: `/products`, `/products/:pid`, `/carts/:cid`, `/realtimeproducts`.

## Cómo probarlo

```bash
# 1. Registro
curl -X POST http://localhost:8080/api/sessions/register \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Agustin","last_name":"Idoyaga","email":"agus@coder.com","age":25,"password":"coder1234"}'

# 2. Login: devuelve el token
curl -X POST http://localhost:8080/api/sessions/login \
  -H "Content-Type: application/json" \
  -d '{"email":"agus@coder.com","password":"coder1234"}'

# 3. Current: con el token del paso anterior
curl http://localhost:8080/api/sessions/current \
  -H "Authorization: Bearer <TOKEN>"
```

En Postman se puede usar el header `Authorization: Bearer <token>` o dejar que la cookie
`coderCookieToken` que devuelve el login viaje sola.

Si el token es inválido o no se envía, `/api/sessions/current` responde **401** con el
mensaje que informa Passport (`invalid token` / `No auth token`).

## Estructura del proyecto

```
src/
├── app.js                       # Servidor Express, Passport y routers
├── config/
│   ├── database.js              # Conexión a MongoDB
│   └── passport.config.js       # Estrategias register, login y current
├── managers/
│   ├── CartManager.js
│   ├── ProductManager.js
│   └── UserManager.js           # CRUD de usuarios + hasheo de contraseña
├── middlewares/
│   └── auth.middleware.js       # passportCall y authorization por rol
├── models/
│   ├── cart.model.js
│   ├── product.model.js
│   └── user.model.js
├── routes/
│   ├── carts.router.js
│   ├── products.router.js
│   ├── sessions.router.js       # register, login, current, logout
│   ├── users.router.js          # CRUD de usuarios
│   └── views.router.js
├── sockets/
├── utils/
│   ├── hash.js                  # createHash / isValidPassword (bcrypt)
│   ├── jwt.js                   # generateToken y configuración del JWT
│   └── pagination.js
└── views/
```

## Tecnologías

Node.js · Express · MongoDB · Mongoose · Passport (local y JWT) · bcrypt · jsonwebtoken ·
cookie-parser · Handlebars · Socket.io
