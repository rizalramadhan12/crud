const { Post } = require('../models');

// GET ALL POSTS
exports.getAllPosts = async (req, res) => {
    try {
        const posts = await Post.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET SINGLE POST
exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.id);
        
        if (!post) {
            return res.status(404).json({ message: 'Post tidak ditemukan' });
        }

        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE POST
exports.createPost = async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: 'Title dan content wajib diisi' });
        }

        const post = await Post.create({
            title,
            content
        });

        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// UPDATE POST
exports.updatePost = async (req, res) => {
    try {
        const { title, content } = req.body;
        const post = await Post.findByPk(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post tidak ditemukan' });
        }

        await post.update({
            title: title || post.title,
            content: content || post.content
        });

        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE POST
exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.id);

        if (!post) {
            return res.status(404).json({ message: 'Post tidak ditemukan' });
        }

        await post.destroy();
        res.status(200).json({ message: 'Post berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};