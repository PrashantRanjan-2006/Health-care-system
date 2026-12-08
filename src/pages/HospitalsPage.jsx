import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Phone, Search, LocateFixed, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

// Fix default Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 11);
    }
  }, [center, map]);
  return null;
}

export function HospitalsPage() {
  const [hospitals, setHospitals] = useState([]);
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const [mapCenter, setMapCenter] = useState([17.424, 78.42]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchHospitals = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (city) params.set('city', city);
        if (search) params.set('search', search);
        if (emergencyOnly) params.set('emergencyOnly', 'true');
        const { data } = await api.get(`/hospitals?${params.toString()}`);
        const list = data.data || [];
        setHospitals(list);
        if (list.length > 0 && !userCoords) {
          setMapCenter([list[0].coordinates.lat, list[0].coordinates.lng]);
        }
      } catch {
        showToast('Could not load hospitals.', 'error');
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchHospitals, 200);
    return () => clearTimeout(timer);
  }, [city, search, emergencyOnly, userCoords, showToast]);

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      showToast('Browser geolocation is not supported. Use the city filter instead.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setUserCoords(coords);
        setMapCenter(coords);
        showToast('Location updated on map.', 'success');
      },
      () => {
        showToast('Location permission denied. You can filter hospitals by city manually.', 'info');
      }
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Hospital Locator</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Interactive OpenStreetMap directory. Entries marked &ldquo;Demo&rdquo; are fictional demonstration hospitals.
          </p>
        </div>
        <button
          type="button"
          onClick={requestUserLocation}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 shrink-0"
        >
          <LocateFixed className="h-4 w-4" /> Use My Location
        </button>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hospital name or department..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
          />
        </div>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          aria-label="Filter by city"
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
        >
          <option value="">All Cities (Manual Selection)</option>
          {['Hyderabad', 'Bengaluru', 'Mumbai', 'Chennai'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm font-medium px-2 cursor-pointer">
          <input
            type="checkbox"
            checked={emergencyOnly}
            onChange={(e) => setEmergencyOnly(e.target.checked)}
            className="rounded text-[#DC2626]"
          />
          24/7 Emergency Department Only
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface overflow-hidden h-[460px]">
          <MapContainer center={mapCenter} zoom={11} className="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <RecenterMap center={mapCenter} />
            {userCoords && (
              <Marker position={userCoords}>
                <Popup>Your Current Location</Popup>
              </Marker>
            )}
            {hospitals.map((h) => (
              <Marker key={h._id} position={[h.coordinates.lat, h.coordinates.lng]}>
                <Popup>
                  <div className="space-y-1 text-xs">
                    <p className="font-bold">{h.name}</p>
                    <p>{h.address}, {h.city}</p>
                    <p>Phone: {h.phone}</p>
                    <a
                      href={`https://www.openstreetmap.org/directions?to=${h.coordinates.lat},${h.coordinates.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 underline font-semibold inline-block"
                    >
                      Get Directions →
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        <div className="lg:col-span-5 space-y-3 max-h-[460px] overflow-y-auto pr-1">
          {loading ? (
            <p className="text-sm text-slate-500">Loading hospitals...</p>
          ) : hospitals.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              <AlertCircle className="h-8 w-8 mx-auto mb-2 text-slate-400" />
              No hospitals found for this filter.
            </div>
          ) : (
            hospitals.map((h) => (
              <div
                key={h._id}
                onClick={() => setMapCenter([h.coordinates.lat, h.coordinates.lng])}
                className="card-surface p-4 cursor-pointer hover:border-[#2563EB] transition-colors space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{h.name}</h3>
                  {h.isDemoData && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 shrink-0">
                      Demo Data
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" /> {h.address}, {h.city}, {h.state}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {h.departments.slice(0, 4).map((d) => (
                    <span key={d} className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {d}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <a href={`tel:${h.phone}`} className="inline-flex items-center gap-1 text-[#2563EB] font-semibold">
                    <Phone className="h-3.5 w-3.5" /> {h.phone}
                  </a>
                  <a
                    href={`https://www.openstreetmap.org/directions?to=${h.coordinates.lat},${h.coordinates.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#14B8A6] font-semibold hover:underline"
                  >
                    <Navigation className="h-3.5 w-3.5" /> Directions
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
