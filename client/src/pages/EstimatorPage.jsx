import { useEffect, useMemo, useState } from 'react';
import QuestionField from '../components/dynamic/QuestionField.jsx';
import ContactStep from '../components/estimator/ContactStep.jsx';
import EstimateResult from '../components/estimator/EstimateResult.jsx';
import { getConfig, submitEstimate } from '../services/api.js';

const STATUS = { LOADING: 'loading', ERROR: 'error', READY: 'ready' };

export default function EstimatorPage() {
  const [status, setStatus] = useState(STATUS.LOADING);
  const [loadError, setLoadError] = useState('');
  const [config, setConfig] = useState(null);

  const [stepIndex, setStepIndex] = useState(0); // 0..N-1 questions, N = contact, N+1 = result
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({ name: '', phone: '', email: '' });
  const [fieldError, setFieldError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    getConfig()
      .then((data) => {
        setConfig(data);
        setStatus(STATUS.READY);
      })
      .catch((err) => {
        setLoadError(err.message);
        setStatus(STATUS.ERROR);
      });
  }, []);

  const questions = config?.questions || [];
  const totalSteps = questions.length + 1; // + contact step
  const isContactStep = stepIndex === questions.length;
  const currentQuestion = !isContactStep ? questions[stepIndex] : null;

  const progressPct = useMemo(
    () => Math.round(((stepIndex + 1) / totalSteps) * 100),
    [stepIndex, totalSteps]
  );

  function handleAnswerChange(key, value) {
    setFieldError('');
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  function handleContactChange(key, value) {
    setFieldError('');
    setContact((prev) => ({ ...prev, [key]: value }));
  }

  function validateCurrentQuestion() {
    if (!currentQuestion) return true;
    const value = answers[currentQuestion.key];
    if (currentQuestion.required && (value === undefined || value === '')) {
      setFieldError(`Please answer: ${currentQuestion.label}`);
      return false;
    }
    if (currentQuestion.type === 'number' && value !== undefined && value !== '') {
      const num = Number(value);
      if (currentQuestion.min !== undefined && num < currentQuestion.min) {
        setFieldError(`Must be at least ${currentQuestion.min}`);
        return false;
      }
      if (currentQuestion.max !== undefined && num > currentQuestion.max) {
        setFieldError(`Must be at most ${currentQuestion.max}`);
        return false;
      }
    }
    return true;
  }

  function goNext() {
    if (!isContactStep && !validateCurrentQuestion()) return;
    setFieldError('');
    setStepIndex((i) => Math.min(i + 1, totalSteps - 1));
  }

  function goBack() {
    setFieldError('');
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  async function handleSubmit() {
    if (!contact.name || !contact.phone) {
      setFieldError('Name and phone are required.');
      return;
    }
    setSubmitting(true);
    setFieldError('');
    try {
      const data = await submitEstimate({ ...contact, answers });
      setResult(data);
    } catch (err) {
      setFieldError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (status === STATUS.LOADING) {
    return <CenteredMessage>Loading the estimator…</CenteredMessage>;
  }

  if (status === STATUS.ERROR) {
    return (
      <CenteredMessage>
        <p className="text-brick font-semibold">We couldn't load the estimator.</p>
        <p className="text-slate/70 mt-1">{loadError}</p>
      </CenteredMessage>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-xl">
        <header className="mb-8 text-center">
          <p className="uppercase tracking-widest text-xs text-brick font-semibold">
            {config.business?.name}
          </p>
          <h1 className="text-3xl font-display text-ink mt-2">Get your roof estimate</h1>
          <p className="text-slate/70 mt-1">Takes about a minute. No obligation.</p>
        </header>

        {!result && (
          <div className="w-full h-1.5 bg-sandline rounded-full mb-8 overflow-hidden">
            <div
              className="h-full bg-brick transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        <div className="bg-white/60 rounded-2xl border border-sandline p-6 md:p-10 shadow-sm">
          {result ? (
            <EstimateResult
              result={result}
              currency={result.currency}
              businessName={config.business?.name}
            />
          ) : isContactStep ? (
            <ContactStep
              contact={contact}
              onChange={handleContactChange}
              errors={fieldError ? { name: !contact.name ? fieldError : undefined } : {}}
            />
          ) : (
            <QuestionField
              question={currentQuestion}
              value={answers[currentQuestion.key]}
              onChange={handleAnswerChange}
              error={fieldError}
            />
          )}

          {fieldError && isContactStep ? (
            <p className="text-brick text-sm mt-4">{fieldError}</p>
          ) : null}

          {!result && (
            <div className="flex justify-between items-center mt-8">
              <button
                type="button"
                onClick={goBack}
                disabled={stepIndex === 0}
                className="px-4 py-2 text-slate/70 disabled:opacity-30"
              >
                Back
              </button>

              {isContactStep ? (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="px-6 py-3 rounded-lg bg-brick text-white font-semibold hover:bg-brickdark transition disabled:opacity-60"
                >
                  {submitting ? 'Calculating…' : 'Get my estimate'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={goNext}
                  className="px-6 py-3 rounded-lg bg-ink text-white font-semibold hover:bg-slate transition"
                >
                  Next
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CenteredMessage({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">{children}</div>
    </div>
  );
}
