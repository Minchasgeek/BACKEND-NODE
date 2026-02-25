const router = require("express").Router();
const { register, login } = require("../api/controllers/auth.controller");
const { upload } = require("../middlewares/upload.middleware");

router.post("/register", upload.single("image"), register);
router.post("/login", login);

module.exports = router;
