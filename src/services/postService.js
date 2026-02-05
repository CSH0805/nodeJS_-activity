const pool = require('../config/database');

const postService = {
    getPosts: async () => {
        const sql = `
            SELECT posts.id, posts.title, users.name AS author
            FROM posts
            JOIN users ON posts.user_id = users.id
        `;
        const [rows] = await pool.query(sql);
        return rows;
    },
    createPost: async (title, content, userId) => {
        const connection = await pool.getConnection();
        try{
            await connection.beginTransaction();

            const postSql =
                "insert into posts (title, content, user_id) values (?, ?, ?)";
            const [postResult] = await connection.query(postSql, [
                title, 
                content,
                userId,
            ])

            const pointSql =
                "insert into points (user_id, amount, reason) values (?, ?, ?)";
            await connection.query(pointSql, [userId, 10, "글작성보상"]);

            await connection.commit();
            return postResult.insertId;
        } catch (err){
            await connection.rollback();
            throw err;
        } finally{
            connection.release();
        }
    },
    getPostById: async (postId) => {
        await pool.query('UPDATE posts SET views = views + 1 WHERE id = ?', [postId]);

        const sql = `
            SELECT p.*
            FROM posts p
            JOIN users u ON p.user_id = u.id
            WHERE p.id =?
        `;
        const [rows] = await pool.query(sql, [postId]);
        return rows[0];
    },
};

module.exports = postService;