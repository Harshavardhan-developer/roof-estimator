import mongoose from 'mongoose';

const LeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    config_version: { type: Number, required: true },
    answers: { type: mongoose.Schema.Types.Mixed, required: true },
    estimate_low: { type: Number, required: true },
    estimate_high: { type: Number, required: true },
    captured_at: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const Lead = mongoose.model('Lead', LeadSchema);
