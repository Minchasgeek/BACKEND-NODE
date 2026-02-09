require("dotenv").config();
const mongoose = require("mongoose");
const Post = require("../models/Post.model");
const seedData = require("../utils/seed");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Post.deleteMany(); // opcional (limpia)
    await Post.insertMany(seedData);
    console.log("Seed done");
  } catch (err) {
    console.error("Seed error:", err.message);
  } finally {
    await mongoose.disconnect();
  }
})();
