import { useState, useRef } from 'react';
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  ImagePlus,
  X,
  Pencil,
  CheckCircle2,
  Save,
} from 'lucide-react';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const AMENITY_OPTIONS = [
  'Waiting Lounge',
  'Free Wi-Fi',
  'Pickup & Drop',
  'EV Charging',
  'AC Customer Area',
  'CCTV Security',
  'Cashless Payments',
];

const INITIAL_PROFILE = {
  centerName: 'Apex AutoCare Hub',
  description:
    'Full-service car wash, detailing, and periodic maintenance center equipped with modern diagnostic bays.',
  phone: '+91 9876543210',
  email: 'contact@apexautocare.in',
  address: '42 MG Road, Indiranagar, Bengaluru, Karnataka 560038',
  hours: DAYS.reduce(
    (acc, day) => ({
      ...acc,
      [day]: {
        closed: day === 'Sunday',
        open: '09:00',
        close: '19:00',
      },
    }),
    {}
  ),
  amenities: ['Waiting Lounge', 'Free Wi-Fi', 'Cashless Payments'],
  gallery: [],
};

export default function OwnerCenterProfile() {
  const [savedProfile, setSavedProfile] = useState(INITIAL_PROFILE);
  const [draft, setDraft] = useState(INITIAL_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const fileInputRef = useRef(null);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
  };

  const handleHourChange = (day, field, value) => {
    setDraft((prev) => ({
      ...prev,
      hours: {
        ...prev.hours,
        [day]: { ...prev.hours[day], [field]: value },
      },
    }));
  };

  const toggleAmenity = (amenity) => {
    setDraft((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  const handleAddImages = (fileList) => {
    const added = Array.from(fileList || [])
      .filter((f) => f.type.startsWith('image/'))
      .map((file) => ({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        name: file.name,
        url: URL.createObjectURL(file),
      }));
    if (added.length > 0) {
      setDraft((prev) => ({ ...prev, gallery: [...prev.gallery, ...added] }));
    }
  };

  const handleRemoveImage = (id) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((img) => img.id !== id),
    }));
  };

  const handleEdit = () => {
    setDraft(savedProfile);
    setSavedBanner(false);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(savedProfile);
    setIsEditing(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSavedProfile(draft);
    setIsEditing(false);
    setSavedBanner(true);
  };

  const current = isEditing ? draft : savedProfile;

  const inputClass =
    'w-full rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] bg-white focus:outline-none focus:border-[#1769D2] focus:ring-2 focus:ring-[#1769D2]/15 disabled:bg-[#F0F6FF]/50 disabled:text-[#10233F]/80 transition-all';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Service Center Profile
            </h2>
            <p className="text-xs text-[#10233F]/65">
              Manage your center details, opening hours, gallery, and amenities.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {!isEditing ? (
            <button
              type="button"
              onClick={handleEdit}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
            >
              <Pencil className="w-4 h-4" />
              Edit Profile
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl border border-[#10233F]/20 text-sm font-medium text-[#10233F] hover:bg-[#F0F6FF] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>

      {savedBanner && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Service center profile updated successfully.</span>
        </div>
      )}

      {/* Basic Details */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
          Basic Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#10233F] mb-1.5">
              Center Name
            </label>
            <input
              name="centerName"
              type="text"
              value={current.centerName}
              onChange={handleFieldChange}
              disabled={!isEditing}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#10233F] mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#1769D2]" /> Phone
              </span>
            </label>
            <input
              name="phone"
              type="tel"
              value={current.phone}
              onChange={handleFieldChange}
              disabled={!isEditing}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#10233F] mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#1769D2]" /> Email
              </span>
            </label>
            <input
              name="email"
              type="email"
              value={current.email}
              onChange={handleFieldChange}
              disabled={!isEditing}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#10233F] mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#1769D2]" /> Address
              </span>
            </label>
            <input
              name="address"
              type="text"
              value={current.address}
              onChange={handleFieldChange}
              disabled={!isEditing}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#10233F] mb-1.5">
            Description
          </label>
          <textarea
            name="description"
            rows={3}
            value={current.description}
            onChange={handleFieldChange}
            disabled={!isEditing}
            className={inputClass}
          />
        </div>
      </div>

      {/* Opening Hours (All 7 Days) */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#1769D2]" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
            Opening Hours
          </h3>
        </div>

        <div className="divide-y divide-[#1769D2]/10">
          {DAYS.map((day) => {
            const slot = current.hours[day];
            return (
              <div
                key={day}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center justify-between sm:w-44">
                  <span className="text-sm font-medium text-[#10233F]">
                    {day}
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#10233F]/70">
                    <input
                      type="checkbox"
                      checked={!slot.closed}
                      disabled={!isEditing}
                      onChange={(e) =>
                        handleHourChange(day, 'closed', !e.target.checked)
                      }
                      className="rounded border-[#1769D2]/30 text-[#1769D2] focus:ring-[#1769D2]"
                    />
                    Open
                  </label>
                </div>

                {slot.closed ? (
                  <span className="text-xs font-medium text-red-600">
                    Closed
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={slot.open}
                      disabled={!isEditing}
                      onChange={(e) =>
                        handleHourChange(day, 'open', e.target.value)
                      }
                      className="rounded-lg border border-[#1769D2]/20 px-2.5 py-1.5 text-xs text-[#10233F] disabled:bg-[#F0F6FF]/50"
                    />
                    <span className="text-xs text-[#10233F]/60">to</span>
                    <input
                      type="time"
                      value={slot.close}
                      disabled={!isEditing}
                      onChange={(e) =>
                        handleHourChange(day, 'close', e.target.value)
                      }
                      className="rounded-lg border border-[#1769D2]/20 px-2.5 py-1.5 text-xs text-[#10233F] disabled:bg-[#F0F6FF]/50"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Image Gallery */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
            Service Center Gallery
          </h3>
          {isEditing && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0F6FF] text-[#1769D2] text-xs font-medium hover:bg-[#1769D2] hover:text-white transition-colors"
            >
              <ImagePlus className="w-4 h-4" />
              Add Photos
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => handleAddImages(e.target.files)}
          />
        </div>

        {current.gallery.length === 0 ? (
          <p className="text-sm text-[#10233F]/60">
            No photos uploaded yet. {isEditing && 'Click "Add Photos" to preview images.'}
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {current.gallery.map((img) => (
              <div
                key={img.id}
                className="relative group rounded-xl overflow-hidden border border-[#1769D2]/15 aspect-video bg-[#F0F6FF]"
              >
                <img
                  src={img.url}
                  alt={img.name}
                  className="w-full h-full object-cover"
                />
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.id)}
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-[#10233F]/80 text-white hover:bg-red-600 transition-colors"
                    aria-label={`Remove ${img.name}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Amenities */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
          Amenities
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {AMENITY_OPTIONS.map((amenity) => {
            const checked = current.amenities.includes(amenity);
            return (
              <label
                key={amenity}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm transition-colors ${
                  checked
                    ? 'border-[#1769D2]/40 bg-[#F0F6FF]/60 text-[#10233F]'
                    : 'border-[#1769D2]/15 text-[#10233F]/80'
                } ${isEditing ? 'cursor-pointer hover:border-[#1769D2]' : 'cursor-default'}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!isEditing}
                  onChange={() => toggleAmenity(amenity)}
                  className="rounded border-[#1769D2]/30 text-[#1769D2] focus:ring-[#1769D2]"
                />
                <span>{amenity}</span>
              </label>
            );
          })}
        </div>
      </div>
    </form>
  );
}
