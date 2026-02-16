import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Upload, X, Check, Building, DollarSign, Sparkles, Image, ClipboardCheck,
} from 'lucide-react';
import api from '@/lib/api';
import { cn, formatPrice } from '@/lib/utils';
import { PROPERTY_TYPES } from '@/lib/constants';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

const STEPS = [
  { label: 'Basic Info', icon: Building },
  { label: 'Pricing', icon: DollarSign },
  { label: 'Amenities', icon: Sparkles },
  { label: 'Photos', icon: Image },
  { label: 'Review', icon: ClipboardCheck },
];

export default function AddPropertyPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [cities, setCities] = useState<any[]>([]);
  const [amenities, setAmenities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [createdPropertyId, setCreatedPropertyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Step 1: Basic info
  const [basic, setBasic] = useState({
    title: '',
    description: '',
    cityId: '',
    address: '',
    propertyType: 'APARTMENT',
    rooms: 1,
    bathrooms: 1,
    maxGuests: 2,
    areaSquareMeters: 0,
  });

  // Step 2: Pricing
  const [pricing, setPricing] = useState({
    pricePerNight: 0,
    pricePerWeek: 0,
    pricePerMonth: 0,
    cleaningFee: 0,
  });

  // Step 3: Amenities
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  // Step 4: Photos
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/properties/cities').catch(() => ({ data: { data: [] } })),
      api.get('/properties/amenities').catch(() => ({ data: { data: [] } })),
    ])
      .then(([citiesRes, amenitiesRes]) => {
        setCities(citiesRes.data.data || []);
        setAmenities(amenitiesRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleBasicChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setBasic({ ...basic, [name]: type === 'number' ? Number(value) : value });
  };

  const handlePricingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPricing({ ...pricing, [name]: Number(value) });
  };

  const toggleAmenity = (amenityId: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenityId) ? prev.filter((a) => a !== amenityId) : [...prev, amenityId]
    );
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setPhotos((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
    setPhotos((prev) => [...prev, ...files]);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const canProceed = () => {
    switch (step) {
      case 0:
        return basic.title && basic.description && basic.cityId && basic.address && basic.propertyType;
      case 1:
        return pricing.pricePerNight > 0;
      case 2:
        return true;
      case 3:
        return true;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');

    try {
      // 1. Create property — map cityId to city name
      const cityName = cities.find((c: any) => c.id === basic.cityId)?.name || basic.cityId;
      const { cityId, ...basicRest } = basic;
      const { data: propData } = await api.post('/properties', {
        ...basicRest,
        city: cityName,
        ...pricing,
        amenityIds: selectedAmenities,
      });
      const propertyId = propData.data.id;
      setCreatedPropertyId(propertyId);

      // 2. Upload photos
      if (photos.length > 0) {
        setUploadingPhotos(true);
        const formData = new FormData();
        for (const photo of photos) {
          formData.append('images', photo);
        }
        await api.post(`/properties/${propertyId}/photos`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setUploadingPhotos(false);
      }

      // 3. Submit for approval
      await api.post(`/properties/${propertyId}/submit`);

      navigate('/landlord/properties');
    } catch (err: any) {
      const data = err.response?.data;
      if (data?.errors?.length) {
        const details = data.errors.map((e: any) => `${e.field}: ${e.message}`).join('; ');
        setError(`${data.message}: ${details}`);
      } else {
        setError(data?.message || 'Failed to create property. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const selectedCity = cities.find((c: any) => c.id === basic.cityId);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Add New Property</h1>
      <p className="text-muted-foreground mb-8">Fill in the details to list your property on Kvartirant.</p>

      {/* Step Indicator */}
      <div className="flex items-center mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, i) => {
          const StepIcon = s.icon;
          return (
            <div key={i} className="flex items-center">
              <button
                onClick={() => i < step && setStep(i)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
                  i === step
                    ? 'bg-primary text-primary-foreground'
                    : i < step
                    ? 'bg-green-100 text-green-700 cursor-pointer'
                    : 'bg-secondary text-muted-foreground'
                )}
              >
                {i < step ? <Check className="h-4 w-4" /> : <StepIcon className="h-4 w-4" />}
                <span className="hidden sm:inline">{s.label}</span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={cn('w-8 h-0.5 mx-1', i < step ? 'bg-green-300' : 'bg-border')} />
              )}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      {/* Step 1: Basic Info */}
      {step === 0 && (
        <div className="bg-white rounded-2xl border border-border/60 p-6 sm:p-8 space-y-6 shadow-sm">
          <h2 className="font-semibold text-lg">Basic Information</h2>

          <div>
            <label className="block text-sm font-medium mb-1.5">Title</label>
            <input
              type="text"
              name="title"
              value={basic.title}
              onChange={handleBasicChange}
              placeholder="e.g., Cozy Apartment in Tashkent Center"
              className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea
              name="description"
              value={basic.description}
              onChange={handleBasicChange}
              rows={4}
              placeholder="Describe your property..."
              className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1.5">City</label>
              <select
                name="cityId"
                value={basic.cityId}
                onChange={handleBasicChange}
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select a city</option>
                {cities.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Address</label>
              <input
                type="text"
                name="address"
                value={basic.address}
                onChange={handleBasicChange}
                placeholder="Street address"
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Property Type</label>
            <select
              name="propertyType"
              value={basic.propertyType}
              onChange={handleBasicChange}
              className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Rooms</label>
              <input
                type="number"
                name="rooms"
                value={basic.rooms}
                onChange={handleBasicChange}
                min={1}
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Bathrooms</label>
              <input
                type="number"
                name="bathrooms"
                value={basic.bathrooms}
                onChange={handleBasicChange}
                min={1}
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Max Guests</label>
              <input
                type="number"
                name="maxGuests"
                value={basic.maxGuests}
                onChange={handleBasicChange}
                min={1}
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Area (m2)</label>
              <input
                type="number"
                name="areaSquareMeters"
                value={basic.areaSquareMeters}
                onChange={handleBasicChange}
                min={0}
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Pricing */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-border/60 p-6 sm:p-8 space-y-6 shadow-sm">
          <h2 className="font-semibold text-lg">Pricing</h2>
          <p className="text-sm text-muted-foreground">Set your prices in UZS. Only nightly price is required.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-1.5">Price per Night (UZS) *</label>
              <input
                type="number"
                name="pricePerNight"
                value={pricing.pricePerNight || ''}
                onChange={handlePricingChange}
                min={0}
                placeholder="e.g., 300000"
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Price per Week (UZS)</label>
              <input
                type="number"
                name="pricePerWeek"
                value={pricing.pricePerWeek || ''}
                onChange={handlePricingChange}
                min={0}
                placeholder="Optional"
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Price per Month (UZS)</label>
              <input
                type="number"
                name="pricePerMonth"
                value={pricing.pricePerMonth || ''}
                onChange={handlePricingChange}
                min={0}
                placeholder="Optional"
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Cleaning Fee (UZS)</label>
              <input
                type="number"
                name="cleaningFee"
                value={pricing.cleaningFee || ''}
                onChange={handlePricingChange}
                min={0}
                placeholder="Optional"
                className="w-full px-3 py-2 border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Amenities */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-border/60 p-6 sm:p-8 space-y-6 shadow-sm">
          <h2 className="font-semibold text-lg">Amenities</h2>
          <p className="text-sm text-muted-foreground">Select the amenities available at your property.</p>

          {amenities.length === 0 ? (
            <p className="text-sm text-muted-foreground">No amenities available.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {amenities.map((amenity: any) => (
                <button
                  key={amenity.id}
                  type="button"
                  onClick={() => toggleAmenity(amenity.id)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm transition-colors text-left',
                    selectedAmenities.includes(amenity.id)
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border hover:border-primary/30'
                  )}
                >
                  {selectedAmenities.includes(amenity.id) && <Check className="h-4 w-4 flex-shrink-0" />}
                  <span className="truncate">{amenity.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 4: Photos */}
      {step === 3 && (
        <div className="bg-white rounded-2xl border border-border/60 p-6 sm:p-8 space-y-6 shadow-sm">
          <h2 className="font-semibold text-lg">Photos</h2>
          <p className="text-sm text-muted-foreground">Upload photos of your property. The first photo will be the main image.</p>

          {/* Drag & Drop Area */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 transition-colors"
          >
            <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-2">
              Drag and drop photos here, or click to select
            </p>
            <label className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium cursor-pointer hover:bg-primary/90 transition-colors">
              Select Photos
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </label>
          </div>

          {/* Preview Grid */}
          {photoPreviews.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {photoPreviews.map((preview, i) => (
                <div key={i} className="relative aspect-[4/3] rounded-lg overflow-hidden group">
                  <img src={preview} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                  {i === 0 && (
                    <span className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded">
                      Main
                    </span>
                  )}
                  <button
                    onClick={() => removePhoto(i)}
                    className="absolute top-2 right-2 p-1 bg-white/90 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 5: Review & Submit */}
      {step === 4 && (
        <div className="bg-white rounded-xl border border-border p-6 space-y-6">
          <h2 className="font-semibold text-lg">Review & Submit</h2>
          <p className="text-sm text-muted-foreground">Review your listing details before submitting for approval.</p>

          {/* Summary */}
          <div className="space-y-4">
            <div className="bg-slate-50 rounded-xl p-5 border border-border/40">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Basic Info</h3>
              <p className="font-semibold">{basic.title || 'Untitled'}</p>
              <p className="text-sm text-muted-foreground mt-1">{basic.description}</p>
              <div className="flex flex-wrap gap-4 mt-2 text-sm">
                <span>City: {selectedCity?.name || '-'}</span>
                <span>Type: {PROPERTY_TYPES.find((t) => t.value === basic.propertyType)?.label}</span>
                <span>{basic.rooms} rooms</span>
                <span>{basic.bathrooms} bathrooms</span>
                <span>{basic.maxGuests} guests</span>
                {basic.areaSquareMeters > 0 && <span>{basic.areaSquareMeters} m2</span>}
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-5 border border-border/40">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Pricing</h3>
              <div className="flex flex-wrap gap-4 text-sm">
                <span>Per Night: {formatPrice(pricing.pricePerNight)}</span>
                {pricing.pricePerWeek > 0 && <span>Per Week: {formatPrice(pricing.pricePerWeek)}</span>}
                {pricing.pricePerMonth > 0 && <span>Per Month: {formatPrice(pricing.pricePerMonth)}</span>}
                {pricing.cleaningFee > 0 && <span>Cleaning: {formatPrice(pricing.cleaningFee)}</span>}
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-5 border border-border/40">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Amenities</h3>
              {selectedAmenities.length === 0 ? (
                <p className="text-sm text-muted-foreground">None selected</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedAmenities.map((id) => {
                    const amenity = amenities.find((a: any) => a.id === id);
                    return (
                      <span key={id} className="bg-primary/10 text-primary text-xs px-2 py-1 rounded">
                        {amenity?.name || id}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-slate-50 rounded-xl p-5 border border-border/40">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Photos</h3>
              {photos.length === 0 ? (
                <p className="text-sm text-muted-foreground">No photos uploaded</p>
              ) : (
                <div className="flex gap-2 overflow-x-auto">
                  {photoPreviews.map((preview, i) => (
                    <img
                      key={i}
                      src={preview}
                      alt={`Photo ${i + 1}`}
                      className="w-20 h-16 rounded object-cover flex-shrink-0"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-6">
        <button
          onClick={() => step > 0 && setStep(step - 1)}
          disabled={step === 0}
          className="flex items-center gap-2 px-5 py-2.5 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm font-medium disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            onClick={() => canProceed() && setStep(step + 1)}
            disabled={!canProceed()}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium disabled:opacity-50"
          >
            Next
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium disabled:opacity-50"
          >
            {submitting
              ? uploadingPhotos
                ? 'Uploading photos...'
                : 'Creating...'
              : 'Submit for Approval'}
          </button>
        )}
      </div>
    </div>
  );
}
