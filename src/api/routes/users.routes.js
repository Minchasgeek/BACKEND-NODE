const router = require("express").Router();

const auth = require("../middlewares/auth.middleware");
const { isAdmin } = require("../middlewares/role.middleware");
const { upload } = require("../middlewares/upload.middleware");

const {
  getAllUsers,
  getMe,
  updateMe,
  changeUserRole,
  addPostsToUser,
  deleteUser,
} = require("../api/controllers/users.controller");

// Todas las rutas de users requieren auth
router.use(auth);

// Perfil
router.get("/me", getMe);
router.patch("/me", upload.single("image"), updateMe);

// Admin
router.get("/", isAdmin, getAllUsers);
router.patch("/:id/role", isAdmin, changeUserRole);

// Relación posts
router.patch("/:id/posts", addPostsToUser);

// Delete
router.delete("/:id", deleteUser);

module.exports = router;
