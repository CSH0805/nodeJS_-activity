const express = require('express');

const app = express();
app.use(express.json());
const PORT = 3000;

app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleString('ko-KR', {
        timeZone: 'Asia/Seoul'
    })}] ${req.method} ${req.url}`);
    next();
});

app.get('/', (req, res) => {
    res.send("Hello World! 반갑습니다. ");
});

app.get('/profile', (req, res) => {
    res.json({
        name: "홍길동",
        skill: "Node.js"
    });
});


app.get('/profile/:id', (req, res) => {
    const userId = req.params.id;

    const users ={
        '1':{name: "홍길동", skill: "Node.js"},
        '2':{name: "최선호", skill: "Python"},
        '3':{name: "홍길녀", skill: "JAVA"},
    };

    const user = users[userId];
    if(user){
        res.json(user);
    } else{

    }
})

app.get('/search', (req, res) => {
    const keyword = req.query.keyword;
    const page = req.query.page || 1;

    res.json({
        keyword: keyword,
        page: page,
        message: `${keyword}에 대한 검색 결과 페이지입니다.`
    });
});

app.post('/test', (req, res) => {
    console.log(req.body);
});

app.get('/call/:name', (req, res) => {
    const name = req.params.name;
    console.log(name);
    res.send(`${name}야, 밥 먹자`);
});

app.post('/call', (req, res) =>{
    const name = req.body.name;
    console.log(name);

    res.send(`${name}야 밥 먹자`);
});

let menus = [
    {id: 1, name:"고구마치즈돈가스", kcal: 800},
    {id: 2, name:"비빔밥", kcal: 900},
    ]

app.post('/menus', (req, res) => {
    const {name, kcal} = req.body;

    if (!name || !kcal){
        return res.status(400).json({ error: "데이터가 부족해요"});
    }

    const newMenu = {
        id: menus.length + 1,
        name: name,
        kcal: kcal
    };

    menus.push(newMenu);
    res.status(201).json(newMenu);
})

app.put('/menus/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const {name, kcal} = req.body;

    const index = menus.findIndex(m => m.id === id);

    if (index === -1) {
        return res.status(404).json({ error: "그런 메뉴 없는데요?"});
    }

    menus[index] = {id, name, kcal};
    res.json(menus[index]);
})

app.delete('/menus/":id', (req,res) => {
    const id = parseInt(req.params.id);
    const index = menus.findIndex(m => m.id === id);

    if(index === -1){
        return res.status(404).json({ error: "삭제할 메뉴가 없습니다."});
    }

    menus.slice(index, 1);
    res.json({ message: "삭제 성공!"});
});



app.listen(PORT, () => {
    console.log(`Server is runnig on http://localhost:${PORT}`);
});

//req 클라이언트가 서버에서 보내주는 거
//res 서버에서 데이터를 보내줄 때