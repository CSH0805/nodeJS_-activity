const aiClient = require('../config/ai');

const aiService = {
    generateResponse: async (userMessage) => {
        const completion = await aiClient.chat.completions.create({
            model: "local-model",
            messages: [
                { role: "system", content: "한국어로 대답해. 10줄 이하로 대답해" },
                { role: "user", content: userMessage}
            ],
            temperature: 0.7,
        });
        return completion.choices[0].message.content;
    },
    generateQuote: async () => {
        const completion = await aiClient.chat.completions.create({
            model: "local-model",
            messages: [
                { role: "system", content: "너는 세게 최고의 동기부여 전문가야." },
                { role: "user", content: "학생들에게 힘이 되는 짧고 강렬한 한글 명언을 하나만 만들어줘. 설명 없이 멍언만 말해. "}
            ],
            temperature: 0.8,
        });
        return completion.choices[0].message.content;
    },
    analyzeDiary: async (diaryContent) => {
        const completion = await aiClient.chat.completions.create({
            model: "local-model",
            messages: [
                { role: "system", content: "다음 일기를 일고 JSON 형식으로만 답해. {'emotion': '슬픔', 'comment':'위로의 말'} 다른 말은 하지마." },
                { role: "user", content: diaryContent}
            ],
            temperature: 0.7,
        });

        let resultText = completion.choices[0].message.content;
        try{
            return JSON.parse(resultText)
        } catch(e){
            throw new Error("AI가 잘못 답변하였음")
        }
        //diarieService 뒤에 추가 필요할 꺼 같음 
    },
}

module.exports = aiService;