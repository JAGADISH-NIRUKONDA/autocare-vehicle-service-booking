import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  LifeBuoy,
  MessageSquareWarning,
  Plus,
  Send,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  listMyTickets,
  createMyTicket,
  replyToMyTicket,
  listMyComplaints,
  createMyComplaint,
} from '../services/supportPortalService.js';

export default function HelpSupportPage() {
  const prefersReduced = useReducedMotion();
  const [tab, setTab] = useState('tickets');
  const [tickets, setTickets] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    category: 'General',
    priority: 'medium',
    message: '',
  });
  const [complaintForm, setComplaintForm] = useState({
    title: '',
    centerName: '',
    category: 'Service Quality',
    priority: 'medium',
    description: '',
  });
  const [composerOpen, setComposerOpen] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tList, cList] = await Promise.all([listMyTickets(), listMyComplaints()]);
      setTickets(tList);
      setComplaints(cList);
    } catch (err) {
      setError(err.message || 'Unable to load support history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    const created = await createMyTicket(ticketForm);
    setTickets((prev) => [created, ...prev]);
    setTicketForm({ subject: '', category: 'General', priority: 'medium', message: '' });
    setComposerOpen(false);
    setFeedback('Support ticket submitted.');
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    const updated = await replyToMyTicket(selectedTicket._id, replyText);
    setSelectedTicket(updated);
    setTickets((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    setReplyText('');
  };

  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    const created = await createMyComplaint(complaintForm);
    setComplaints((prev) => [created, ...prev]);
    setComplaintForm({
      title: '',
      centerName: '',
      category: 'Service Quality',
      priority: 'medium',
      description: '',
    });
    setComposerOpen(false);
    setFeedback('Complaint logged with our resolution team.');
  };

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Customer Dashboard / Help Center</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
            Help &amp; Support
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('tickets');
              setTicketForm({
                subject: 'Urgent Roadside / Breakdown Assistance',
                category: 'Roadside Assist',
                priority: 'urgent',
                message: 'Vehicle requires urgent roadside or towing assistance at my current location.',
              });
              setComposerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Urgent Breakdown Assist
          </button>
          <button
            type="button"
            onClick={() => setComposerOpen((p) => !p)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1769D2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1357b0]"
          >
            <Plus className="h-4 w-4" />
            {tab === 'tickets' ? 'New Support Ticket' : 'Raise Complaint'}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {feedback}
          </span>
          <button type="button" onClick={() => setFeedback('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setTab('tickets');
            setComposerOpen(false);
          }}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold border ${
            tab === 'tickets'
              ? 'bg-[#10233F] text-white border-[#10233F]'
              : 'bg-white text-slate-600 border-slate-200'
          }`}
        >
          <LifeBuoy className="h-3.5 w-3.5" /> Support Tickets ({tickets.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('complaints');
            setComposerOpen(false);
          }}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold border ${
            tab === 'complaints'
              ? 'bg-[#10233F] text-white border-[#10233F]'
              : 'bg-white text-slate-600 border-slate-200'
          }`}
        >
          <MessageSquareWarning className="h-3.5 w-3.5" /> Complaints ({complaints.length})
        </button>
      </div>

      {/* Inline Composer */}
      {composerOpen && tab === 'tickets' && (
        <form onSubmit={handleCreateTicket} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
          <h2 className="text-sm font-bold text-[#10233F]">Submit Support Ticket</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Subject"
              value={ticketForm.subject}
              onChange={(e) => setTicketForm((p) => ({ ...p, subject: e.target.value }))}
              className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={ticketForm.priority}
              onChange={(e) => setTicketForm((p) => ({ ...p, priority: e.target.value }))}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent Priority</option>
            </select>
          </div>
          <textarea
            rows={3}
            required
            placeholder="Describe your question or issue..."
            value={ticketForm.message}
            onChange={(e) => setTicketForm((p) => ({ ...p, message: e.target.value }))}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setComposerOpen(false)} className="px-4 py-2 text-sm text-slate-600">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white">
              Submit Ticket
            </button>
          </div>
        </form>
      )}

      {composerOpen && tab === 'complaints' && (
        <form onSubmit={handleCreateComplaint} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
          <h2 className="text-sm font-bold text-[#10233F]">Log a Service Complaint</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Complaint Title"
              value={complaintForm.title}
              onChange={(e) => setComplaintForm((p) => ({ ...p, title: e.target.value }))}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Service Center Name (optional)"
              value={complaintForm.centerName}
              onChange={(e) => setComplaintForm((p) => ({ ...p, centerName: e.target.value }))}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="Explain what happened..."
            value={complaintForm.description}
            onChange={(e) => setComplaintForm((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setComposerOpen(false)} className="px-4 py-2 text-sm text-slate-600">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white">
              Submit Complaint
            </button>
          </div>
        </form>
      )}

      {loading && <div className="bg-white rounded-2xl border border-slate-200 p-6 h-32 animate-pulse" />}
      {!loading && error && (
        <div className="bg-white rounded-2xl border border-rose-200 p-5 text-sm text-rose-700 flex items-center gap-2">
          <AlertCircle className="h-4 w-4" /> {error}
        </div>
      )}

      {/* Tickets List */}
      {!loading && !error && tab === 'tickets' && (
        tickets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            No support tickets yet. Need help with a booking or payment? Open a ticket above.
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div
                key={t._id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4 shadow-sm"
              >
                <div>
                  <span className="text-xs font-mono text-[#1769D2]">{t.ticketNumber}</span>
                  <h3 className="font-semibold text-[#10233F]">{t.subject}</h3>
                  <p className="text-xs text-slate-500 capitalize">
                    Status: {String(t.status || '').replace('_', ' ')} • {(t.messages || []).length} messages
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTicket(t)}
                  className="rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
                >
                  View Conversation
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {/* Complaints List */}
      {!loading && !error && tab === 'complaints' && (
        complaints.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            No complaints raised. We&apos;re glad your vehicle services are going smoothly!
          </div>
        ) : (
          <div className="space-y-3">
            {complaints.map((c) => (
              <div key={c._id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-sm">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-xs font-mono text-[#1769D2]">{c.complaintNumber}</span>
                    <h3 className="font-semibold text-[#10233F]">{c.title}</h3>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-[#10233F]">
                    {c.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{c.description}</p>
                {c.resolutionNotes && (
                  <p className="text-xs bg-emerald-50 text-emerald-800 rounded-lg px-3 py-2">
                    <span className="font-semibold">Resolution: </span>
                    {c.resolutionNotes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* Ticket Thread Drawer */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#10233F]/40" role="dialog" aria-modal="true">
          <div className="w-full max-w-md bg-white h-full shadow-2xl p-6 flex flex-col justify-between gap-4 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-mono text-[#1769D2]">{selectedTicket.ticketNumber}</span>
                  <h2 className="text-lg font-bold text-[#10233F]">{selectedTicket.subject}</h2>
                </div>
                <button type="button" onClick={() => setSelectedTicket(null)}>
                  <X className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <div className="space-y-2.5">
                {(selectedTicket.messages || []).map((m, idx) => (
                  <div
                    key={m._id || idx}
                    className={`rounded-xl p-3 text-sm ${
                      m.senderRole === 'customer' ? 'bg-blue-50 ml-6' : 'bg-slate-100 mr-6'
                    }`}
                  >
                    <p className="text-[11px] font-semibold text-slate-500 mb-0.5">{m.senderName}</p>
                    <p className="text-[#10233F]">{m.message}</p>
                  </div>
                ))}
              </div>
            </div>
            <form onSubmit={handleReply} className="border-t border-slate-100 pt-3 flex gap-2">
              <input
                type="text"
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button type="submit" className="rounded-xl bg-[#1769D2] px-3.5 py-2 text-white">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </motion.section>
  );
}
