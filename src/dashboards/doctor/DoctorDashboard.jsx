import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Pill,
  Clock,
  Bell,
  UserCog,
  Check,
  X,
  Plus,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';

export function DoctorDashboard() {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();

  const [tab, setTab] = useState('overview');
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [rxForm, setRxForm] = useState({
    patientId: '',
    diagnosis: '',
    advice: '',
    followUpDate: '',
    medications: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
  });
  const [notesDraft, setNotesDraft] = useState({});
  const [isAvailableToday, setIsAvailableToday] = useState(profile?.isAvailableToday ?? true);
  const [bioDraft, setBioDraft] = useState(profile?.bio || '');
  const [feeDraft, setFeeDraft] = useState(profile?.consultationFee || 500);

  const loadData = useCallback(async () => {
    try {
      const [aptRes, patRes, rxRes, notifRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/patients'),
        api.get('/prescriptions'),
        api.get('/notifications'),
      ]);
      const aptList = aptRes.data.data || [];
      setAppointments(aptList);
      setPatients(patRes.data.data || []);
      setPrescriptions(rxRes.data.data || []);
      setNotifications(notifRes.data.data || []);
      setUnreadCount(notifRes.data.unreadCount || 0);
      if (patRes.data.data?.length > 0 && !rxForm.patientId) {
        setRxForm((prev) => ({ ...prev, patientId: patRes.data.data[0].user?._id || '' }));
      }
    } catch {
      showToast('Failed to load doctor dashboard.', 'error');
    }
  }, [rxForm.patientId, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateAppointmentStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}`, {
        status,
        consultationNotes: notesDraft[id],
      });
      showToast(`Appointment ${status}.`, 'success');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    try {
      await api.post('/prescriptions', rxForm);
      showToast('Prescription issued successfully!', 'success');
      setRxForm({
        patientId: patients[0]?.user?._id || '',
        diagnosis: '',
        advice: '',
        followUpDate: '',
        medications: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }],
      });
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not issue prescription.', 'error');
    }
  };

  const handleToggleAvailability = async () => {
    if (!profile?._id) return;
    try {
      const next = !isAvailableToday;
      await api.patch(`/doctors/${profile._id}/availability`, { isAvailableToday: next });
      setIsAvailableToday(next);
      showToast(`Availability set to ${next ? 'Available Today' : 'Schedule Only'}.`, 'success');
    } catch {
      showToast('Failed to update availability.', 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/users/profile', {
        doctorProfile: { bio: bioDraft, consultationFee: Number(feeDraft) },
      });
      await refreshProfile();
      showToast('Doctor profile updated.', 'success');
    } catch {
      showToast('Failed to update profile.', 'error');
    }
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const todaysApts = appointments.filter((a) => a.date === todayStr);
  const pendingApts = appointments.filter((a) => a.status === 'pending');

  const chartData = ['pending', 'confirmed', 'completed', 'rejected'].map((st) => ({
    status: st,
    count: appointments.filter((a) => a.status === st).length,
  }));

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'patients', label: 'My Patients', icon: Users },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
    { id: 'availability', label: 'Availability', icon: Clock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'settings', label: 'Profile Settings', icon: UserCog },
  ];

  return (
    <DashboardLayout
      title={t('dashboard.doctorTitle')}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      unreadCount={unreadCount}
    >
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="card-surface p-6 bg-gradient-to-r from-[#2563EB] to-[#14B8A6] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">{user?.name}</h2>
              <p className="text-sm opacity-90">{profile?.specialization} • {profile?.qualifications}</p>
            </div>
            <button
              type="button"
              onClick={handleToggleAvailability}
              className="px-4 py-2 rounded-xl bg-white text-[#2563EB] text-sm font-semibold w-fit"
            >
              {isAvailableToday ? '● Available Today' : '○ Schedule Only'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Authorized Patients', value: patients.length, color: 'text-[#2563EB]' },
              { label: "Today's Appointments", value: todaysApts.length, color: 'text-[#14B8A6]' },
              { label: 'Pending Requests', value: pendingApts.length, color: 'text-amber-500' },
              { label: 'Issued Prescriptions', value: prescriptions.length, color: 'text-[#16A34A]' },
            ].map((s) => (
              <div key={s.label} className="card-surface p-5">
                <p className="text-xs font-semibold text-slate-500 uppercase">{s.label}</p>
                <p className={`text-3xl font-extrabold mt-2 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="card-surface p-5">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4">Consultation Analytics</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#14B8A6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Appointment Requests &amp; Schedule</h2>
          {appointments.map((apt) => (
            <div key={apt._id} className="card-surface p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-xs text-[#2563EB] font-bold">{apt.appointmentCode}</span>
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    {apt.patient?.name} • {apt.date} at {apt.timeSlot}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Mode: {apt.type} • Symptoms: {apt.symptoms || 'None listed'}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold capitalize bg-slate-100 dark:bg-slate-800 w-fit">
                  {apt.status}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Add consultation notes..."
                  value={notesDraft[apt._id] ?? apt.consultationNotes ?? ''}
                  onChange={(e) => setNotesDraft({ ...notesDraft, [apt._id]: e.target.value })}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs"
                />
                {apt.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(apt._id, 'confirmed')}
                      className="px-3.5 py-1.5 rounded-xl bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Check className="h-3.5 w-3.5" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(apt._id, 'rejected')}
                      className="px-3.5 py-1.5 rounded-xl bg-[#DC2626] text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  </>
                )}
                {apt.status === 'confirmed' && (
                  <button
                    type="button"
                    onClick={() => updateAppointmentStatus(apt._id, 'completed')}
                    className="px-3.5 py-1.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'patients' && (
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Authorized Patients ({patients.length})
          </h2>
          <p className="text-xs text-slate-500">
            Privacy rule: You can only view medical profiles for patients with an active or completed consultation with you.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {patients.map((p) => (
              <div key={p._id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                <h3 className="font-bold text-slate-900 dark:text-white">{p.user?.name}</h3>
                <p className="text-xs text-slate-500">{p.user?.email} • {p.user?.phone}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Blood Group: <strong>{p.bloodGroup}</strong> • Allergies: {(p.allergies || []).join(', ') || 'None'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleCreatePrescription} className="card-surface p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Issue New Prescription</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Select Patient</label>
              <select
                required
                value={rxForm.patientId}
                onChange={(e) => setRxForm({ ...rxForm, patientId: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="">Choose patient...</option>
                {patients.map((p) => (
                  <option key={p._id} value={p.user?._id}>{p.user?.name}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Diagnosis"
              value={rxForm.diagnosis}
              onChange={(e) => setRxForm({ ...rxForm, diagnosis: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Medications</span>
                <button
                  type="button"
                  onClick={() =>
                    setRxForm({
                      ...rxForm,
                      medications: [
                        ...rxForm.medications,
                        { name: '', dosage: '', frequency: '', duration: '', instructions: '' },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-[#2563EB] inline-flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Medication
                </button>
              </div>
              {rxForm.medications.map((med, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900">
                  <input
                    required
                    placeholder="Medicine Name"
                    value={med.name}
                    onChange={(e) => {
                      const meds = [...rxForm.medications];
                      meds[idx].name = e.target.value;
                      setRxForm({ ...rxForm, medications: meds });
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800"
                  />
                  <input
                    required
                    placeholder="Dosage (e.g., 500mg)"
                    value={med.dosage}
                    onChange={(e) => {
                      const meds = [...rxForm.medications];
                      meds[idx].dosage = e.target.value;
                      setRxForm({ ...rxForm, medications: meds });
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800"
                  />
                  <input
                    required
                    placeholder="Frequency (e.g., Twice daily)"
                    value={med.frequency}
                    onChange={(e) => {
                      const meds = [...rxForm.medications];
                      meds[idx].frequency = e.target.value;
                      setRxForm({ ...rxForm, medications: meds });
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800"
                  />
                  <input
                    required
                    placeholder="Duration (e.g., 5 days)"
                    value={med.duration}
                    onChange={(e) => {
                      const meds = [...rxForm.medications];
                      meds[idx].duration = e.target.value;
                      setRxForm({ ...rxForm, medications: meds });
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800"
                  />
                </div>
              ))}
            </div>

            <textarea
              rows={2}
              placeholder="Clinical advice..."
              value={rxForm.advice}
              onChange={(e) => setRxForm({ ...rxForm, advice: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold">
              Issue Prescription
            </button>
          </form>

          <div className="card-surface p-6 space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white">Recent Prescriptions Issued</h3>
            {prescriptions.map((rx) => (
              <div key={rx._id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                <p className="font-mono font-bold text-[#2563EB]">{rx.prescriptionCode}</p>
                <p className="font-semibold text-sm">{rx.patient?.name} — {rx.diagnosis}</p>
                <p className="text-slate-500">{rx.medications.length} medication(s)</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'availability' && (
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Availability &amp; Weekly Schedule</h2>
            <button
              type="button"
              onClick={handleToggleAvailability}
              className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                isAvailableToday ? 'bg-[#16A34A] text-white' : 'bg-slate-200 dark:bg-slate-800'
              }`}
            >
              {isAvailableToday ? 'Available Today: ON' : 'Available Today: OFF'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(profile?.availability || []).map((day) => (
              <div key={day.day} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="font-bold text-sm mb-2">{day.day}</p>
                <div className="flex flex-wrap gap-1.5">
                  {day.slots.map((s) => (
                    <span key={s} className="text-[11px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="card-surface p-6 space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Notifications</h2>
          {notifications.map((n) => (
            <div key={n._id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm">
              <p className="font-semibold">{n.title}</p>
              <p className="text-xs text-slate-500">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={handleSaveProfile} className="card-surface p-6 max-w-lg space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Doctor Profile Settings</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">Consultation Fee (₹)</label>
            <input
              type="number"
              value={feeDraft}
              onChange={(e) => setFeeDraft(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Clinical Bio</label>
            <textarea
              rows={4}
              value={bioDraft}
              onChange={(e) => setBioDraft(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold">
            Save Profile
          </button>
        </form>
      )}
    </DashboardLayout>
  );
}
