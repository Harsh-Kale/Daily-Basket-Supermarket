import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
    phone: z
      .string()
      .trim()
      .min(7, 'Please enter a valid phone number')
      .max(20),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100),
    confirmPassword: z.string().optional(),
  })
  .refine((data) => !data.confirmPassword || data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1, 'Address label is required').max(40).default('Home'),
  street: z.string().trim().min(4, 'Street address is required').max(160),
  city: z.string().trim().min(2, 'City is required').max(80),
  postcode: z.string().trim().min(3, 'Postcode is required').max(20),
  isDefault: z.boolean().optional(),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().min(7).max(20).optional(),
  addresses: z.array(addressSchema).max(10).optional(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
    .optional(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  category: z.string().trim().min(1, 'Category is required'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  discountPrice: z.coerce.number().nonnegative().nullable().optional(),
  images: z.array(z.string().trim().min(1)).min(1, 'At least one product image is required'),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  isAvailable: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isBestSeller: z.boolean().optional().default(false),
  unit: z.string().trim().max(40).optional().default('each'),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  description: z.string().trim().max(500).optional().default(''),
  image: z.string().trim().min(1, 'Category image is required'),
});

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1, 'Product ID is required'),
        quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(99),
      })
    )
    .min(1, 'Order must contain at least one item'),
  deliveryAddress: z.object({
    fullName: z.string().trim().min(2, 'Recipient name is required').max(80),
    phone: z.string().trim().min(7, 'Phone number is required').max(20),
    street: z.string().trim().min(4, 'Street address is required').max(160),
    city: z.string().trim().min(2, 'City is required').max(80),
    postcode: z.string().trim().min(3, 'Postcode is required').max(20),
  }),
  paymentMethod: z.enum(['COD']).default('COD'),
  notes: z.string().trim().max(300).optional(),
});

export const updateOrderStatusSchema = z.object({
  orderStatus: z.enum(['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled']),
  paymentStatus: z.enum(['Pending', 'Paid', 'Failed']).optional(),
});

export const storeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(200),
  phone: z.string().trim().min(7).max(25),
  openingHours: z.string().trim().min(3).max(120),
  location: z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    neighbourhood: z.string().trim().max(80).optional(),
  }),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(120),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
});

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
