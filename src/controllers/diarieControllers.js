const diaryService = require('../services/diarieService');

const writeDiary =async (req, res, next) => {
    try {
        const userId = req.user.id;
        const {content} = req.body;

        if(!content) {
            throw new Error("열기 내용이 없습니다.");
        }

        const savedDiary = await diaryService.createDiary(userId, content);

        res.status(201).json({
            data: savedDiary
        });
    } catch (err) {
        next(err);
    }
}

module.exports = {writeDiary};