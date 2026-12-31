// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import authHandler from '../../api/auth/[action].js';
import productsHandler from '../../api/products/index.js';
import ordersHandler from '../../api/orders/index.js';
import contactHandler from '../../api/contact/index.js';
import { ensureSeeded } from '../../api/_lib/seedData.js';
import { Product } from '../../api/_lib/models/Product.js';

let mongod;

function createMockReqRes({ method = 'GET', query = {}, body = undefined, headers = {} } = {}) {
  const req = {
    method,
    query,
    body,
    headers: { ...headers },
    socket: { remoteAddress: '127.0.0.1' },
  };
  const resHeaders = {};
  const res = {
    statusCode: 200,
    data: null,
    setHeader(k, v) {
      resHeaders[k.toLowerCase()] = v;
    },
    getHeader(k) {
      return resHeaders[k.toLowerCase()];
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.data = payload;
      return this;
    },
  };
  return { req, res, resHeaders };
}

function extractCookie(setCookieHeader) {
  if (!setCookieHeader) return '';
  return String(setCookieHeader).split(';')[0];
}

describe('DailyBasket Serverless API Integration Tests', () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    process.env.JWT_SECRET = 'test-integration-jwt-secret-key-12345';
    process.env.NODE_ENV = 'test';
    await mongoose.connect(process.env.MONGODB_URI);
    await ensureSeeded();
  }, 60_000);

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it('registers a new customer, prevents duplicate email, and logs in', async () => {
    const reg = createMockReqRes({
      method: 'POST',
      query: { action: 'register' },
      body: {
        name: 'Test Shopper',
        email: 'shopper@dailybasket.test',
        phone: '07700900111',
        password: 'StrongPassword123',
        confirmPassword: 'StrongPassword123',
      },
    });
    await authHandler(reg.req, reg.res);
    expect(reg.res.statusCode).toBe(201);
    expect(reg.res.data.user.role).toBe('customer');
    expect(reg.resHeaders['set-cookie']).toContain('db_auth_token=');

    const dup = createMockReqRes({
      method: 'POST',
      query: { action: 'register' },
      body: {
        name: 'Test Shopper',
        email: 'shopper@dailybasket.test',
        phone: '07700900111',
        password: 'StrongPassword123',
      },
    });
    await authHandler(dup.req, dup.res);
    expect(dup.res.statusCode).toBe(409);

    const login = createMockReqRes({
      method: 'POST',
      query: { action: 'login' },
      body: { email: 'shopper@dailybasket.test', password: 'StrongPassword123' },
    });
    await authHandler(login.req, login.res);
    expect(login.res.statusCode).toBe(200);
    expect(login.res.data.user.email).toBe('shopper@dailybasket.test');
  });

  it('lists products and blocks non-admin from creating products', async () => {
    const list = createMockReqRes({ method: 'GET', query: { search: 'Apples' } });
    await productsHandler(list.req, list.res);
    expect(list.res.statusCode).toBe(200);
    expect(list.res.data.products.length).toBeGreaterThan(0);

    // Login as customer
    const login = createMockReqRes({
      method: 'POST',
      query: { action: 'login' },
      body: { email: 'shopper@dailybasket.test', password: 'StrongPassword123' },
    });
    await authHandler(login.req, login.res);
    const customerCookie = extractCookie(login.resHeaders['set-cookie']);

    const forbidden = createMockReqRes({
      method: 'POST',
      headers: { cookie: customerCookie },
      body: {
        name: 'Unauthorized Item',
        description: 'Should not be created by customer.',
        category: 'fresh-fruits',
        price: 2.5,
        stock: 10,
        images: ['/images/products/fresh-organic-apples.png'],
      },
    });
    await productsHandler(forbidden.req, forbidden.res);
    expect(forbidden.res.statusCode).toBe(403);
  });

  it('allows admin to create a product', async () => {
    const adminLogin = createMockReqRes({
      method: 'POST',
      query: { action: 'login' },
      body: { email: 'admin@dailybasket.local', password: 'Admin@DailyBasket123' },
    });
    await authHandler(adminLogin.req, adminLogin.res);
    expect(adminLogin.res.statusCode).toBe(200);
    const adminCookie = extractCookie(adminLogin.resHeaders['set-cookie']);

    const create = createMockReqRes({
      method: 'POST',
      headers: { cookie: adminCookie },
      body: {
        name: 'Organic Blueberries',
        description: 'Sweet antioxidant-rich organic blueberries in a recyclable punnet.',
        category: 'fresh-fruits',
        price: 3.5,
        stock: 20,
        images: ['/images/products/sweet-strawberries-punnet.png'],
      },
    });
    await productsHandler(create.req, create.res);
    expect(create.res.statusCode).toBe(201);
    expect(create.res.data.product.slug).toBe('organic-blueberries');
  });

  it('creates order with server-side totals, updates stock, and rejects excess stock', async () => {
    const login = createMockReqRes({
      method: 'POST',
      query: { action: 'login' },
      body: { email: 'shopper@dailybasket.test', password: 'StrongPassword123' },
    });
    await authHandler(login.req, login.res);
    const customerCookie = extractCookie(login.resHeaders['set-cookie']);

    const apples = await Product.findOne({ slug: 'fresh-organic-apples' });
    const initialStock = apples.stock;

    const orderReq = createMockReqRes({
      method: 'POST',
      headers: { cookie: customerCookie },
      body: {
        items: [{ productId: String(apples._id), quantity: 2 }],
        deliveryAddress: {
          fullName: 'Test Shopper',
          phone: '07700900111',
          street: '10 Oak Avenue',
          city: 'Greenford',
          postcode: 'UB6 9DA',
        },
        paymentMethod: 'COD',
      },
    });
    await ordersHandler(orderReq.req, orderReq.res);
    expect(orderReq.res.statusCode).toBe(201);
    expect(orderReq.res.data.order.subtotal).toBe(298); // 2 * 149 discountPrice
    expect(orderReq.res.data.order.deliveryCharge).toBe(40);
    expect(orderReq.res.data.order.totalAmount).toBe(338);

    const updatedApples = await Product.findById(apples._id);
    expect(updatedApples.stock).toBe(initialStock - 2);

    // Reject ordering more than remaining stock
    const excessReq = createMockReqRes({
      method: 'POST',
      headers: { cookie: customerCookie },
      body: {
        items: [{ productId: String(apples._id), quantity: 999 }],
        deliveryAddress: {
          fullName: 'Test Shopper',
          phone: '07700900111',
          street: '10 Oak Avenue',
          city: 'Greenford',
          postcode: 'UB6 9DA',
        },
        paymentMethod: 'COD',
      },
    });
    await ordersHandler(excessReq.req, excessReq.res);
    expect(excessReq.res.statusCode).toBe(400);
  });

  it('stores contact form submissions', async () => {
    const req = createMockReqRes({
      method: 'POST',
      body: {
        name: 'Jane Doe',
        email: 'jane@example.com',
        subject: 'Opening hours',
        message: 'Is your Greenford branch open on bank holidays?',
      },
    });
    await contactHandler(req.req, req.res);
    expect(req.res.statusCode).toBe(201);
    expect(req.res.data.id).toBeTruthy();
  });
});
