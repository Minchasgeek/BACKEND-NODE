require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./api/routes/auth.routes");
const usersRoutes = require("./api/routes/users.routes");
const postsRoutes = require("./api/routes/posts.routes");
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/posts", postsRoutes);

app.get("/", (req, res) => res.send(" Proyecto Node Backend OK"));

module.exports = app;
