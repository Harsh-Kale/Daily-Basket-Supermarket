import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    categorySlug: { type: String, required: true, lowercase: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0.01 },
    discountPrice: { type: Number, default: null, min: 0 },
    images: {
      type: [String],
      required: true,
      validate: [(arr) => arr.length > 0, 'At least one image is required'],
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    isAvailable: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    unit: { type: String, trim: true, default: 'each' },
    soldCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ price: 1 });

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
