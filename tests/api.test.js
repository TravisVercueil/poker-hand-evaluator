const request = require('supertest');
const { app } = require('../server');

describe('API Endpoints', () => {
  describe('GET /api/health', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('POST /api/evaluate', () => {
    test('Evaluate a valid poker hand', async () => {
      const cards = ['10♥', 'J♥', 'Q♥', 'K♥', 'A♥'];
      const response = await request(app)
        .post('/api/evaluate')
        .send({ cards })
        .expect(200)
        .expect('Content-Type', /json/);

      expect(response.body).toHaveProperty('hand');
      expect(response.body.hand).toBe('Royal Flush');
    });

    test('Quads', async () => {
      const cards = ['10♥', '10♦', '10♠', '10♣', 'A♥'];
      const response = await request(app)
        .post('/api/evaluate')
        .send({ cards })
        .expect(200);

      expect(response.body.hand).toBe('Quads');
    });

    test('Full House', async () => {
      const cards = ['10♥', '10♦', '10♠', 'A♥', 'A♠'];
      const response = await request(app)
        .post('/api/evaluate')
        .send({ cards })
        .expect(200);

      expect(response.body.hand).toBe('Full House');
    });

    test('Error Invalid Number of Cards', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send({ cards: ['A♥', 'K♥'] })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('Error Missing Cards', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('Error Non Array Cards', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send({ cards: 'invalid' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });
});
