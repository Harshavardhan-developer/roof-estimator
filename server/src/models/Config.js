import mongoose from 'mongoose';

// Options carry different pricing fields depending on question type
// (rate_per_sqft, multiplier, tear_off_per_sqft). Keeping them as plain
// optional Numbers on one schema (rather than a Mixed blob) means the
// owner panel can still validate/render them predictably.
const OptionSchema = new mongoose.Schema(
  {
    value: { type: String, required: true },
    label: { type: String, required: true },
    rate_per_sqft: { type: Number },
    multiplier: { type: Number },
    tear_off_per_sqft: { type: Number }
  },
  { _id: false }
);

const QuestionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: { type: String, enum: ['number', 'select'], required: true },
    unit: { type: String, default: '' },
    required: { type: Boolean, default: true },
    min: { type: Number },
    max: { type: Number },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    options: [OptionSchema]
  },
  { _id: false }
);

const ConfigSchema = new mongoose.Schema(
  {
    config_version: { type: Number, required: true, default: 1 },
    is_active: { type: Boolean, default: true },
    business: {
      name: String,
      region: String,
      currency: { type: String, default: 'USD' }
    },
    questions: [QuestionSchema],
    modifiers: {
      waste_factor: { type: Number, default: 0.1 },
      permit_flat_fee: { type: Number, default: 350 },
      range_spread_pct: { type: Number, default: 12 }
    }
  },
  { timestamps: true }
);

export const Config = mongoose.model('Config', ConfigSchema);
