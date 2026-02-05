const authService = require('../services/authService');

const authController = {
    googleLogin: async (req, res, next) => {
        const { code } = req.query;
        try {
            const token = await authService.processGoogleLogin(code);

            res.json({ message: "구글 로그인 성공", token});
        } catch (err) {
            next(err);
        }
    }
}

module.exports = authController;