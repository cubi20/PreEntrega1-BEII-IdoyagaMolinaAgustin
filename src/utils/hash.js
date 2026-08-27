import bcrypt from "bcrypt";

// Cantidad de rondas de sal. 10 es el valor habitual: suficiente costo de
// cálculo para el atacante sin penalizar el login del usuario.
const SALT_ROUNDS = 10;

// Hashea la contraseña con el método hashSync que pide la consigna.
export const createHash = (password) =>
  bcrypt.hashSync(password, bcrypt.genSaltSync(SALT_ROUNDS));

// Compara la contraseña en texto plano contra el hash guardado en la base.
// Devuelve false si el usuario no tiene password, para no romper la comparación.
export const isValidPassword = (password, hashedPassword) => {
  if (!password || !hashedPassword) return false;
  return bcrypt.compareSync(password, hashedPassword);
};
