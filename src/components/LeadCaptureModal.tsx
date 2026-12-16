import { useState } from 'react';
import type { FormEvent } from 'react';
import { X, Mail, CheckCircle2 } from 'lucide-react';
import type { LeadCaptureData } from '../types';

interface LeadCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LeadCaptureModal({ isOpen, onClose }: LeadCaptureModalProps) {
  const [form, setForm] = useState<LeadCaptureData>({
    email: '',
    companyName: '',
    jobRole: '',
    monthlySpendRange: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
    >
      <div className="relative w-full max-w-md rounded-[14px] border border-gray-200 bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#111827]">
              Report Queued (Preview)
            </h3>
            <p className="mt-1.5 text-sm text-gray-600">
              In the production release, your full PDF &amp; CSV breakdown will be sent to{' '}
              <span className="font-medium text-[#111827]">{form.email}</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="mt-6 w-full rounded-[10px] bg-[#111827] py-2.5 text-sm font-medium text-white hover:bg-gray-800"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <Mail className="h-4 w-4" />
            </div>
            <h3
              id="lead-modal-title"
              className="mt-3 text-lg font-semibold text-[#111827]"
            >
              Get your full optimization report
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Receive a clean summary of your model recommendations and savings breakdown.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-gray-700">
                  Email address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    if (error) setError('');
                  }}
                  placeholder="you@company.com"
                  className="mt-1 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
                />
                {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700">
                  Company name <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="Acme AI"
                  className="mt-1 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700">
                    Job role <span className="text-gray-400">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.jobRole}
                    onChange={(e) => setForm({ ...form, jobRole: e.target.value })}
                    placeholder="VP Engineering"
                    className="mt-1 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700">
                    Monthly LLM spend
                  </label>
                  <select
                    value={form.monthlySpendRange}
                    onChange={(e) =>
                      setForm({ ...form, monthlySpendRange: e.target.value })
                    }
                    className="mt-1 w-full rounded-[10px] border border-gray-200 bg-[#FAFAFA] px-3 py-2 text-sm text-[#111827] focus:border-gray-400 focus:bg-white focus:outline-none"
                  >
                    <option value="">Select range</option>
                    <option value="<1k">&lt; $1,000 / mo</option>
                    <option value="1k-5k">$1,000 – $5,000 / mo</option>
                    <option value="5k-25k">$5,000 – $25,000 / mo</option>
                    <option value="25k+">$25,000+ / mo</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full rounded-[10px] bg-[#111827] py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-gray-800"
              >
                Email Me My Report
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
