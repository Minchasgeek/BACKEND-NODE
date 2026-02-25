const router = require("express").Router();

const auth = require("../middlewares/auth.middleware");
const { isAdmin } = require("../middlewares/role.middleware");

const { getAll, getOne, create, update, remove } = require("../controllers/posts.controller");

router.get("/", getAll);
router.get("/:id", getOne);

router.post("/", auth, isAdmin, create);
router.put("/:id", auth, isAdmin, update);
router.delete("/:id", auth, isAdmin, remove);

module.exports = router;