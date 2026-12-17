import { useState } from 'react';
import {
  User,
  Phone,
  Mail,
  Car,
  Wrench,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';

const INITIAL_BOOKING = {
  id: 'BK-1044',
  status: 'Pending',
  customer: {
    name: 'Vikram Rao',
    phone: '+91 99001 22334',
    email: 'vikram.rao@example.com',
  },
  vehicle: {
    model: 'Tata Nexon XZ+',
    plate: 'KA-03-HK-1904',
    fuel: 'Petrol · 2023',
  },
  service: {
    name: 'AC Service & Cabin Filter Clean',
    price: 1499,
    duration: '60 mins',
  },
  appointment: {
    date: '18 Dec 2026',
    time: '02:00 PM - 03:00 PM',
  },
  timeline: [
    { label: 'Booking Requested', time: '17 Dec 2026, 11:15 AM', done: true },
    { label: 'Owner Confirmation', time: 'Awaiting response', done: false },
    { label: 'Service In Progress', time: 'Scheduled', done: false },
    { label: 'Completed', time: 'Scheduled', done: false },
  ],
};

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
};

export default function OwnerBookingDetails() {
  const [booking, setBooking] = useState(INITIAL_BOOKING);
  const [confirmAction, setConfirmAction] = useState(null); // 'accept' | 'reject' | null

  const handleConfirm = () => {
    if (!confirmAction) return;
    const isAccept = confirmAction === 'accept';
    setBooking((prev) => ({
      ...prev,
      status: isAccept ? 'Accepted' : 'Rejected',
      timeline: prev.timeline.map((step, idx) =>
        idx === 1
          ? {
              ...step,
              label: isAccept ? 'Accepted by Owner' : 'Rejected by Owner',
              time: 'Just now',
              done: true,
            }
          : step
      ),
    }));
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-[#10233F]">
              Booking {booking.id}
            </h2>
            <span
              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                STATUS_BADGE[booking.status]
              }`}
            >
              {booking.status}
            </span>
          </div>
          <p className="text-xs text-[#10233F]/65 mt-1">
            Review customer, vehicle, and appointment details.
          </p>
        </div>

        {booking.status === 'Pending' && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setConfirmAction('reject')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Reject
            </button>
            <button
              type="button"
              onClick={() => setConfirmAction('accept')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Accept
            </button>
          </div>
        )}
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Customer Information */}
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#1769D2]">
            <User className="w-4 h-4" />
            <h3 className="text-xs font-semibold uppercase tracking-wider">
              Customer Information
            </h3>
          </div>
          <p className="text-base font-semibold text-[#10233F]">
            {booking.customer.name}
          </p>
          <div className="space-y-1.5 text-sm text-[#10233F]/80">
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#1769D2]" />
              {booking.customer.phone}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#1769D2]" />
              {booking.customer.email}
            </p>
          </div>
        </div>

        {/* Vehicle Details */}
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#1769D2]">
            <Car className="w-4 h-4" />
            <h3 className="text-xs font-semibold uppercase tracking-wider">
              Vehicle Details
            </h3>
          </div>
          <p className="text-base font-semibold text-[#10233F]">
            {booking.vehicle.model}
          </p>
          <div className="space-y-1 text-sm text-[#10233F]/80">
            <p>Registration: {booking.vehicle.plate}</p>
            <p>{booking.vehicle.fuel}</p>
          </div>
        </div>

        {/* Selected Service & Price */}
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#1769D2]">
            <Wrench className="w-4 h-4" />
            <h3 className="text-xs font-semibold uppercase tracking-wider">
              Selected Service
            </h3>
          </div>
          <p className="text-base font-semibold text-[#10233F]">
            {booking.service.name}
          </p>
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-[#10233F] text-lg">
              ₹{booking.service.price.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-[#10233F]/70">
              Est. {booking.service.duration}
            </span>
          </div>
        </div>

        {/* Appointment Date & Time */}
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#1769D2]">
            <Calendar className="w-4 h-4" />
            <h3 className="text-xs font-semibold uppercase tracking-wider">
              Appointment
            </h3>
          </div>
          <p className="text-base font-semibold text-[#10233F]">
            {booking.appointment.date}
          </p>
          <p className="flex items-center gap-2 text-sm text-[#10233F]/80">
            <Clock className="w-3.5 h-3.5 text-[#1769D2]" />
            {booking.appointment.time}
          </p>
        </div>
      </div>

      {/* Booking Status Timeline */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
          Booking Status Timeline
        </h3>

        <ol className="space-y-4">
          {booking.timeline.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <div
                className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                  step.done
                    ? 'bg-[#1769D2] text-white'
                    : 'bg-[#F0F6FF] border border-[#1769D2]/30 text-[#1769D2]/40'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current" />
              </div>
              <div>
                <p
                  className={`text-sm font-medium ${
                    step.done ? 'text-[#10233F]' : 'text-[#10233F]/55'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-xs text-[#10233F]/60">{step.time}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-[#10233F]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#1769D2]/15 w-full max-w-sm p-6 shadow-lg space-y-4">
            <div className="flex items-center gap-3">
              <AlertTriangle
                className={`w-5 h-5 shrink-0 ${
                  confirmAction === 'reject' ? 'text-red-600' : 'text-[#1769D2]'
                }`}
              />
              <h3 className="text-base font-semibold text-[#10233F]">
                {confirmAction === 'accept'
                  ? 'Accept Booking?'
                  : 'Reject Booking?'}
              </h3>
            </div>
            <p className="text-sm text-[#10233F]/75">
              Are you sure you want to {confirmAction} booking{' '}
              <span className="font-semibold text-[#10233F]">{booking.id}</span>
              ?
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl border border-[#10233F]/20 text-sm font-medium text-[#10233F] hover:bg-[#F0F6FF]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className={`px-4 py-2 rounded-xl text-sm font-medium text-white ${
                  confirmAction === 'reject'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#1769D2] hover:bg-[#1769D2]/90'
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
