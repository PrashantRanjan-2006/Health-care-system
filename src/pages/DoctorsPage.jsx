import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Star, Heart, Stethoscope, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BookingModal } from '../components/BookingModal';
import { SkeletonCard } from '../components/SkeletonCard';

export function DoctorsPage() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState(searchParams.get('specialization') || '');
  const [location, setLocation] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [minExperience, setMinExperience] = useState('');
  const [availableToday, setAvailableToday] = useState(false);

  const [selectedProfile, setSelectedProfile] = useState(null);
  const [bookingDoctor, setBookingDoctor] = useState(null);

  const { user, isAuthenticated, refreshProfile } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/departments').then((res) => setDepartments(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (specialization) params.set('specialization', specialization);
        if (location) params.set('location', location);
        if (maxFee) params.set('maxFee', maxFee);
        if (minExperience) params.set('minExperience', minExperience);
        if (availableToday) params.set('availableToday', 'true');

        const { data } = await api.get(`/doctors?${params.toString()}`);
        setDoctors(data.data || []);
      } catch {
        showToast('Unable to load doctors list.', 'error');
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchDoctors, 200);
    return () => clearTimeout(timer);
  }, [search, specialization, location, maxFee, minExperience, availableToday, showToast]);

  const toggleFavorite = async (doctorId) => {
    if (!isAuthenticated) {
      showToast('Log in to save favorite doctors.', 'info');
      return;
    }
    try {
      await api.patch('/users/profile', { favoriteDoctorId: doctorId });
      await refreshProfile();
      showToast('Updated favorite doctors.', 'success');
    } catch {
      showToast('Failed to update favorites.', 'error');
    }
  };

  const favoriteIds = new Set((user?.favoriteDoctors || []).map((f) => (typeof f === 'string' ? f : f._id)));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Find a Doctor</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Search verified specialists by name, department, city, consultation fee, and experience.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="lg:col-span-2 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctor name or specialty..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>

        <select
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          aria-label="Filter by specialization"
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="">All Specialties</option>
          {departments.map((d) => (
            <option key={d._id} value={d.name}>{d.name}</option>
          ))}
        </select>

        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          aria-label="Filter by city"
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="">All Cities</option>
          {['Hyderabad', 'Bengaluru', 'Mumbai', 'Chennai'].map((city) => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>

        <select
          value={maxFee}
          onChange={(e) => setMaxFee(e.target.value)}
          aria-label="Filter by maximum fee"
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="">Any Fee</option>
          <option value="500">Up to ₹500</option>
          <option value="700">Up to ₹700</option>
          <option value="900">Up to ₹900</option>
        </select>

        <div className="flex items-center gap-2">
          <select
            value={minExperience}
            onChange={(e) => setMinExperience(e.target.value)}
            aria-label="Filter by experience"
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="">Any Exp</option>
            <option value="5">5+ yrs</option>
            <option value="10">10+ yrs</option>
          </select>
          <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={availableToday}
              onChange={(e) => setAvailableToday(e.target.checked)}
              className="rounded border-slate-300 text-[#2563EB]"
            />
            Today
          </label>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : doctors.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-2">
          <Stethoscope className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="font-bold text-slate-900 dark:text-white">No doctors match your filters</h3>
          <p className="text-sm text-slate-500">Try clearing one or more filters to see all specialists.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doc) => {
            const isFav = favoriteIds.has(doc._id);
            return (
              <div key={doc._id} className="card-surface p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-4">
                    <img
                      src={doc.user?.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80'}
                      alt={doc.user?.name}
                      className="h-16 w-16 rounded-2xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-[#2563EB]">
                          {doc.specialization}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(doc._id)}
                          aria-label="Toggle favorite doctor"
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Heart className={`h-4 w-4 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                        </button>
                      </div>
                      <h3 className="font-bold text-slate-900 dark:text-white mt-1 truncate">
                        {doc.user?.name}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">{doc.qualifications}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center rounded-xl bg-slate-50 dark:bg-slate-900 p-2.5 text-xs">
                    <div>
                      <p className="text-slate-400">Exp</p>
                      <p className="font-bold text-slate-800 dark:text-slate-200">{doc.experienceYears} yrs</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Fee</p>
                      <p className="font-bold text-slate-800 dark:text-slate-200">₹{doc.consultationFee}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Rating</p>
                      <p className="font-bold text-amber-500 inline-flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-amber-400" /> {doc.rating}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {doc.location}
                    </span>
                    <span className={doc.isAvailableToday ? 'text-[#16A34A] font-semibold' : 'text-slate-400'}>
                      {doc.isAvailableToday ? '● Available Today' : 'Schedule Only'}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProfile(doc)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-[#2563EB]"
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingDoctor(doc)}
                    className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Doctor Profile Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={selectedProfile.user?.avatar}
                  alt={selectedProfile.user?.name}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {selectedProfile.user?.name}
                  </h2>
                  <p className="text-xs text-[#2563EB] font-semibold">
                    {selectedProfile.specialization} • {selectedProfile.qualifications}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedProfile(null)} aria-label="Close">
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedProfile.bio}
            </p>
            <div className="text-xs space-y-1 text-slate-500">
              <p><strong>Hospital:</strong> {selectedProfile.hospital?.name || 'HealthCare+ Partner'}</p>
              <p><strong>Languages:</strong> {(selectedProfile.languages || ['English']).join(', ')}</p>
              <p><strong>Consultation Fee:</strong> ₹{selectedProfile.consultationFee}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setBookingDoctor(selectedProfile);
                setSelectedProfile(null);
              }}
              className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold"
            >
              Book Appointment
            </button>
          </div>
        </div>
      )}

      <BookingModal
        doctor={bookingDoctor}
        isOpen={Boolean(bookingDoctor)}
        onClose={() => setBookingDoctor(null)}
      />
    </div>
  );
}
