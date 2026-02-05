const request = require('supertest');
const { app, server} = require('../app');
const pool = require('../src/config/database');

afterAll(async () => {
    await pool.end();
    server.close();
});

describe('기본 서버 동작 테스트', () => {

    test('존재하지 않는 경로(/unknown)는 404를 반환해야 한다', async () => {
        const res = await request(app).get('/unknown');
        expect(res.statusCode).toEqual(404);
    });

    test('GET /posts 요청은 200 OK를 반환해야 한다', async () => {
        const res = await request(app).get('/posts');
        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBeTruthy();
    });

    test('POST /signup 요청은 201 OK를 반환해야 한다', async () => {
        const res = await request(app).post('/users/signup').send({
            name : "TEST1234",
            email : "TEST@TEST.COM",
            password: "1234",
            nickname: "TEST1234"
        });

        expect(res.statusCode).toBe(201);
    })
});