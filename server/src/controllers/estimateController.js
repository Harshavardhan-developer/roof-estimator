import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';
import {
  calculateEstimate,
  validateAnswers,
  EstimateValidationError
} from '../services/calculator.js';

// POST /api/estimate — public. Re-fetches the *current* active config
// server-side (never trusts a config_version sent by the client), so a
// homeowner mid-flow when Dale changes a price simply gets priced against
// whatever is live at submit time — nothing to redeploy, nothing to break.
export async function submitEstimate(req, res) {
  const { name, phone, email, answers } = req.body || {};

  if (!name || !phone) {
    return res.status(400).json({ error: 'Name and phone are required' });
  }

  const config = await Config.findOne({ is_active: true }).sort({ config_version: -1 });
  if (!config) {
    return res.status(503).json({ error: 'Estimator is not configured yet' });
  }

  let cleanAnswers;
  try {
    cleanAnswers = validateAnswers(config, answers);
  } catch (err) {
    if (err instanceof EstimateValidationError) {
      return res.status(400).json({ error: err.message, field: err.field });
    }
    throw err;
  }

  const { estimate_low, estimate_high } = calculateEstimate(config, cleanAnswers);

  const lead = await Lead.create({
    name: String(name).trim(),
    phone: String(phone).trim(),
    email: email ? String(email).trim() : undefined,
    config_version: config.config_version,
    answers: cleanAnswers,
    estimate_low,
    estimate_high
  });

  res.status(201).json({
    lead_id: lead._id,
    currency: config.business?.currency || 'USD',
    estimate_low,
    estimate_high
  });
}
