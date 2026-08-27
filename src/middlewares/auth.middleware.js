import passport from "passport";

// Envuelve passport.authenticate con un callback propio para poder devolver
// el error de Passport en el mismo formato { status, message } que usa el
// resto de la API, en lugar del "Unauthorized" pelado que manda por defecto.
export const passportCall = (strategy) => (req, res, next) => {
  passport.authenticate(strategy, { session: false }, (error, user, info) => {
    if (error) return next(error);

    if (!user) {
      return res.status(401).json({
        status: "error",
        message:
          info?.message ??
          info?.toString() ??
          "No autorizado: token inválido o inexistente",
      });
    }

    req.user = user;
    return next();
  })(req, res, next);
};

// Autorización por rol. Se apoya en el usuario que dejó passportCall en
// req.user, así que siempre va DESPUÉS de la autenticación.
export const authorization = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ status: "error", message: "No autenticado" });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      status: "error",
      message: "No tenés permisos para acceder a este recurso",
    });
  }
  return next();
};
