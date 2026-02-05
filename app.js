require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const swaggerUI = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const logger = require('./src/utils/logger');

// const startCronJobs = require('./src/jobs/cronJob');
// startCronJobs();
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const cors = require('cors');
app.use(cors())
app.use(express.json());
const PORT = 3000;

const swaggerDocument = YAML.load(path.join(__dirname, './swagger.yaml'));

const userRouter = require("./src/routes/userRoute");
const postRouter = require("./src/routes/postRoute");
const { Socket } = require('dgram');
const authRouter = require("./src/routes/authRoute");
const aiRouter = require("./src/routes/aiRoute");
const diaryRouter = require('./src/routes/diarieRoute');
const startCronJobs = require('./src/jobs/cronJob');
const albumRouter = require('./src/routes/albumRoute')



app.use((err ,req, res, next) => {
    logger.error(err.stack);
    res.status(500).json({ error: '서버 에러가 발생했습니다.'})
});



app.use("/ai", aiRouter);
app.use("/auth", authRouter);
app.use("/users", userRouter);
app.use("/posts", postRouter);
app.use("/api/diaries", diaryRouter);
app.use('/api/album', albumRouter)


app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerDocument));

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: "서버에서 뭔가 고장났습니다.",
        error: err.message
    });
});

app.use(express.static('public'));  
app.use('/uploads', express.static('uploads'))

const pool = require("./src/config/database");
const jwt = require("jsonwebtoken");

io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if(!token) {
        return next(new Error("토큰이 없습니다. 로그인 해주세요."))
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return next(new Error("인증 실패 (유효하지 않음 토큰)"));
        }

        socket.user = decoded;

        next();
    });
});

io.on("connection", async (socket) => {
    try {
        const [userRows] = await pool.query(
            "SELECT nickname FROM users WHERE id = ?",
            [socket.user.id]
        );
        if (userRows[0]) {
            socket.user.nickname = userRows[0].nickname;

            socket.emit("my_nickname", userRows[0].nickname);
        }
    } catch (err) {
        console.error("닉네임 조회 에러: ", err);
    }

    (async () => {
        try {
            const [rows] = await pool.query(
                "SELECT * FROM chats ORDER BY created_at ASC LIMIT 50"
            );
            socket.emit("load_history", rows);
        } catch (err) {
            console.error("히스토리 로드 에러: ", err);
        }
    })();

    socket.on("chat_msg", async (msg) => {
        const nickname = socket.user.nickname;

        try{
            const sql = "INSERT INTO chats (nickname, message) VALUES (?, ?)";
            await pool.query(sql, [nickname, msg]);

            io.emit("chat_msg", {nickname, msg});
        } catch (err) {
            console.error("DB 에러: ", err)
        }
    });

    socket.on("typing", () => {
        socket.broadcast.emit("typing", socket.user.nickname);
    });

    socket.on("stop_typing", () => {
        socket.broadcast.emit("stop_typing");
    })
});



server.listen(PORT, () => {
    logger.info(`서버가 ${PORT}번 포트에서 실행 중입니다.`)
    console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
}); //step4 정상 작동

// if(require.main === module) {
//     const PORT = process.env.PORT || 3000;
//     server.listen(PORT, () => {
//         logger.info(`Server is runnig on http://localhost:${PORT}`);
//     });
// }

module.exports = { app, server };

//req 클라이언트가 서버에서 보내주는 거
//res 서버에서 데이터를 보내줄 때