import { Router } from "express";
import passport from "passport";

import { passportCall } from "../middlewares/auth.middleware.js";
import { generateToken, TOKEN_COOKIE } from "../utils/jwt.js";

const router = Router();

// POST /register - Registra el usuario con la estrategia "register" de Passport.
// El hasheo de la contraseña y la creación del carrito los resuelve el manager.
// Se usa el callback propio para responder 400 (dato inválido o email repetido)
// en lugar del 401 genérico que devolvería Passport.
router.post("/register", (req, res, next) => {
  passport.authenticate("register", { session: false }, (error, user, info) => {
    if (error) return next(error);

    if (!user) {
      return res.status(400).json({
        status: "error",
        message: info?.message ?? "No se pudo registrar el usuario",
      });
    }

    return res.status(201).json({ status: "success", payload: user });
  })(req, res, next);
});

// POST /login - Valida las credenciales con la estrategia "login" y, si son
// correctas, firma un JWT. El token se devuelve en el body y además se guarda
// en una cookie httpOnly para que el navegador lo mande solo.
router.post("/login", passportCall("login"), (req, res) => {
  const token = generateToken(req.user);

  res
    .cookie(TOKEN_COOKIE, token, {
      httpOnly: true, // no accesible desde JavaScript del cliente
      maxAge: 24 * 60 * 60 * 1000, // 24 horas, igual que el expiresIn del token
    })
    .status(200)
    .json({ status: "success", message: "Login exitoso", token });
});

// GET /current - Ruta pedida por la consigna. La estrategia "current" valida
// el JWT y extrae el usuario asociado; si el token es inválido o no existe,
// passportCall devuelve el error de Passport con status 401.
router.get("/current", passportCall("current"), (req, res) => {
  res.status(200).json({ status: "success", payload: req.user });
});

// POST /logout - Borra la cookie con el token
router.post("/logout", (req, res) => {
  res.clearCookie(TOKEN_COOKIE).status(200).json({
    status: "success",
    message: "Sesión cerrada",
  });
});

export default router;
