import { useState } from 'react';
import {
  HelpCircle,
  ChevronDown,
  Send,
  CheckCircle2,
} from 'lucide-react';

const FAQS = [
  {
    id: 'faq-1',
    question: 'How long does service center verification take?',
    answer:
      'Verification typically takes 24–48 business hours after you submit your onboarding details and documents.',
  },
  {
    id: 'faq-2',
    question: 'When are owner payouts settled?',
    answer:
      'Completed booking payouts are settled every Friday to your registered bank account.',
  },
  {
    id: 'faq-3',
    question: 'Can I pause bookings on holidays or maintenance days?',
    answer:
      'Yes, use Availability Settings to toggle any day closed or block specific dates.',
  },
  {
    id: 'faq-4',
    question: 'How do I assign or reassign a mechanic to a booking?',
    answer:
      'Open Mechanic Assignment, select an available mechanic from the dropdown, and click Assign or Reassign.',
  },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_FORM = {
  subject: '',
  email: '',
  message: '',
};

export default function OwnerHelpSupport() {
  const [openFaqId, setOpenFaqId] = useState('faq-1');
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (submitted) setSubmitted(false);
  };

  const validate = () => {
    const next = {};
    if (!form.subject.trim()) next.subject = 'Subject is required.';
    if (!form.email.trim()) {
      next.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.message.trim()) next.message = 'Message is required.';
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitted(true);
  };

  const inputClass = (field) =>
    `w-full rounded-xl border px-3.5 py-2 text-sm text-[#10233F] bg-white focus:outline-none focus:ring-2 transition-colors ${
      errors[field]
        ? 'border-red-500 focus:ring-red-200'
        : 'border-[#1769D2]/20 focus:border-[#1769D2] focus:ring-[#1769D2]/15'
    }`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex items-center gap-3 shadow-xs">
        <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#10233F]">
            Help &amp; Support
          </h2>
          <p className="text-xs text-[#10233F]/65">
            Browse frequently asked questions or contact the AutoCare support team.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* FAQ Accordion */}
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1769D2] mb-2">
            Frequently Asked Questions
          </h3>

          <div className="divide-y divide-[#1769D2]/10">
            {FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-3 text-left text-sm font-medium text-[#10233F] hover:text-[#1769D2] transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#1769D2] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 text-xs text-[#10233F]/75 leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Support Form */}
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
            Contact Support
          </h3>

          {submitted && (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>Support request submitted. We will get back to you soon.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#10233F] mb-1.5">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                name="subject"
                type="text"
                value={form.subject}
                onChange={handleChange}
                placeholder="e.g. Payout settlement inquiry"
                className={inputClass('subject')}
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-red-600">{errors.subject}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#10233F] mb-1.5">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="owner@autocare.in"
                className={inputClass('email')}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#10233F] mb-1.5">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                name="message"
                rows={4}
                value={form.message}
                onChange={handleChange}
                placeholder="Describe your issue or question..."
                className={inputClass('message')}
              />
              {errors.message && (
                <p className="mt-1 text-xs text-red-600">{errors.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
              >
                <Send className="w-4 h-4" />
                Send Message
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
