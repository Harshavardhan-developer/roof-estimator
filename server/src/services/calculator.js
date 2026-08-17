/**
 * Server-side pricing engine.
 *
 * Formula (see DECISIONS.md for the plain-language version):
 *   base_material_cost = roof_area * rate_per_sqft(material) * (1 + waste_factor)
 *   tear_off_cost       = roof_area * tear_off_per_sqft(layers)
 *   subtotal            = (base_material_cost + tear_off_cost)
 *                           * multiplier(pitch) * multiplier(stories)
 *   mid_estimate        = subtotal + permit_flat_fee
 *   estimate_low        = mid_estimate * (1 - range_spread_pct)
 *   estimate_high       = mid_estimate * (1 + range_spread_pct)
 *
 * Every rate/multiplier is read from the active Config document — nothing
 * here is hardcoded per-material or per-pitch. Only the arithmetic shape
 * of the formula lives in code.
 */

export class EstimateValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'EstimateValidationError';
    this.field = field;
  }
}

function findOption(question, rawValue) {
  if (!question.options || question.options.length === 0) return null;
  const found = question.options.find((opt) => opt.value === String(rawValue));
  if (!found) {
    throw new EstimateValidationError(
      `"${rawValue}" is not a valid option for ${question.key}`,
      question.key
    );
  }
  return found;
}

/**
 * Validates raw answers against the *active* questions in the config,
 * coercing types as it goes. Throws EstimateValidationError on the first
 * problem found so the caller can return a useful 400.
 */
export function validateAnswers(config, rawAnswers) {
  const activeQuestions = config.questions.filter((q) => q.active);
  const clean = {};

  for (const q of activeQuestions) {
    const value = rawAnswers ? rawAnswers[q.key] : undefined;

    if (value === undefined || value === null || value === '') {
      if (q.required) {
        throw new EstimateValidationError(`"${q.label}" is required`, q.key);
      }
      continue;
    }

    if (q.type === 'number') {
      const num = Number(value);
      if (Number.isNaN(num)) {
        throw new EstimateValidationError(`"${q.label}" must be a number`, q.key);
      }
      if (q.min !== undefined && num < q.min) {
        throw new EstimateValidationError(
          `"${q.label}" must be at least ${q.min}`,
          q.key
        );
      }
      if (q.max !== undefined && num > q.max) {
        throw new EstimateValidationError(
          `"${q.label}" must be at most ${q.max}`,
          q.key
        );
      }
      clean[q.key] = num;
    } else if (q.type === 'select') {
      findOption(q, value); // throws if invalid
      clean[q.key] = String(value);
    }
  }

  return clean;
}

export function calculateEstimate(config, answers) {
  const questions = config.questions;
  const modifiers = config.modifiers || {};

  const roofArea = Number(answers.roof_area || 0);

  const getSelectedOption = (questionKey) => {
    const q = questions.find((item) => item.key === questionKey && item.active);
    if (!q || !q.options) return null;
    const selectedValue = answers[questionKey];
    return q.options.find((opt) => opt.value === selectedValue) || null;
  };

  const materialOpt = getSelectedOption('material');
  const pitchOpt = getSelectedOption('pitch');
  const layersOpt = getSelectedOption('layers');
  const storiesOpt = getSelectedOption('stories');

  const ratePerSqft = Number(materialOpt?.rate_per_sqft ?? 0);
  const pitchMult = Number(pitchOpt?.multiplier ?? 1);
  const tearOffPerSqft = Number(layersOpt?.tear_off_per_sqft ?? 0);
  const storiesMult = Number(storiesOpt?.multiplier ?? 1);

  const wasteFactor = Number(modifiers.waste_factor ?? 0.1);
  const permitFee = Number(modifiers.permit_flat_fee ?? 350);
  const spreadPct = Number(modifiers.range_spread_pct ?? 12) / 100;

  const baseMaterialCost = roofArea * ratePerSqft * (1 + wasteFactor);
  const tearOffCost = roofArea * tearOffPerSqft;
  const subtotal = (baseMaterialCost + tearOffCost) * pitchMult * storiesMult;
  const midEstimate = subtotal + permitFee;

  const estimateLow = Math.round(midEstimate * (1 - spreadPct));
  const estimateHigh = Math.round(midEstimate * (1 + spreadPct));

  return { estimate_low: estimateLow, estimate_high: estimateHigh };
}
