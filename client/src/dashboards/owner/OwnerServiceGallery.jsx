import { useState, useRef } from 'react';
import { ImagePlus, Trash2, Images } from 'lucide-react';

export default function OwnerServiceGallery() {
  const [images, setImages] = useState([]);
  const [title, setTitle] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length === 0) return;

    const next = files.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      title: title.trim() || file.name.replace(/\.[^/.]+$/, ''),
      url: URL.createObjectURL(file),
    }));

    setImages((prev) => [...next, ...prev]);
    setTitle('');
    e.target.value = '';
  };

  const handleRemove = (id) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target?.url) URL.revokeObjectURL(target.url);
      return prev.filter((img) => img.id !== id);
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Images className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Service Image Gallery
            </h2>
            <p className="text-xs text-[#10233F]/65">
              {images.length} {images.length === 1 ? 'image' : 'images'} uploaded
            </p>
          </div>
        </div>
      </div>

      {/* Upload Bar */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Image title (optional)..."
          className="flex-1 rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
        />
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
        >
          <ImagePlus className="w-4 h-4" />
          Upload Image
        </button>
      </div>

      {/* Responsive Grid */}
      {images.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-10 text-center">
          <Images className="w-8 h-8 mx-auto text-[#1769D2]/50 mb-2" />
          <p className="text-sm font-medium text-[#10233F]">
            No service images yet
          </p>
          <p className="text-xs text-[#10233F]/60 mt-1">
            Add a title and upload images to preview them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="bg-white rounded-xl border border-[#1769D2]/15 overflow-hidden shadow-xs"
            >
              <div className="aspect-video bg-[#F0F6FF]">
                <img
                  src={img.url}
                  alt={img.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-[#10233F] truncate">
                  {img.title}
                </p>
                <button
                  type="button"
                  onClick={() => handleRemove(img.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 shrink-0"
                  aria-label={`Remove ${img.title}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
