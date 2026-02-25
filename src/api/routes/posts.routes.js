const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");
const { isAdmin } = require("../middlewares/role.middleware");
const { getAll, getOne, create, update, remove } = require("../api/controllers/posts.controller");

// Si quieres que posts sea público: no pongas auth en GET
router.get("/", getAll);
router.get("/:id", getOne);

// Crear/editar/borrar normalmente lo restringimos (ej: admin)
router.post("/", auth, isAdmin, create);
router.put("/:id", auth, isAdmin, update);
router.delete("/:id", auth, isAdmin, remove);

module.exports = router;
