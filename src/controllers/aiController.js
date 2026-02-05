const aiService = require("../services/aiService");

const aiController = {
    chat: async (req, res, next) => {
        try {
            const { message } = req.body;

            if(!message){
                throw new Error("메세지 내용이 없습니다.");
            }

            const replyText = await aiService.generateResponse(message);

            res.json({reply: replyText});
        } catch (err){
            next(err)
        }
    }
};

module.exports = aiController;