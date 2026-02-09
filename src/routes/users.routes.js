const router = require("express").Router();

const auth = require("../middlewares/auth.middleware");
const { isAdmin } = require("../middlewares/role.middleware");

const {
  getAllUsers,
  getMe,
  changeUserRole,
  addPostsToUser,
  deleteUser,
} = require("../controllers/users.controller");

router.use(auth);

router.get("/me", getMe);
router.get("/", isAdmin, getAllUsers);

router.patch("/:id/role", isAdmin, changeUserRole);
router.patch("/:id/posts", addPostsToUser);

router.delete("/:id", deleteUser);

module.exports = router;

