const Post = require("../api/models/Post.model");

const getAll = async (req, res) => {
  const posts = await Post.find();
  res.json(posts);
};

const getOne = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Not found" });
  res.json(post);
};

const create = async (req, res) => {
  const post = await Post.create(req.body);
  res.status(201).json(post);
};

const update = async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!post) return res.status(404).json({ message: "Not found" });
  res.json(post);
};

const remove = async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) return res.status(404).json({ message: "Not found" });
  res.json({ message: "Deleted" });
};

module.exports = { getAll, getOne, create, update, remove };
