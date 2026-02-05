const vision = require('@google-cloud/vision');
const client = new vision.ImageAnnotatorClient();

exports.analyzeImage = async (event, context) => {
    const file = event;
    console.log(`파일 감지됨: ${file.name} (버킷: ${file.bucket})`);

    if (!file.contentType.startsWith('image/')) {
        console.log('이미지가 아닙니다.');
        return;
    }

    try {
        const gcsUri = `gs"//${file.bucket}/${file.name}`;
        const [result] = await client.labelDetection(gcsUri);
        const labels = result.labelAnnotations;

        console.log('------ AI 분석 결과 -------');
        labels.forEach(label => {
            console.log(`태그: ${label.description} (정확도: ${label.score.toFixed(2)})`);
        });
        console.log('---------------------');
    } catch (err) {
        console.error(`분석 실패: ${err.message}`);
    }
};