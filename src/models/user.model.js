import mongoose from "mongoose";

// Esquema de usuarios pedido por la consigna de la Pre-entrega 1.
// La contraseña NUNCA se guarda en texto plano: el manager la hashea con
// bcrypt.hashSync antes de crear o actualizar el documento.
const userSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true, trim: true },
    last_name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    age: { type: Number, required: true, min: 0 },
    password: { type: String, required: true },
    // Referencia al carrito del usuario (mismo criterio que usa cart.model
    // para referenciar productos: se guarda sólo el ObjectId).
    cart: { type: mongoose.Schema.Types.ObjectId, ref: "Cart" },
    role: { type: String, default: "user" },
  },
  { versionKey: false }
);

// Nota: el índice único por email lo crea Mongoose a partir del unique: true
// del campo, así que no hace falta declararlo de nuevo con schema.index().

const UserModel = mongoose.model("User", userSchema);

export default UserModel;
