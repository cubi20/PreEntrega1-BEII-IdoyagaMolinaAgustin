import { Router } from "express";
import UserManager from "../managers/UserManager.js";

const router = Router();
const userManager = new UserManager();

// CRUD de usuarios. En todas las respuestas el password queda afuera: lo
// filtra el manager antes de devolver el documento.

// GET / - Lista todos los usuarios
router.get("/", async (req, res) => {
  try {
    const users = await userManager.getUsers();
    res.status(200).json({ status: "success", payload: users });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// GET /:uid - Trae un usuario por id
router.get("/:uid", async (req, res) => {
  try {
    const user = await userManager.getUserById(req.params.uid);
    res.status(200).json({ status: "success", payload: user });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

// POST / - Crea un usuario (la contraseña se guarda hasheada con bcrypt)
router.post("/", async (req, res) => {
  try {
    const newUser = await userManager.createUser(req.body);
    res.status(201).json({ status: "success", payload: newUser });
  } catch (error) {
    res.status(400).json({ status: "error", message: error.message });
  }
});

// PUT /:uid - Actualiza los datos del usuario
router.put("/:uid", async (req, res) => {
  try {
    const updatedUser = await userManager.updateUser(req.params.uid, req.body);
    res.status(200).json({ status: "success", payload: updatedUser });
  } catch (error) {
    res.status(400).json({ status: "error", message: error.message });
  }
});

// DELETE /:uid - Elimina el usuario
router.delete("/:uid", async (req, res) => {
  try {
    const deletedUser = await userManager.deleteUser(req.params.uid);
    res.status(200).json({ status: "success", payload: deletedUser });
  } catch (error) {
    res.status(404).json({ status: "error", message: error.message });
  }
});

export default router;
