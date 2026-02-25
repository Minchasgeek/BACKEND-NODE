const User = require("../api/models/User.model");
const Post = require("../api/models/Post.model");
const cloudinary = require("../config/cloudinary");
const { uploadToCloudinary } = require("../middlewares/upload.middleware");

// Admin: ver todos
const getAllUsers = async (req, res) => {
  const users = await User.find().select("-password").populate("posts");
  return res.json(users);
};

// Usuario: ver su perfil
const getMe = async (req, res) => {
  const me = await User.findById(req.user._id).select("-password").populate("posts");
  return res.json(me);
};

// ✅ NUEVO: Usuario actualiza sus datos (username/email/password/image)
const updateMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { username, email, password } = req.body;

    if (username) user.username = username;
    if (email) user.email = email;
    if (password) user.password = password; // se hashea en pre-save

    // Si llega nueva imagen: sube nueva, borra antigua, guarda nueva
    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file.buffer, "daw-users");

      if (user.image?.public_id) {
        await cloudinary.uploader.destroy(user.image.public_id);
      }

      user.image = { url: uploaded.secure_url, public_id: uploaded.public_id };
    }

    await user.save();

    const updated = await User.findById(user._id).select("-password").populate("posts");
    return res.json({ message: "Profile updated", user: updated });
  } catch (err) {
    // Si falla tras subir imagen nueva, idealmente habría rollback; aquí es raro porque borramos la antigua después de subir.
    return res.status(500).json({ message: "Update error", error: err.message });
  }
};

// Admin: cambiar rol a otro usuario
const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!["admin", "user"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // Bloqueo extra: no cambiar tu propio rol
    if (String(req.user._id) === String(id)) {
      return res.status(403).json({ message: "You cannot change your own role" });
    }

    const updated = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-password");
    if (!updated) return res.status(404).json({ message: "User not found" });

    return res.json({ message: "Role updated", user: updated });
  } catch (err) {
    return res.status(500).json({ message: "Role update error", error: err.message });
  }
};

// ✅ Añadir posts sin duplicados + VALIDAR que existen
const addPostsToUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { postIds } = req.body;

    if (!Array.isArray(postIds) || postIds.length === 0) {
      return res.status(400).json({ message: "postIds must be a non-empty array" });
    }

    // Permisos: owner o admin
    const isOwner = String(req.user._id) === String(id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not allowed" });
    }

    // ✅ Validar existencia de posts
    const found = await Post.find({ _id: { $in: postIds } }).select("_id");
    const foundIds = found.map((p) => String(p._id));

    const missing = postIds.filter((pid) => !foundIds.includes(String(pid)));
    if (missing.length > 0) {
      return res.status(400).json({
        message: "Some posts do not exist",
        missing,
      });
    }

    // ✅ No duplicados y no pisa (addToSet + each)
    const updated = await User.findByIdAndUpdate(
      id,
      { $addToSet: { posts: { $each: postIds } } },
      { new: true }
    )
      .select("-password")
      .populate("posts");

    if (!updated) return res.status(404).json({ message: "User not found" });

    return res.json({ message: "Posts added (no duplicates)", user: updated });
  } catch (err) {
    return res.status(500).json({ message: "Add posts error", error: err.message });
  }
};

// ✅ Borrar usuario (owner o admin) + borrar imagen Cloudinary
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

    if (user.image?.public_id) {
      await cloudinary.uploader.destroy(user.image.public_id);
    }

    await User.findByIdAndDelete(id);

    return res.json({ message: "User deleted (image removed from Cloudinary)" });
  } catch (err) {
    return res.status(500).json({ message: "Delete user error", error: err.message });
  }
};

module.exports = {
  getAllUsers,
  getMe,
  updateMe,
  changeUserRole,
  addPostsToUser,
  deleteUser,
};