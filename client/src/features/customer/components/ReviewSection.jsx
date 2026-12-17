import { useCallback, useEffect, useState } from 'react';
import { Star, CheckCircle2, Loader2 } from 'lucide-react';
import { listBookings } from '../services/bookingService.js';
import { listReviews, submitReview } from '../services/customerPortalService.js';

export default function ReviewSection() {
  const [completedBookings, setCompletedBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [bookingId, setBookingId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [completed, ownReviews] = await Promise.all([
        listBookings('completed'),
        listReviews(),
      ]);
      setCompletedBookings(completed);
      setReviews(ownReviews);
      const reviewedIds = new Set(ownReviews.map((r) => String(r.bookingId)));
      const firstEligible = completed.find((b) => !reviewedIds.has(String(b._id)));
      setBookingId(firstEligible?._id || '');
    } catch {
      // Handled quietly inside section so payments table remains visible
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const reviewedIds = new Set(reviews.map((r) => String(r.bookingId)));
  const eligibleBookings = completedBookings.filter((b) => !reviewedIds.has(String(b._id)));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bookingId) {
      setError('Select a completed service to review.');
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const created = await submitReview({ bookingId, rating, comment });
      setReviews((prev) => [created, ...prev]);
      setComment('');
      setBookingId('');
      setSuccess('Thank you! Your review has been published.');
    } catch (err) {
      setError(err.message || 'Could not submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
      <div>
        <h2 className="text-base font-bold text-[#10233F]">Service Reviews</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Share feedback on completed appointments to help other AutoCare drivers.
        </p>
      </div>

      {success && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      {eligibleBookings.length > 0 ? (
        <form onSubmit={handleSubmit} className="space-y-4 border-b border-slate-100 pb-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rev-booking" className="block text-sm font-medium text-[#10233F] mb-1">
                Completed Service
              </label>
              <select
                id="rev-booking"
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Choose booking...</option>
                {eligibleBookings.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.serviceName} ({b.scheduledDate})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-sm font-medium text-[#10233F] mb-1">Rating</p>
              <div className="flex items-center gap-1.5 py-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1 rounded-lg hover:bg-amber-50"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="rev-comment" className="block text-sm font-medium text-[#10233F] mb-1">
              Review Comment
            </label>
            <textarea
              id="rev-comment"
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the service quality, punctuality, and care?"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Submit Review
          </button>
        </form>
      ) : (
        <p className="text-sm text-slate-500 border-b border-slate-100 pb-4">
          Completed services awaiting review will appear here once finished.
        </p>
      )}

      {reviews.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Your Submitted Reviews
          </h3>
          {reviews.map((rev) => (
            <div key={rev._id} className="rounded-xl bg-slate-50 p-3.5 space-y-1">
              <div className="flex items-center gap-1">
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-[#10233F]">{rev.comment || 'No written comment.'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
