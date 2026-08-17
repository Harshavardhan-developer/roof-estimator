import mongoose from 'mongoose';

// Single owner/bookkeeper account collection. Intentionally simple —
// the brief is explicit that this panel "is not a security exercise."
const OwnerSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true }
});

export const Owner = mongoose.model('Owner', OwnerSchema);
