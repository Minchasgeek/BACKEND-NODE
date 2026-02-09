const User = require("../models/User.model");
const cloudinary = require("../config/cloudinary");

// GET all (solo admin por ejemplo)
const getAllUsers = async (req, res) => {
  const users = await User.find().select("-password").populate("posts");
  res.json(users);
};

const getMe = async (req, res) => {
  const me = await User.findById(req.user._id).select("-password").populate("posts");
  res.json(me);
};

// Admin cambia rol de un usuario
const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;            // user target
    const { role } = req.body;            // "admin" o "user"

    if (!["admin", "user"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // OJO: un admin sí puede cambiar roles, pero no hace falta permitir auto-escalado.
    // El enunciado prohíbe que un usuario normal lo haga; admin sí, pero podemos bloquear auto-cambio por seguridad:
    if (String(req.user._id) === String(id)) {
      return res.status(403).json({ message: "You cannot change your own role" });
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select("-password");

    if (!updated) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Role updated", user: updated });
  } catch (err) {
    res.status(500).json({ message: "Role update error", error: err.message });
  }
};

// Añadir posts relacionados al array SIN duplicados y SIN pisar anteriores
// Clave: $addToSet con $each
const addPostsToUser = async (req, res) => {
  try {
    const { id } = req.params; // usuario target
    const { postIds } = req.body; // array de ObjectId strings

    // Permisos: un user normal solo puede tocar su propio array; admin puede tocar cualquiera
    const isOwner = String(req.user._id) === String(id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const updated = await User.findByIdAndUpdate(
      id,
      { $addToSet: { posts: { $each: postIds } } },
      { new: true }
    ).select("-password").populate("posts");

    if (!updated) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Posts added (no duplicates)", user: updated });
  } catch (err) {
    res.status(500).json({ message: "Add posts error", error: err.message });
  }
};

// Delete: user puede borrarse a sí mismo, admin puede borrar cualquiera
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const isOwner = String(req.user._id) === String(id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "You can only delete your own account (unless admin)" });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // borrar imagen en Cloudinary
    await cloudinary.uploader.destroy(user.image.public_id);

    await User.findByIdAndDelete(id);

    res.json({ message: "User deleted (image removed from Cloudinary)" });
  } catch (err) {
    res.status(500).json({ message: "Delete user error", error: err.message });
  }
};

module.exports = {
  getAllUsers,
  getMe,
  changeUserRole,
  addPostsToUser,
  deleteUser,
};
