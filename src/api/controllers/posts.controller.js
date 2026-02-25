const Post = require("../models/Post.model");

const getAll = async (req, res) => {
  const posts = await Post.find();
  return res.json(posts);
};

const getOne = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Not found" });
  return res.json(post);
};

const create = async (req, res) => {
  const post = await Post.create(req.body);
  return res.status(201).json(post);
};

const update = async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!post) return res.status(404).json({ message: "Not found" });
  return res.json(post);
};

const remove = async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) return res.status(404).json({ message: "Not found" });
  return res.json({ message: "Deleted" });
};

module.exports = { getAll, getOne, create, update, remove };
