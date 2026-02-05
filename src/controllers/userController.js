const userService = require('../services/userService');
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userController = {
    getUsers: async (req, res, next) => {
        try {
            const {page, name} = req.query;

            const users = await userService.getUsersByPage(page, 10, name || "");
            res.json(users);
        } catch (err) {
            next(err);
        }
    },
    signup: async (req, res, next) =>{
        try {
            if(!req.body.name) throw new Error("이름이 없습니다!");
            const {name, email, password, nickname } = req.body;

            if (!name || !nickname) throw new Error("이름과 닉네임은 필수입니다.");
            
            await userService.createUser(name, email, password, nickname);
            res.status(201).json({ message: "가입 완료 (50포인트 지급됨)" })

            res.status(201).json({ massage: "기입 완료", userId: newUserId});
        } catch (err){
            next(err);
        }
    },
    login: async (req, res, next) => {
        try {
            const {email, password} = req.body;

            const user = await userService.getUsersByEmail(email);
            if (!user) return res.status(401).json({message: "없는 이메일"});

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(401).json({message: "비번 틀림"});

            const token = jwt.sign(
                {id: user.id, email: user.email},
                process.env.JWT_SECRET,
                {expiresIn: "1h"}
            );
            res.json({message: "로그인 성공", token});
        } catch (err) {
            next(err);
        }
    },
    getMyPoints: async (req, res, next) => {
        try{
            const userId = req.user.id;

            const data = await userService.getMypoints(userId);
            res.json(data);
        } catch (err) {
            next(err)
        }
    },
    updateProfile: async (req, res, next) => {
        try {
            const userId = req.user.id;
            const imageUrl = `/uploads/${req.file.filename}`;

            await userService.updateProfile(userId, imageUrl);
            res.json({ message: "프로필 변경 완료", url: imageUrl });
        } catch (err) {
            next(err)
        }
    },
    getMyProfile: async (req, res, next) => {
        try{
            const userId = req.user.id;
            const user = await userService.getUserById(userId);

            if (!user)
                return res.status(404).json({ message: "유저를 찾을 수 없습니다."});

            res.json(user);
        } catch (err) {
            next(err);
        }
    },
    changeNickname: async (req, res, next) => {
        try {
            const userId = req.user.id;
            const nickname = req.body.nickname;
            
            await userService.updateNickname(userId, nickname);
            res.json({message: "닉네임 병경 성공"});
        } catch (err) {
            next(err)
        }
    },
    changePassword: async (req, res, next) => {
        try {
            const {currentPassword, newPassword } = req.body;
            const userId = req.user.id;

            const verifyResult = await userService.verifyPassword(userId, currentPassword);
            if(!verifyResult){
                return res.status(404).json({message:"현재 비밀번호가 일치하지 않습니다."})
            }
            if(currentPassword === newPassword){
                return res.status(404).json({message: "현재 비밀번호와 새 비밀번호가 같습니다."})
            }
            const updateResult = userService.upadatePassword(userId, newPassword);
            if(!updateResult) {
                return res.status(404).json({message: "비밀번호 업데이터 중 문제가 생겼습니다."});
            }
            res.json({ message: "비밀번호 변경 완료"});
        } catch (err) {
            next(err)
        }
    },
};

module.exports = userController;