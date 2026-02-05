const OpenAI = require('openai');

const aiClient = new OpenAI({
    apiKey: 'not-needed',
    baseURL: 'http://10.26.139.165:1234/v1',
});

module.exports = aiClient;