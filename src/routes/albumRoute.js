const express = require('express');
const router = express.Router();
const { upload, uploadToGCS} = require('../middlewares/uploadGCS');

router.post('/upload', upload.single('photo'), uploadToGCS, (req, res) => {
    res.json({
        message: "구글 클라우드에 업로드 성공!",
        url: req.file.cloudStoragePublicUrl
    });
}); 

module.exports = router;