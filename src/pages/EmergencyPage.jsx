import { useEffect, useState } from 'react';
import { PhoneCall, AlertTriangle, Ambulance, MapPin } from 'lucide-react';
import { api } from '../services/api';

const EMERGENCY_NUM = import.meta.env.VITE_EMERGENCY_NUMBER || '112';
const AMBULANCE_NUM = import.meta.env.VITE_AMBULANCE_NUMBER || '108';
const HELPLINE_NUM = import.meta.env.VITE_HELPLINE_NUMBER || '+1-800-555-0199';

export function EmergencyPage() {
  const [hospitals, setHospitals] = useState([]);

  useEffect(() => {
    api
      .get('/hospitals?emergencyOnly=true')
      .then((res) => setHospitals(res.data.data || []))
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="h-12 w-12 rounded-2xl bg-[#DC2626] text-white flex items-center justify-center shrink-0">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#DC2626] dark:text-red-400">
            Emergency Assistance &amp; Helplines
          </h1>
          <p className="text-sm text-red-900 dark:text-red-200">
            <strong>Important:</strong> In any urgent or life-threatening medical situation, contact
            your local emergency services directly. This web application does not dispatch ambulances automatically.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a
          href={`tel:${EMERGENCY_NUM}`}
          className="card-surface p-6 border-red-200 dark:border-red-900/50 hover:border-[#DC2626] transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">National Emergency</p>
            <p className="text-3xl font-extrabold text-[#DC2626] mt-1">{EMERGENCY_NUM}</p>
            <p className="text-xs text-slate-500 mt-1">Tap to call directly</p>
          </div>
          <PhoneCall className="h-8 w-8 text-[#DC2626]" />
        </a>

        <a
          href={`tel:${AMBULANCE_NUM}`}
          className="card-surface p-6 hover:border-[#2563EB] transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Ambulance Helpline</p>
            <p className="text-3xl font-extrabold text-[#2563EB] mt-1">{AMBULANCE_NUM}</p>
            <p className="text-xs text-slate-500 mt-1">Tap to call ambulance</p>
          </div>
          <Ambulance className="h-8 w-8 text-[#2563EB]" />
        </a>

        <a
          href={`tel:${HELPLINE_NUM}`}
          className="card-surface p-6 hover:border-[#14B8A6] transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">24/7 Care Desk (Demo)</p>
            <p className="text-2xl font-extrabold text-[#14B8A6] mt-1">{HELPLINE_NUM}</p>
            <p className="text-xs text-slate-500 mt-1">Configurable support line</p>
          </div>
          <PhoneCall className="h-8 w-8 text-[#14B8A6]" />
        </a>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Nearby Emergency Departments (Demo Directory)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hospitals.map((h) => (
            <div key={h._id} className="card-surface p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">{h.name}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {h.address}, {h.city}
                </p>
              </div>
              <a
                href={`tel:${h.emergencyPhone || h.phone}`}
                className="px-4 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-semibold hover:bg-red-700 shrink-0 inline-flex items-center gap-1.5"
              >
                <PhoneCall className="h-3.5 w-3.5" /> Call ER
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
