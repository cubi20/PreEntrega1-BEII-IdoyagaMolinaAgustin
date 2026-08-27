import mongoose from "mongoose";
import UserModel from "../models/user.model.js";
import CartManager from "./CartManager.js";
import { createHash } from "../utils/hash.js";

const cartManager = new CartManager();

// Manager de usuarios. Sigue el mismo criterio que ProductManager y
// CartManager: toda la lógica de negocio y las validaciones viven acá, y los
// routers sólo traducen entre HTTP y estos métodos.
class UserManager {
  #assertValidId(uid) {
    if (!mongoose.isValidObjectId(uid)) {
      throw new Error(`No existe un usuario con el id ${uid}`);
    }
  }

  // Saca el password del objeto antes de devolverlo: el hash no viaja nunca
  // en una respuesta de la API.
  #sanitize(user) {
    if (!user) return user;
    const { password, ...safeUser } = user;
    return safeUser;
  }

  // Crea el usuario con la contraseña hasheada y un carrito propio asociado.
  async createUser(data) {
    const { first_name, last_name, email, age, password, role, cart } = data ?? {};

    if (!first_name || !last_name || !email || !password) {
      throw new Error("first_name, last_name, email y password son obligatorios");
    }
    if (age === undefined || age === null || age === "") {
      throw new Error("El campo age es obligatorio");
    }
    if (Number.isNaN(Number(age)) || Number(age) < 0) {
      throw new Error("El campo age debe ser un número mayor o igual a 0");
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await UserModel.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw new Error(`Ya existe un usuario registrado con el email ${normalizedEmail}`);
    }

    // Si no llega un carrito, se le crea uno vacío al usuario.
    const cartId = cart ?? (await cartManager.createCart())._id;

    const newUser = await UserModel.create({
      first_name,
      last_name,
      email: normalizedEmail,
      age: Number(age),
      password: createHash(password),
      cart: cartId,
      // El rol se toma del body sólo si viene; si no, el default del modelo.
      ...(role ? { role } : {}),
    });

    return this.#sanitize(newUser.toObject());
  }

  async getUsers() {
    const users = await UserModel.find().populate("cart").lean();
    return users.map((user) => this.#sanitize(user));
  }

  async getUserById(uid) {
    this.#assertValidId(uid);

    const user = await UserModel.findById(uid).populate("cart").lean();
    if (!user) {
      throw new Error(`No existe un usuario con el id ${uid}`);
    }
    return this.#sanitize(user);
  }

  // Búsqueda por email SIN sanitizar: la usan las estrategias de Passport,
  // que necesitan el hash para comparar la contraseña.
  async getUserByEmail(email) {
    if (!email) return null;
    return UserModel.findOne({ email: String(email).trim().toLowerCase() }).lean();
  }

  // Actualiza los campos permitidos. Si viene password, se vuelve a hashear:
  // así nunca puede quedar una contraseña en texto plano en la base.
  async updateUser(uid, data) {
    this.#assertValidId(uid);

    const allowedFields = ["first_name", "last_name", "email", "age", "password", "role", "cart"];
    const updates = {};

    for (const field of allowedFields) {
      if (data?.[field] === undefined) continue;

      if (field === "password") {
        updates.password = createHash(data.password);
      } else if (field === "email") {
        updates.email = String(data.email).trim().toLowerCase();
      } else if (field === "age") {
        if (Number.isNaN(Number(data.age)) || Number(data.age) < 0) {
          throw new Error("El campo age debe ser un número mayor o igual a 0");
        }
        updates.age = Number(data.age);
      } else {
        updates[field] = data[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      throw new Error("No se recibió ningún campo válido para actualizar");
    }

    // El email es único: se controla acá para devolver un mensaje claro en
    // lugar del error crudo del índice de MongoDB.
    if (updates.email) {
      const owner = await UserModel.findOne({ email: updates.email });
      if (owner && owner._id.toString() !== uid) {
        throw new Error(`Ya existe un usuario registrado con el email ${updates.email}`);
      }
    }

    const updatedUser = await UserModel.findByIdAndUpdate(uid, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updatedUser) {
      throw new Error(`No existe un usuario con el id ${uid}`);
    }
    return this.#sanitize(updatedUser);
  }

  async deleteUser(uid) {
    this.#assertValidId(uid);

    const deletedUser = await UserModel.findByIdAndDelete(uid).lean();
    if (!deletedUser) {
      throw new Error(`No existe un usuario con el id ${uid}`);
    }
    return this.#sanitize(deletedUser);
  }
}

export default UserManager;
