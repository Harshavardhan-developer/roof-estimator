import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';

// GET /api/admin/config — full config (including inactive questions) for
// the owner panel editor.
export async function getAdminConfig(req, res) {
  const config = await Config.findOne({ is_active: true }).sort({ config_version: -1 });
  if (!config) return res.status(404).json({ error: 'No config found' });
  res.json(config);
}

// PUT /api/admin/config — accepts a full replacement of questions/modifiers
// /business, writes it as a *new* config_version, and flips is_active.
// Versioning (rather than editing in place) is what makes "changes appear
// without a redeploy" safe: the public estimator always reads whatever is
// currently is_active, and a bad edit can be rolled back by re-activating
// the previous version document.
export async function updateAdminConfig(req, res) {
  const current = await Config.findOne({ is_active: true }).sort({ config_version: -1 });
  if (!current) return res.status(404).json({ error: 'No config found' });

  const { business, questions, modifiers } = req.body || {};
  if (!Array.isArray(questions)) {
    return res.status(400).json({ error: 'questions[] is required' });
  }

  const next = await Config.create({
    config_version: current.config_version + 1,
    is_active: true,
    business: business || current.business,
    questions,
    modifiers: modifiers || current.modifiers
  });

  current.is_active = false;
  await current.save();

  res.json(next);
}

// GET /api/admin/leads — most recent first.
export async function getAdminLeads(req, res) {
  const leads = await Lead.find().sort({ captured_at: -1 }).limit(500);
  res.json(leads);
}
