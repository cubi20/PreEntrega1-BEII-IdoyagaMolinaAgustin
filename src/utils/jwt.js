import jwt from "jsonwebtoken";

// Clave de firma del token. En producción va sí o sí por variable de entorno;
// el valor por defecto es sólo para que el proyecto arranque sin configurar nada.
export const JWT_SECRET = process.env.JWT_SECRET || "coderSecretPreEntrega1";

// Tiempo de vida del token.
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "24h";

// Nombre de la cookie donde se guarda el token después del login.
export const TOKEN_COOKIE = "coderCookieToken";

// Genera el JWT con los datos mínimos del usuario. NO se incluye la
// contraseña en el payload: el token viaja en el cliente y es legible.
export const generateToken = (user) =>
  jwt.sign(
    {
      id: user._id?.toString() ?? user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
