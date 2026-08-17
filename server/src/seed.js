import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import { Config } from './models/Config.js';
import { Owner } from './models/Owner.js';
import { Lead } from './models/Lead.js';

// The client's seed config, exactly as provided in the brief. Note the
// deliberate landmine: pitch.medium.multiplier arrives as the *string*
// "1.12" instead of a number. We normalize it below rather than trusting
// the export — see DECISIONS.md for why.
const seedConfig = {
  config_version: 3,
  business: { name: 'Northline Roofing & Exteriors', region: 'Columbus, OH', currency: 'USD' },
  questions: [
    {
      key: 'roof_area',
      label: 'Roughly how big is your roof?',
      type: 'number',
      unit: 'sq ft',
      required: true,
      min: 300,
      max: 12000,
      active: true,
      order: 1
    },
    {
      key: 'material',
      label: 'What material do you want?',
      type: 'select',
      required: true,
      active: true,
      order: 2,
      options: [
        { value: 'asphalt_3tab', label: 'Asphalt shingle - 3-tab', rate_per_sqft: 4.25 },
        { value: 'asphalt_arch', label: 'Asphalt shingle - architectural', rate_per_sqft: 5.9 },
        { value: 'metal_standing', label: 'Standing seam metal', rate_per_sqft: 12.4 },
        { value: 'cedar_shake', label: 'Cedar shake', rate_per_sqft: 11.1 }
      ]
    },
    {
      key: 'pitch',
      label: 'How steep is the roof?',
      type: 'select',
      required: true,
      active: true,
      order: 3,
      options: [
        { value: 'low', label: 'Low - you could walk on it', multiplier: 1.0 },
        { value: 'medium', label: 'Medium', multiplier: Number('1.12') },
        { value: 'steep', label: 'Steep - not walkable', multiplier: 1.3 }
      ]
    },
    {
      key: 'layers',
      label: 'How many layers of old roofing are on there now?',
      type: 'select',
      required: true,
      active: true,
      order: 4,
      options: [
        { value: '0', label: 'None - new build', tear_off_per_sqft: 0 },
        { value: '1', label: 'One layer', tear_off_per_sqft: 1.15 },
        { value: '2', label: 'Two or more layers', tear_off_per_sqft: 2.05 }
      ]
    },
    {
      key: 'stories',
      label: 'How many stories is the house?',
      type: 'select',
      required: true,
      active: true,
      order: 5,
      options: [
        { value: '1', label: 'Single storey', multiplier: 1.0 },
        { value: '2', label: 'Two storeys', multiplier: 1.08 },
        { value: '3', label: 'Three or more', multiplier: 1.18 }
      ]
    }
  ],
  modifiers: { waste_factor: 0.1, permit_flat_fee: 350, range_spread_pct: 12 }
};

// Historical leads from the brief. ld_0917 references questions
// (chimney_count, gutter_replace) and a material (slate_natural) that do
// not exist in config v3. We import it as-is for the leads table (Dale
// asked to "see the leads that come in") but do NOT try to force it
// through today's calculator — see DECISIONS.md.
const seedLeads = [
  {
    name: 'Ana Ruiz',
    phone: '+1-614-555-0148',
    email: 'aruiz@example.com',
    config_version: 3,
    answers: { roof_area: 2100, material: 'asphalt_arch', pitch: 'medium', layers: '1', stories: '2' },
    estimate_low: 21480,
    estimate_high: 27260,
    captured_at: new Date('2026-06-02T14:20:11Z')
  },
  {
    name: 'Bill Tanner',
    phone: '+1-614-555-0192',
    email: 'btanner@example.com',
    config_version: 1,
    answers: { roof_area: 1450, material: 'slate_natural', pitch: 'steep', chimney_count: 2, gutter_replace: 'yes' },
    estimate_low: 38900,
    estimate_high: 44100,
    captured_at: new Date('2026-03-18T09:02:44Z')
  },
  {
    name: 'Priya Nair',
    phone: '+1-614-555-0177',
    email: 'pnair@example.com',
    config_version: 3,
    answers: { roof_area: 900, material: 'metal_standing', pitch: 'low', layers: '0', stories: '1' },
    estimate_low: 12240,
    estimate_high: 15530,
    captured_at: new Date('2026-07-11T18:47:03Z')
  }
];

async function run() {
  await connectDB(process.env.MONGO_URI);

  await Config.deleteMany({});
  await Config.create({ ...seedConfig, is_active: true });
  console.log('[seed] config v3 inserted');

  await Lead.deleteMany({});
  await Lead.insertMany(seedLeads);
  console.log('[seed] leads inserted');

  await Owner.deleteMany({});
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'roofing2026!';
  const password_hash = await bcrypt.hash(password, 10);
  await Owner.create({ username, password_hash });
  console.log(`[seed] owner account created (${username})`);

  console.log('[seed] done');
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
