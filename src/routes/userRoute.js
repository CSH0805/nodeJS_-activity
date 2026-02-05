const express = require('express');
const router = express.Router();
const { signupSchema } = require("../middlewares/validation");

const controller = require('../controllers/userController');
const auth = require('../middlewares/auth');
const upload = require("../middlewares/upload");
const verifyToken = require('../middlewares/auth');

router.post(
    "/profile",
    verifyToken,
    upload.single("profile"),
    controller.updateProfile
);


const validateSignup = (req, res, next) => {
    const { error } = signupSchema.validate(req.body);
    if (error) {
        return res.status(400).json({ message: error.details[0].message});
    }
    next();
};
router.post("/signup", validateSignup, controller.signup);

router.get('/', controller.getUsers);
router.post('/signup', controller.signup);
router.post('/login', controller.login);
router.get('/amount', auth, controller.getMyPoints);
router.get('/me', verifyToken, controller.getMyProfile)
router.put('/nickname', verifyToken, controller.changeNickname);
router.put('/changepassword', verifyToken, controller.changePassword);


module.exports = router;