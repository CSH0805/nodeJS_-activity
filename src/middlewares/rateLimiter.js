const rateLimit = require('express-rate-limit');

const aiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,
    max: 3,
    message: { error: "AI가 너무 바쁩니다. 잠시 후 다시 시도해주세요."}
});

module.exports = aiLimiter;