import { describe, expect, it } from 'vitest';
import {
  contactSchema,
  createOrderSchema,
  loginSchema,
  productSchema,
  registerSchema,
  slugify,
} from '../../api/_lib/validation.js';

describe('Zod Input Validation', () => {
  it('validates customer registration and rejects mismatched passwords', () => {
    const valid = registerSchema.safeParse({
      name: 'Alice Green',
      email: 'ALICE@Example.com',
      phone: '07700900123',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(valid.success).toBe(true);
    expect(valid.data.email).toBe('alice@example.com');

    const mismatch = registerSchema.safeParse({
      name: 'Alice Green',
      email: 'alice@example.com',
      phone: '07700900123',
      password: 'Password123',
      confirmPassword: 'DifferentPassword',
    });
    expect(mismatch.success).toBe(false);
  });

  it('validates login credentials', () => {
    expect(loginSchema.safeParse({ email: 'bad-email', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'user@test.com', password: 'secret' }).success).toBe(true);
  });

  it('validates product creation payload', () => {
    const res = productSchema.safeParse({
      name: 'Organic Carrots',
      description: 'Freshly harvested sweet organic carrots from local farms.',
      category: 'fresh-vegetables',
      price: 1.99,
      stock: 20,
      images: ['/images/products/carrots.png'],
    });
    expect(res.success).toBe(true);

    const bad = productSchema.safeParse({
      name: 'X',
      description: 'short',
      category: '',
      price: -5,
      stock: -1,
      images: [],
    });
    expect(bad.success).toBe(false);
  });

  it('validates order creation and rejects empty items', () => {
    const emptyOrder = createOrderSchema.safeParse({
      items: [],
      deliveryAddress: {
        fullName: 'Alice',
        phone: '07700900123',
        street: '10 High St',
        city: 'London',
        postcode: 'UB6 9DA',
      },
    });
    expect(emptyOrder.success).toBe(false);
  });

  it('validates contact form messages and slugifies strings', () => {
    expect(
      contactSchema.safeParse({
        name: 'Bob',
        email: 'bob@example.com',
        subject: 'Delivery question',
        message: 'Do you deliver to Ealing Broadway on Sundays?',
      }).success
    ).toBe(true);
    expect(slugify('Fresh Organic Apples!')).toBe('fresh-organic-apples');
  });
});
