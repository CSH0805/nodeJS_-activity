const aiClient = require('../config/ai');
const pool = require('../config/database')
const aiService = require('./aiService');

const createDiary = async (userId, content) => {
    const analysis = await aiService.analyzeDiary(content);
    const sql = `INSERT INTO diaries (user_id, content, ai_comment, emotion_tag) VALUES (?, ?, ?, ?)`;
    const [result] = await pool.query(sql, [userId, content, analysis.comment, analysis.emotion]);

        return{
            id: result.insertId,
            content,
            analysis
        };
}

module.exports = {createDiary};