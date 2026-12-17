import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Plus, Car, AlertCircle, RefreshCw, X, CheckCircle2, Download, CalendarPlus } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import VehicleCard from '../components/VehicleCard.jsx';
import VehicleFormModal from '../components/VehicleFormModal.jsx';
import {
  listVehicles,
  getVehicleServiceHistory,
  formatVehicleHistoryCsv,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from '../services/vehicleService.js';

export default function MyVehiclesPage({ onNavigate, onBookForVehicle }) {
  const prefersReduced = useReducedMotion();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [vehicleHistory, setVehicleHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [toast, setToast] = useState('');

  const handleViewVehicle = async (vehicle) => {
    setSelectedVehicle(vehicle);
    setVehicleHistory(null);
    setHistoryLoading(true);
    try {
      const data = await getVehicleServiceHistory(vehicle._id);
      setVehicleHistory(data);
    } catch {
      setVehicleHistory(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!selectedVehicle || !vehicleHistory) return;
    const csv = formatVehicleHistoryCsv({
      vehicle: selectedVehicle,
      bookings: vehicleHistory.bookings || [],
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedVehicle.registrationNumber || 'vehicle'}-service-history.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const items = await listVehicles();
      setVehicles(items);
    } catch (err) {
      setError(err.message || 'Unable to load your vehicles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listVehicles()
      .then((items) => {
        if (active) setVehicles(items);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load your vehicles.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedVehicle) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedVehicle(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedVehicle]);

  const handleSave = async (payload) => {
    if (editingVehicle?._id) {
      const updated = await updateVehicle(editingVehicle._id, payload);
      setVehicles((prev) => prev.map((v) => (v._id === updated._id ? updated : v)));
      if (selectedVehicle?._id === updated._id) setSelectedVehicle(updated);
      showToast('Vehicle updated.');
    } else {
      const created = await createVehicle(payload);
      setVehicles((prev) => [created, ...prev]);
      showToast('Vehicle added to your garage.');
    }
  };

  const handleDelete = async (vehicle) => {
    if (!window.confirm(`Remove ${vehicle.year} ${vehicle.make} ${vehicle.model}?`)) return;
    try {
      await deleteVehicle(vehicle._id);
      setVehicles((prev) => prev.filter((v) => v._id !== vehicle._id));
      if (selectedVehicle?._id === vehicle._id) setSelectedVehicle(null);
      showToast('Vehicle removed.');
    } catch (err) {
      setError(err.message || 'Failed to remove vehicle.');
    }
  };

  return (
    <CustomerLayout activeKey="vehicles" onNavigate={onNavigate}>
      <motion.section
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Customer Dashboard / Garage</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
              My Vehicles
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingVehicle(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1769D2] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1357b0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2] transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Vehicle
          </button>
        </div>

        {/* Toast */}
        {toast && (
          <div
            role="status"
            className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              {toast}
            </span>
            <button
              type="button"
              onClick={() => setToast('')}
              aria-label="Dismiss notification"
              className="text-emerald-700 hover:text-emerald-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse"
              >
                <div className="h-40 bg-slate-200" />
                <div className="p-4 space-y-3">
                  <div className="h-3 w-16 bg-slate-200 rounded" />
                  <div className="h-5 w-40 bg-slate-200 rounded" />
                  <div className="h-8 w-full bg-slate-100 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="bg-white rounded-2xl border border-rose-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#10233F]">Could not load vehicles</h2>
                <p className="text-sm text-slate-600">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchVehicles}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-[#10233F] hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && vehicles.length === 0 && (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center text-[#1769D2]">
              <Car className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-[#10233F]">Your garage is empty</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Add your vehicle details once to speed up future car wash and maintenance bookings.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingVehicle(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1769D2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1357b0]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add First Vehicle
            </button>
          </div>
        )}

        {/* Vehicle Grid */}
        {!loading && !error && vehicles.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {vehicles.map((vehicle, index) => (
              <VehicleCard
                key={vehicle._id}
                vehicle={vehicle}
                index={index}
                onView={handleViewVehicle}
                onEdit={(item) => {
                  setEditingVehicle(item);
                  setModalOpen(true);
                }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {/* Vehicle Detail Drawer */}
        {selectedVehicle && (
          <div
            className="fixed inset-0 z-50 flex justify-end bg-[#10233F]/40"
            role="dialog"
            aria-modal="true"
            aria-label="Vehicle details"
          >
            <div className="w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <h2 className="text-xl font-bold text-[#10233F]">Vehicle Details</h2>
                  <button
                    type="button"
                    onClick={() => setSelectedVehicle(null)}
                    aria-label="Close details"
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {selectedVehicle.photoUrl ? (
                  <img
                    src={selectedVehicle.photoUrl}
                    alt={`${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model}`}
                    className="w-full h-48 object-cover rounded-xl border border-slate-200"
                  />
                ) : (
                  <div className="w-full h-48 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                    <Car className="h-12 w-12" aria-hidden="true" />
                  </div>
                )}

                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="py-3 flex justify-between">
                    <dt className="text-slate-500">Make</dt>
                    <dd className="font-semibold text-[#10233F]">{selectedVehicle.make}</dd>
                  </div>
                  <div className="py-3 flex justify-between">
                    <dt className="text-slate-500">Model</dt>
                    <dd className="font-semibold text-[#10233F]">{selectedVehicle.model}</dd>
                  </div>
                  <div className="py-3 flex justify-between">
                    <dt className="text-slate-500">Year</dt>
                    <dd className="font-semibold text-[#10233F]">{selectedVehicle.year}</dd>
                  </div>
                  <div className="py-3 flex justify-between">
                    <dt className="text-slate-500">Registration</dt>
                    <dd className="font-semibold text-[#1769D2]">
                      {selectedVehicle.registrationNumber}
                    </dd>
                  </div>
                </dl>

                {/* Per-Vehicle Service History */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#10233F]">Service History</h3>
                    {vehicleHistory?.bookings?.length > 0 && (
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1769D2] hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" /> Export CSV
                      </button>
                    )}
                  </div>

                  {historyLoading ? (
                    <div className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                  ) : vehicleHistory ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-2 text-center">
                        <div className="rounded-xl bg-[#F4F8FD] p-2.5">
                          <p className="text-[11px] text-slate-500">Visits</p>
                          <p className="text-sm font-bold text-[#10233F]">
                            {vehicleHistory.summary.totalVisits}
                          </p>
                        </div>
                        <div className="rounded-xl bg-[#F4F8FD] p-2.5">
                          <p className="text-[11px] text-slate-500">Total Spend</p>
                          <p className="text-sm font-bold text-[#1769D2]">
                            ${Number(vehicleHistory.summary.totalSpent || 0).toFixed(2)}
                          </p>
                        </div>
                      </div>
                      {vehicleHistory.bookings.length === 0 ? (
                        <p className="text-xs text-slate-500">No service records for this vehicle yet.</p>
                      ) : (
                        <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                          {vehicleHistory.bookings.map((b) => (
                            <li
                              key={b._id}
                              className="rounded-lg border border-slate-100 px-3 py-2 text-xs flex justify-between"
                            >
                              <div>
                                <p className="font-semibold text-[#10233F]">{b.serviceName}</p>
                                <p className="text-slate-500">{b.scheduledDate}</p>
                              </div>
                              <span className="capitalize font-semibold text-[#1769D2]">{b.status}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">Service history unavailable.</p>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                {onBookForVehicle && (
                  <button
                    type="button"
                    onClick={() => onBookForVehicle(selectedVehicle)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#10233F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1769D2]"
                  >
                    <CalendarPlus className="h-4 w-4" /> Book Service for Vehicle
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setEditingVehicle(selectedVehicle);
                    setModalOpen(true);
                  }}
                  className="flex-1 rounded-xl bg-[#1769D2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1357b0]"
                >
                  Edit Vehicle
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(selectedVehicle)}
                  className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-100"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.section>

      <VehicleFormModal
        open={modalOpen}
        initialVehicle={editingVehicle}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />
    </CustomerLayout>
  );
}
