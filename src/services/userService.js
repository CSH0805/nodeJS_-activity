const pool = require('../config/database');
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { sendWelcomeMail} = require("../utils/mailer");

const userService = {
    getAllUsers: async () => {
        const [rows] = await pool.query('SELECT * FROM users');
        return rows;
    },
    createUser: async (name, email, password, nickname) => {
        const hashedPassword = await bcrypt.hash(password, 10);


        const sql = 'INSERT INTO users (name, email, password, nickname) VALUES (?, ?, ?, ?)';
        const [result] = await pool.query(sql, [name, email, hashedPassword, nickname, ]);

        await pool.query(
            "INSERT INTO points (user_id, amount, reason) VALUES (?, ?, ?)",
            [result.insertId, 50, "회원가입축하"]
        );

        try {
            await sendWelcomeMail(email, name);
        } catch (e) {
            console.error("매일 발송 실패: ", e)
        }

        return result.insertId;
    },
    getUsersByPage: async (page =1, limit = 10, nameKeyword = "") => {
        const offset = (page - 1) * limit;

        const sql = `
        SELECT id, name, email FROM users
        WHERE name LIKE ?
        LIMIT ? OFFSET ?
        `;
        // %는 와일드카드 (앞뒤로 뭐가 붙든 상관없음)
        const [rows] = await pool.query(sql, [
            `%${nameKeyword}%`,
            Number(limit),
            Number(offset),
        ]);
        return rows;
    },
    getUsersByEmail: async (email) => {
        const sql = "SELECT * FROM users WHERE email = ?";
        const [rows] = await pool.query(sql, [email]);
        return rows[0];
    },
    getMypoints: async (userId) => {
        const sumSql = "SELECT SUM(amount) AS total FROM points WHERE user_id = ?";
        const [sumResult] = await pool.query(sumSql, [userId]);
        const totalPoint = sumResult[0].total || 0;

        const historySql = "SELECT reason, amount, created_at FROM points WHERE user_id = ? ORDER BY created_at DESC";
        const [historyResult] = await pool.query(historySql, [userId]);
        return { totalPoint, history: historyResult};
    },
    updateProfile: async (userId, profileUrl) =>{
        const sql = "UPDATE users SET profile_url = ? WHERE id = ?";
        const [result] = await pool.query(sql, [profileUrl, userId]);
        return result;
    },
    getUserById: async (userId) => {
        const sql = `SELECT id, email, name, nickname, profile_url, created_at From users WHERE id = ?`;
        const [rows] = await pool.query(sql, [userId]);
        return rows[0];
    },
    socialLogin: async (email, name, picture) => {
        const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
            email,
        ]);
        let user = rows[0];

        if (!user) {
            const sql = 'INSERT INTO users (email, name, nickname, provider, profile_url) VALUES (?, ?, ?, ?, ?)';
                const [result] = await pool.query(sql, [email, name, name, 'google', picture]);
                user = { id: result.insertId, email, name, nickname: name};
        } else {
            await pool.query("UPDATE users SET profile_url = ? WHERE id = ?", [
                picture,
                user.id,
            ])
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET
        );
        return token;
    },
    updateNickname: async (userId, nickname) => {
        const sql = "UPDATE users SET nickname = ? WHERE id = ?";
        const [rows] = await pool.query(sql, [nickname, userId]);
        return rows[0];
    },
    verifyPassword: async(userId, currentPassword) => {
        const [rows] = await pool.query("SELECT password FROM users WHERE id = ?",
            [userId]
        );
        console.log(rows[0].password)
        console.log(currentPassword)
        const result = await bcrypt.compare(currentPassword, rows[0].password);
        return result;
    },
    upadatePassword: async(userId, newPassword) =>{
        try {
            const password = await bcrypt.hash(newPassword, 10)
            const sql = "UPDATE users SET password = ? WHERE id = ?";
            const [result] = await pool.query(sql, [password, userId]);
            return true;
        } catch(err) {
            return false;
        }
    }
};

module.exports = userService;