import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";

import UserManager from "../managers/UserManager.js";
import { isValidPassword } from "../utils/hash.js";
import { JWT_SECRET, TOKEN_COOKIE } from "../utils/jwt.js";

const userManager = new UserManager();

// Extractor propio: el token puede llegar por cookie (navegador) o por el
// header Authorization: Bearer <token> (Postman / clientes de API).
const cookieExtractor = (req) => req?.cookies?.[TOKEN_COOKIE] ?? null;

const initializePassport = () => {
  // Estrategia "register": crea el usuario a partir del body.
  // usernameField: el modelo se identifica por email, no por username.
  passport.use(
    "register",
    new LocalStrategy(
      { usernameField: "email", passReqToCallback: true },
      async (req, email, password, done) => {
        try {
          const newUser = await userManager.createUser({ ...req.body, email, password });
          return done(null, newUser);
        } catch (error) {
          // Errores de validación o email repetido: no son fallas del server,
          // se informan como credenciales/datos rechazados.
          return done(null, false, { message: error.message });
        }
      }
    )
  );

  // Estrategia "login": valida email + contraseña contra el hash de bcrypt.
  passport.use(
    "login",
    new LocalStrategy(
      { usernameField: "email" },
      async (email, password, done) => {
        try {
          const user = await userManager.getUserByEmail(email);
          if (!user) {
            return done(null, false, { message: "Email o contraseña incorrectos" });
          }
          if (!isValidPassword(password, user.password)) {
            return done(null, false, { message: "Email o contraseña incorrectos" });
          }

          // El hash no sigue viaje más allá de esta validación.
          const { password: _omit, ...safeUser } = user;
          return done(null, safeUser);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  // Estrategia "current": valida el JWT y deja en req.user los datos frescos
  // del usuario asociado al token (los lee de la base, no del payload).
  passport.use(
    "current",
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromExtractors([
          cookieExtractor,
          ExtractJwt.fromAuthHeaderAsBearerToken(),
        ]),
        secretOrKey: JWT_SECRET,
      },
      async (payload, done) => {
        try {
          const user = await userManager.getUserById(payload.id);
          return done(null, user);
        } catch (error) {
          // El token es válido pero el usuario ya no existe en la base.
          return done(null, false, { message: "El usuario del token ya no existe" });
        }
      }
    )
  );
};

export default initializePassport;
