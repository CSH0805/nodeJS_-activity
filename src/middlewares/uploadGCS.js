const { Storage } = require('@google-cloud/storage');
const multer = require('multer');
const path = require('path');

const storage = new Storage({
    keyFilename: 'gcp-key.json',
    projectId: 'my-app-banghac-nodejs-project',
});

const bucketName = 'choisunho-1wel-node-study';
const bucket = storage.bucket(bucketName);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024},
});

const uploadToGCS = (req, res, next) => {
    if (!req.file) return next();

    const ext = path.extname(req.file.originalname);
    const filename = Date.now() + '-' + Math.round(Math.random() * 1e9) + ext;
    const file = bucket.file(filename);

    const stream = file.createWriteStream({
        metadata: { contentType: req.file.mimtype },
    });

    stream.on('error', (err) => {
        req.fileValidationError = err.message;
        next(err);
    });

    stream.on('finish', () => {
        req.file.cloudStoragePublicUrl = `https://storage.googleapis.com/${bucketName}/${filename}`;
        next();
    });

    stream.end(req.file.buffer);
};

module.exports = { upload, uploadToGCS };