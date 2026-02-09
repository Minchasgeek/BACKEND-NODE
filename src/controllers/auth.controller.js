const bcrypt = require("bcrypt");
const User = require("../models/User.model");
const { signToken } = require("../utils/token");
const { uploadToCloudinary } = require("../middlewares/upload.middleware");

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) return res.status(409).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const uploaded = await uploadToCloudinary(req.file.buffer, "daw-users");

    // CLAVE: role NO se acepta del body. Siempre "user".
    const user = await User.create({
      username,
      email,
      password: hashed,
      role: "user",
      image: { url: uploaded.secure_url, public_id: uploaded.public_id },
      posts: [],
    });

    const token = signToken({ id: user._id, role: user.role });

    res.status(201).json({
      message: "User registered",
      token,
      user: { id: user._id, username: user.username, email: user.email, role: user.role, image: user.image.url },
    });
  } catch (err) {
    res.status(500).json({ message: "Register error", error: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken({ id: user._id, role: user.role });

    res.json({
      message: "Logged in",
      token,
      user: { id: user._id, username: user.username, email: user.email, role: user.role, image: user.image.url },
    });
  } catch (err) {
    res.status(500).json({ message: "Login error", error: err.message });
  }
};

module.exports = { register, login };
