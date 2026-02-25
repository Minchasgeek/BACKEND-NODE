const bcrypt = require("bcrypt");
const User = require("../api/models/User.model");
const cloudinary = require("../config/cloudinary");
const { signToken } = require("../utils/token");
const { uploadToCloudinary } = require("../middlewares/upload.middleware");

const register = async (req, res) => {
  let uploaded = null;

  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Missing fields: username, email, password" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    // ✅ Validar duplicados antes de subir imagen (evita basura en Cloudinary)
    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) return res.status(409).json({ message: "User already exists" });

    // ✅ Subir imagen
    uploaded = await uploadToCloudinary(req.file.buffer, "daw-users");

    // ✅ Crear usuario (password se hashea en el modelo)
    const user = await User.create({
      username,
      email,
      password, // NO hasheamos aquí
      role: "user", // ✅ siempre user
      image: { url: uploaded.secure_url, public_id: uploaded.public_id },
      posts: [],
    });

    const token = signToken({ id: user._id, role: user.role });

    return res.status(201).json({
      message: "User registered",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        image: user.image.url,
      },
    });
  } catch (err) {
    // ✅ Rollback: si subimos imagen pero falla DB, borramos la imagen "huérfana"
    if (uploaded?.public_id) {
      try {
        await cloudinary.uploader.destroy(uploaded.public_id);
      } catch (_) {}
    }
    return res.status(500).json({ message: "Register error", error: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Missing fields: email, password" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken({ id: user._id, role: user.role });

    return res.json({
      message: "Logged in",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        image: user.image.url,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Login error", error: err.message });
  }
};

module.exports = { register, login };