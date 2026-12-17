import { useState } from 'react';
import { Star, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';

const MOCK_REVIEWS = [
  {
    id: 'rev-1',
    customer: 'Aarav Mehta',
    date: '17 Dec 2026',
    rating: 5,
    comment: 'Super clean foam wash and quick turnaround. Staff was very polite.',
  },
  {
    id: 'rev-2',
    customer: 'Priya Nair',
    date: '15 Dec 2026',
    rating: 5,
    comment: 'Periodic maintenance was thorough and transparent pricing.',
  },
  {
    id: 'rev-3',
    customer: 'Vikram Rao',
    date: '12 Dec 2026',
    rating: 4,
    comment: 'AC cooling is much better now. Waiting lounge was comfortable.',
  },
  {
    id: 'rev-4',
    customer: 'Sneha Kulkarni',
    date: '10 Dec 2026',
    rating: 4,
    comment: 'Good wheel alignment service, took about 15 minutes longer than estimated.',
  },
  {
    id: 'rev-5',
    customer: 'Rohan Verma',
    date: '05 Dec 2026',
    rating: 3,
    comment: 'Decent wash quality, though weekend slot was a bit crowded.',
  },
  {
    id: 'rev-6',
    customer: 'Meera Iyer',
    date: '02 Dec 2026',
    rating: 5,
    comment: 'Ceramic coating finish looks brand new. Highly recommended!',
  },
  {
    id: 'rev-7',
    customer: 'Arjun Desai',
    date: '28 Nov 2026',
    rating: 2,
    comment: 'Had to wait 30 minutes past my scheduled appointment time.',
  },
];

const PAGE_SIZE = 3;

export default function OwnerReviews() {
  const [ratingFilter, setRatingFilter] = useState('All');
  const [page, setPage] = useState(1);

  const totalReviews = MOCK_REVIEWS.length;
  const averageRating = (
    MOCK_REVIEWS.reduce((sum, r) => sum + r.rating, 0) / totalReviews
  ).toFixed(1);

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = MOCK_REVIEWS.filter((r) => r.rating === star).length;
    return {
      star,
      count,
      percent: Math.round((count / totalReviews) * 100),
    };
  });

  const filtered = MOCK_REVIEWS.filter(
    (r) => ratingFilter === 'All' || r.rating === Number(ratingFilter)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleFilterChange = (val) => {
    setRatingFilter(val);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex items-center gap-3 shadow-xs">
        <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
          <MessageSquare className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#10233F]">
            Customer Reviews
          </h2>
          <p className="text-xs text-[#10233F]/65">
            Monitor ratings and feedback from your service center customers.
          </p>
        </div>
      </div>

      {/* Rating Summary & 5-Star Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-6 shadow-xs flex flex-col items-center justify-center text-center">
          <p className="text-4xl font-bold text-[#10233F]">{averageRating}</p>
          <div className="flex items-center gap-1 my-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i <= Math.round(Number(averageRating))
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-[#10233F]/70">
            Based on {totalReviews} reviews
          </p>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1769D2] mb-3">
            Rating Distribution
          </h3>
          {distribution.map((row) => (
            <div key={row.star} className="flex items-center gap-3 text-xs">
              <span className="w-10 font-medium text-[#10233F] flex items-center gap-1">
                {row.star}
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              </span>
              <div className="flex-1 h-2.5 rounded-full bg-[#F0F6FF] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1769D2]"
                  style={{ width: `${row.percent}%` }}
                />
              </div>
              <span className="w-8 text-right text-[#10233F]/70">
                {row.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Rating Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', '5', '4', '3', '2', '1'].map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => handleFilterChange(val)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              ratingFilter === val
                ? 'bg-[#1769D2] text-white'
                : 'bg-white text-[#10233F]/80 border border-[#1769D2]/15 hover:bg-[#F0F6FF]'
            }`}
          >
            {val === 'All' ? 'All Ratings' : `${val} ★`}
          </button>
        ))}
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {paginated.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#1769D2]/15 p-8 text-center text-sm text-[#10233F]/60">
            No reviews match the selected rating.
          </div>
        ) : (
          paginated.map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-[#10233F]">
                    {review.customer}
                  </h4>
                  <p className="text-xs text-[#10233F]/60">{review.date}</p>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i <= review.rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-[#10233F]/80">{review.comment}</p>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between bg-white rounded-xl border border-[#1769D2]/15 px-4 py-3">
          <span className="text-xs text-[#10233F]/70">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#1769D2]/20 text-xs font-medium text-[#10233F] hover:bg-[#F0F6FF] disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#1769D2]/20 text-xs font-medium text-[#10233F] hover:bg-[#F0F6FF] disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
