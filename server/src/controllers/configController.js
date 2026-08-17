import { Config } from '../models/Config.js';

// GET /api/config — public. Only what the estimator front-end needs:
// business info + questions that are currently active, sorted by order.
// Deliberately does not leak inactive questions or internal fields.
export async function getPublicConfig(req, res) {
  const config = await Config.findOne({ is_active: true }).sort({ config_version: -1 });
  if (!config) {
    return res.status(503).json({ error: 'Estimator is not configured yet' });
  }

  const activeQuestions = config.questions
    .filter((q) => q.active)
    .sort((a, b) => a.order - b.order);

  res.json({
    config_version: config.config_version,
    business: config.business,
    questions: activeQuestions
  });
}
