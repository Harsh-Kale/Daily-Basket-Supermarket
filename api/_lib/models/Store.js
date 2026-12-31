import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    address: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    openingHours: { type: String, required: true, trim: true },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      neighbourhood: { type: String, trim: true, default: '' },
    },
  },
  { timestamps: true }
);

export const Store = mongoose.models.Store || mongoose.model('Store', storeSchema);
