const express = require('express');

const app = express();
const cors = require('cors');
app.use(cors())
app.use(express.json());
const PORT = 3000;

app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleString('ko-KR', {
        timeZone: 'Asia/Seoul'
    })}] ${req.method} ${req.url}`);
    next();
});


app.use((req, res, next) => {
    console.log("첫 번째 미들웨어 통과");
    next(); // 이게 없으면 무한 로딩
});

app.use((req, res, next) => {
    console.log("두 번째 미들웨어 통과");
    next(); // 이게 없으면 무한 로딩
});

let students = [
    {id: 1, name:"최선호", grade:3},
    {id: 2, name:"홍길동", grade:2},
    {id: 3, name:"홍길녀", grade:1},
]

app.get('/students', (req, res) => {

    const user = students;
    if(user){
        res.json(user);
    }
}) //step1 정상작동

app.post('/students', (req, res) => {
    const {name, grade} = req.body;

    if(!name || !grade){
        return res.status(400).json({ error: "데이터가 부족해요"});
    }

    const newStudent = {
        id: students.length + 1,
        name: name,
        grade: grade
    }

    students.push(newStudent);
    res.status(201).json(newStudent);
})
// step2 정상 작동

app.get('/students/search', (req, res) => {
    const keyword = req.query.keyword;
    const grade = parseInt(req.query.grade);
    const index = students.filter(s => s.grade === grade);

    res.json({
        index
    })
})

app.delete('/students/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = students.findIndex(s => s.id === id);

    if(index === -1){
        return res.status(404).json({ error: "삭제할 메뉴가 없습니다."});
    }

    students.splice(index, 1);
    res.json({message: "삭제 성공!"});
});

app.listen(PORT, () => {
    console.log(`Server is runnig on http://localhost:${PORT}`);
}); //step4 정상 작동

//req 클라이언트가 서버에서 보내주는 거
//res 서버에서 데이터를 보내줄 때