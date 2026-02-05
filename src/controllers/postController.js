const postService = require('../services/postService');

const postController = {
    getPosts: async (req, res, next) => {
        try{
            const posts = await postService.getPosts();
            res.json(posts);
        } catch (err) { next(err); }
    },
    createPost: async (req, res, next) => {
        try {
            const { title, content } = req.body;

            const userId = req.user.id;

            await postService.createPost(title, content, userId);
            res.status(201).json({ message: "작성 완료" });
        } catch (err) { next(err)}
    },
    getPostDetail: async (req, res, next) => {
        try {
            const { id } = req.params;
            const post = await postService.getPostById(id);

            if (!post) return res.status(404).json({message: "글이 없습니다."});

            res.json(post);
        } catch (err) {
            next(err);
        }
    },
};

module.exports = postController;