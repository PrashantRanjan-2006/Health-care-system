import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  FileText,
  Pill,
  Heart,
  Bell,
  UserCog,
  Download,
  Plus,
  MapPin,
  Search,
  XCircle,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { downloadMedicalRecordPdf, downloadPrescriptionPdf } from '../../utils/pdfGenerator';
import { BookingModal } from '../../components/BookingModal';

export function PatientDashboard() {
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();

  const [tab, setTab] = useState('overview');
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [recordSearch, setRecordSearch] = useState('');
  const [newRecord, setNewRecord] = useState({ title: '', recordType: 'Lab Report', description: '', file: null });
  const [uploadingRecord, setUploadingRecord] = useState(false);

  const [settingsForm, setSettingsForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bloodGroup: profile?.bloodGroup || 'O+',
    allergies: (profile?.allergies || []).join(', '),
    emergencyName: profile?.emergencyContact?.name || '',
    emergencyPhone: profile?.emergencyContact?.phone || '',
  });

  const [bookingDoctor, setBookingDoctor] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [aptRes, recRes, rxRes, notifRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/medical-records'),
        api.get('/prescriptions'),
        api.get('/notifications'),
      ]);
      setAppointments(aptRes.data.data || []);
      setRecords(recRes.data.data || []);
      setPrescriptions(rxRes.data.data || []);
      setNotifications(notifRes.data.data || []);
      setUnreadCount(notifRes.data.unreadCount || 0);
    } catch {
      showToast('Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const cancelAppointment = async (id) => {
    try {
      await api.patch(`/appointments/${id}`, { status: 'cancelled' });
      showToast('Appointment cancelled.', 'success');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not cancel.', 'error');
    }
  };

  const handleUploadRecord = async (e) => {
    e.preventDefault();
    setUploadingRecord(true);
    try {
      const fd = new FormData();
      fd.append('title', newRecord.title);
      fd.append('recordType', newRecord.recordType);
      fd.append('description', newRecord.description);
      if (newRecord.file) fd.append('file', newRecord.file);

      await api.post('/medical-records', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Medical record uploaded.', 'success');
      setNewRecord({ title: '', recordType: 'Lab Report', description: '', file: null });
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Upload failed.', 'error');
    } finally {
      setUploadingRecord(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/users/profile', {
        name: settingsForm.name,
        phone: settingsForm.phone,
        patientProfile: {
          bloodGroup: settingsForm.bloodGroup,
          allergies: settingsForm.allergies.split(',').map((s) => s.trim()).filter(Boolean),
          emergencyContact: {
            name: settingsForm.emergencyName,
            phone: settingsForm.emergencyPhone,
          },
        },
      });
      await refreshProfile();
      showToast('Health profile updated!', 'success');
    } catch {
      showToast('Failed to save profile.', 'error');
    }
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    loadData();
  };

  const upcoming = appointments.filter((a) => ['pending', 'confirmed'].includes(a.status));
  const chartData = ['pending', 'confirmed', 'completed', 'cancelled'].map((st) => ({
    status: st,
    count: appointments.filter((a) => a.status === st).length,
  }));

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'records', label: 'Medical Records', icon: FileText },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
    { id: 'favorites', label: 'Favorite Doctors', icon: Heart },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'settings', label: 'Health Profile', icon: UserCog },
  ];

  const filteredRecords = records.filter(
    (r) =>
      !recordSearch ||
      r.title.toLowerCase().includes(recordSearch.toLowerCase()) ||
      r.recordType.toLowerCase().includes(recordSearch.toLowerCase())
  );

  return (
    <DashboardLayout
      title={t('dashboard.patientTitle')}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      unreadCount={unreadCount}
    >
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="card-surface p-6 bg-gradient-to-r from-[#2563EB] to-[#14B8A6] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Welcome back, {user?.name}</h2>
              <p className="text-sm opacity-90 mt-1">
                Manage your appointments, medical records, and prescriptions in one place.
              </p>
            </div>
            <div className="flex gap-2.5 shrink-0">
              <Link
                to="/doctors"
                className="px-4 py-2.5 rounded-xl bg-white text-[#2563EB] font-semibold text-sm hover:bg-blue-50"
              >
                + Book Appointment
              </Link>
              <Link
                to="/hospitals"
                className="px-4 py-2.5 rounded-xl bg-white/15 text-white font-semibold text-sm hover:bg-white/25 inline-flex items-center gap-1.5"
              >
                <MapPin className="h-4 w-4" /> Hospitals
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Upcoming Visits', value: upcoming.length, color: 'text-[#2563EB]' },
              { label: 'Total Appointments', value: appointments.length, color: 'text-slate-900 dark:text-white' },
              { label: 'Medical Records', value: records.length, color: 'text-[#14B8A6]' },
              { label: 'Prescriptions', value: prescriptions.length, color: 'text-[#16A34A]' },
            ].map((stat) => (
              <div key={stat.label} className="card-surface p-5">
                <p className="text-xs font-semibold text-slate-500 uppercase">{stat.label}</p>
                <p className={`text-3xl font-extrabold mt-2 ${stat.color}`}>{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-surface p-5">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4">Appointment Summary</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563EB" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface p-5 space-y-3">
              <h3 className="font-bold text-slate-900 dark:text-white">Next Upcoming Appointments</h3>
              {loading ? (
                <p className="text-sm text-slate-500">Loading...</p>
              ) : upcoming.length === 0 ? (
                <p className="text-sm text-slate-500">No upcoming appointments.</p>
              ) : (
                upcoming.slice(0, 3).map((apt) => (
                  <div key={apt._id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">
                        {apt.doctor?.user?.name} ({apt.department})
                      </p>
                      <p className="text-xs text-slate-500">
                        {apt.date} at {apt.timeSlot} • <span className="font-mono">{apt.appointmentCode}</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold capitalize bg-blue-100 text-[#2563EB] dark:bg-blue-950/60">
                      {apt.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">All Appointments</h2>
            <Link to="/doctors" className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold">
              + Book New
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 pr-4">Code</th>
                  <th className="py-3 pr-4">Doctor</th>
                  <th className="py-3 pr-4">Date &amp; Time</th>
                  <th className="py-3 pr-4">Mode</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {appointments.map((apt) => (
                  <tr key={apt._id}>
                    <td className="py-3 pr-4 font-mono text-xs">{apt.appointmentCode}</td>
                    <td className="py-3 pr-4 font-semibold">{apt.doctor?.user?.name}</td>
                    <td className="py-3 pr-4">{apt.date} • {apt.timeSlot}</td>
                    <td className="py-3 pr-4 capitalize">{apt.type}</td>
                    <td className="py-3 pr-4 capitalize font-semibold">{apt.status}</td>
                    <td className="py-3">
                      {['pending', 'confirmed'].includes(apt.status) && (
                        <button
                          type="button"
                          onClick={() => cancelAppointment(apt._id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:underline"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'records' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card-surface p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Medical Records</h2>
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={recordSearch}
                  onChange={(e) => setRecordSearch(e.target.value)}
                  placeholder="Filter records..."
                  className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
            </div>
            <div className="space-y-3">
              {filteredRecords.map((rec) => (
                <div key={rec._id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/50 text-[#14B8A6]">
                      {rec.recordType}
                    </span>
                    <h3 className="font-bold text-slate-900 dark:text-white mt-1">{rec.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{rec.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadMedicalRecordPdf(rec)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 shrink-0 hover:border-[#2563EB]"
                  >
                    <Download className="h-3.5 w-3.5" /> PDF
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleUploadRecord} className="card-surface p-6 space-y-4 h-fit">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#2563EB]" /> Upload Health Report
            </h3>
            <input
              type="text"
              required
              placeholder="Report Title"
              value={newRecord.title}
              onChange={(e) => setNewRecord({ ...newRecord, title: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
            <select
              value={newRecord.recordType}
              onChange={(e) => setNewRecord({ ...newRecord, recordType: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            >
              {['Lab Report', 'Imaging', 'Consultation Note', 'Vaccination', 'Other'].map((rt) => (
                <option key={rt} value={rt}>{rt}</option>
              ))}
            </select>
            <textarea
              rows={3}
              placeholder="Notes or summary..."
              value={newRecord.description}
              onChange={(e) => setNewRecord({ ...newRecord, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => setNewRecord({ ...newRecord, file: e.target.files?.[0] || null })}
              className="text-xs text-slate-500 w-full"
            />
            <button
              type="submit"
              disabled={uploadingRecord}
              className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold"
            >
              {uploadingRecord ? 'Saving...' : 'Save Record'}
            </button>
          </form>
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Prescription History</h2>
          {prescriptions.map((rx) => (
            <div key={rx._id} className="card-surface p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-bold text-[#2563EB]">{rx.prescriptionCode}</span>
                  <h3 className="font-bold text-slate-900 dark:text-white">{rx.diagnosis}</h3>
                  <p className="text-xs text-slate-500">
                    Prescribed by {rx.doctor?.user?.name} • {new Date(rx.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadPrescriptionPdf(rx)}
                  className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5 w-fit"
                >
                  <Download className="h-4 w-4" /> Download PDF
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                {rx.medications.map((m, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-xs">
                    <p className="font-bold text-slate-900 dark:text-white">{m.name} ({m.dosage})</p>
                    <p className="text-slate-500">{m.frequency} • {m.duration}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'favorites' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(user?.favoriteDoctors || []).length === 0 ? (
            <div className="card-surface p-8 text-sm text-slate-500">
              No favorite doctors yet. Browse the <Link to="/doctors" className="text-[#2563EB] underline">Doctor Directory</Link> to save specialists.
            </div>
          ) : (
            user.favoriteDoctors.map((doc) => (
              <div key={doc._id} className="card-surface p-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{doc.user?.name || 'Specialist'}</h3>
                  <p className="text-xs text-slate-500">{doc.specialization} • ₹{doc.consultationFee}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingDoctor(doc)}
                  className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-semibold"
                >
                  Book
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Notification Center</h2>
            <button type="button" onClick={markAllRead} className="text-xs font-semibold text-[#2563EB] hover:underline">
              Mark all as read
            </button>
          </div>
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`p-4 rounded-xl border ${
                  n.isRead
                    ? 'border-slate-200 dark:border-slate-800 opacity-75'
                    : 'border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/30'
                }`}
              >
                <p className="font-semibold text-sm text-slate-900 dark:text-white">{n.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="card-surface p-6 max-w-xl space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Health Profile &amp; Account</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={settingsForm.name}
                onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone</label>
              <input
                type="text"
                value={settingsForm.phone}
                onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Blood Group</label>
              <input
                type="text"
                value={settingsForm.bloodGroup}
                onChange={(e) => setSettingsForm({ ...settingsForm, bloodGroup: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Allergies (comma separated)</label>
              <input
                type="text"
                value={settingsForm.allergies}
                onChange={(e) => setSettingsForm({ ...settingsForm, allergies: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Emergency Contact Name</label>
              <input
                type="text"
                value={settingsForm.emergencyName}
                onChange={(e) => setSettingsForm({ ...settingsForm, emergencyName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Emergency Contact Phone</label>
              <input
                type="text"
                value={settingsForm.emergencyPhone}
                onChange={(e) => setSettingsForm({ ...settingsForm, emergencyPhone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold">
            {t('common.save')}
          </button>
        </form>
      )}

      <BookingModal
        doctor={bookingDoctor}
        isOpen={Boolean(bookingDoctor)}
        onClose={() => setBookingDoctor(null)}
        onBooked={loadData}
      />
    </DashboardLayout>
  );
}
