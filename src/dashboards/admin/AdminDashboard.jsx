import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Building2,
  Calendar,
  Activity,
  MessageSquare,
  CheckCircle2,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';

export function AdminDashboard() {
  const { showToast } = useToast();
  const { t } = useLanguage();

  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [userSearch, setUserSearch] = useState('');

  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'doctor',
    specialization: 'General Medicine',
    qualifications: 'MBBS, MD',
    experienceYears: 5,
    consultationFee: 600,
    location: 'Hyderabad',
  });

  const [hospitalForm, setHospitalForm] = useState({
    name: '',
    city: 'Hyderabad',
    state: 'Telangana',
    address: '',
    phone: '',
    lat: 17.42,
    lng: 78.44,
  });

  const loadData = useCallback(async () => {
    try {
      const [dashRes, usersRes, docsRes, hospRes, aptRes, fbRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/doctors'),
        api.get('/hospitals'),
        api.get('/appointments'),
        api.get('/admin/feedback'),
      ]);
      setDashboard(dashRes.data.data);
      setUsers(usersRes.data.data || []);
      setDoctors(docsRes.data.data || []);
      setHospitals(hospRes.data.data || []);
      setAppointments(aptRes.data.data || []);
      setFeedbacks(fbRes.data.data || []);
    } catch {
      showToast('Failed to load admin panel.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleUserActive = async (userItem) => {
    if (!window.confirm(`${userItem.isActive ? 'Deactivate' : 'Activate'} ${userItem.email}?`)) {
      return;
    }
    try {
      await api.patch(`/admin/users/${userItem._id}/toggle-active`);
      showToast('User status updated.', 'success');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  const toggleDoctorApproval = async (doc) => {
    try {
      await api.patch(`/admin/doctors/${doc._id}/approve`, { isApproved: !doc.isApproved });
      showToast(`Doctor ${!doc.isApproved ? 'approved' : 'unapproved'}.`, 'success');
      loadData();
    } catch {
      showToast('Failed to update doctor status.', 'error');
    }
  };

  const handleProvisionStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/staff', staffForm);
      showToast(`${staffForm.role} account created!`, 'success');
      setStaffForm({ ...staffForm, name: '', email: '', password: '' });
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Provisioning failed.', 'error');
    }
  };

  const handleCreateHospital = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/hospitals', {
        name: hospitalForm.name,
        city: hospitalForm.city,
        state: hospitalForm.state,
        address: hospitalForm.address,
        phone: hospitalForm.phone,
        coordinates: { lat: Number(hospitalForm.lat), lng: Number(hospitalForm.lng) },
        departments: ['General Medicine', 'Emergency'],
      });
      showToast('Hospital added.', 'success');
      setHospitalForm({ ...hospitalForm, name: '', address: '', phone: '' });
      loadData();
    } catch {
      showToast('Could not create hospital.', 'error');
    }
  };

  const handleDeleteHospital = async (id, name) => {
    if (!window.confirm(`Delete hospital "${name}"?`)) return;
    try {
      await api.delete(`/admin/hospitals/${id}`);
      showToast('Hospital removed.', 'success');
      loadData();
    } catch {
      showToast('Delete failed.', 'error');
    }
  };

  const navItems = [
    { id: 'overview', label: 'Analytics', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'doctors', label: 'Doctors & Staff', icon: Stethoscope },
    { id: 'hospitals', label: 'Hospitals', icon: Building2 },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'logs', label: 'Activity Logs', icon: Activity },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  ];

  const stats = dashboard?.stats || {};
  const filteredUsers = users.filter(
    (u) =>
      !userSearch ||
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <DashboardLayout
      title={t('dashboard.adminTitle')}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Registered Patients', value: stats.totalPatients ?? 0, color: 'text-[#2563EB]' },
              { label: 'Verified Doctors', value: stats.totalDoctors ?? 0, color: 'text-[#14B8A6]' },
              { label: 'Active Hospitals', value: stats.totalHospitals ?? 0, color: 'text-slate-900 dark:text-white' },
              { label: 'Total Appointments', value: stats.totalAppointments ?? 0, color: 'text-[#16A34A]' },
            ].map((s) => (
              <div key={s.label} className="card-surface p-5">
                <p className="text-xs font-semibold text-slate-500 uppercase">{s.label}</p>
                <p className={`text-3xl font-extrabold mt-2 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-surface p-5">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4">Appointments by Status</h3>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboard?.appointmentsByStatus || []}>
                    <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563EB" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface p-5">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4">Top Departments</h3>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dashboard?.appointmentsByDepartment || []}>
                    <XAxis dataKey="department" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#14B8A6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card-surface p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">All Users ({filteredUsers.length})</h2>
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search name or email..."
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-sm"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredUsers.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4 font-semibold">{u.name}</td>
                    <td className="py-3 pr-4 text-slate-500">{u.email}</td>
                    <td className="py-3 pr-4 capitalize">{u.role}</td>
                    <td className="py-3 pr-4">
                      <span className={u.isActive ? 'text-[#16A34A] font-semibold' : 'text-[#DC2626] font-semibold'}>
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u)}
                        className="text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'doctors' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card-surface p-6 space-y-3">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Doctor Verification</h2>
            {doctors.map((d) => (
              <div key={d._id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-sm">{d.user?.name}</h3>
                  <p className="text-xs text-slate-500">{d.specialization} • {d.qualifications}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleDoctorApproval(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 ${
                    d.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> {d.isApproved ? 'Approved' : 'Approve'}
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleProvisionStaff} className="card-surface p-6 space-y-3 h-fit">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#2563EB]" /> Provision Doctor / Admin
            </h3>
            <select
              value={staffForm.role}
              onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="doctor">Doctor</option>
              <option value="admin">Administrator</option>
            </select>
            <input
              required
              placeholder="Full Name"
              value={staffForm.name}
              onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={staffForm.email}
              onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
            <input
              required
              type="password"
              minLength={8}
              placeholder="Initial Password (min 8 chars)"
              value={staffForm.password}
              onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
            {staffForm.role === 'doctor' && (
              <input
                placeholder="Specialization"
                value={staffForm.specialization}
                onChange={(e) => setStaffForm({ ...staffForm, specialization: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
            )}
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold">
              Create Staff Account
            </button>
          </form>
        </div>
      )}

      {tab === 'hospitals' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 card-surface p-6 space-y-3">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Hospitals ({hospitals.length})</h2>
            {hospitals.map((h) => (
              <div key={h._id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-sm">{h.name}</h3>
                  <p className="text-xs text-slate-500">{h.address}, {h.city} • {h.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteHospital(h._id, h.name)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                  aria-label="Delete hospital"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateHospital} className="card-surface p-6 space-y-3 h-fit">
            <h3 className="font-bold text-slate-900 dark:text-white">Add Hospital</h3>
            <input
              required
              placeholder="Hospital Name"
              value={hospitalForm.name}
              onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Address"
              value={hospitalForm.address}
              onChange={(e) => setHospitalForm({ ...hospitalForm, address: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="City"
                value={hospitalForm.city}
                onChange={(e) => setHospitalForm({ ...hospitalForm, city: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Phone"
                value={hospitalForm.phone}
                onChange={(e) => setHospitalForm({ ...hospitalForm, phone: e.target.value })}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold">
              Add Hospital
            </button>
          </form>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="card-surface p-6 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">All System Appointments</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 pr-4">Code</th>
                  <th className="py-3 pr-4">Patient</th>
                  <th className="py-3 pr-4">Doctor</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {appointments.map((a) => (
                  <tr key={a._id}>
                    <td className="py-3 pr-4 font-mono text-xs">{a.appointmentCode}</td>
                    <td className="py-3 pr-4">{a.patient?.name}</td>
                    <td className="py-3 pr-4">{a.doctor?.user?.name}</td>
                    <td className="py-3 pr-4">{a.date} {a.timeSlot}</td>
                    <td className="py-3 capitalize font-semibold">{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="card-surface p-6 space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">System Activity Logs</h2>
          {(dashboard?.recentLogs || []).map((log) => (
            <div key={log._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 text-xs flex items-center justify-between gap-4">
              <div>
                <span className="font-mono font-bold text-[#2563EB]">{log.action}</span> •{' '}
                <span>{log.actorEmail} ({log.actorRole})</span>
                {log.details && <p className="text-slate-500 mt-0.5">{log.details}</p>}
              </div>
              <span className="text-slate-400 shrink-0">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'feedback' && (
        <div className="card-surface p-6 space-y-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">User Feedback &amp; Contact Messages</h2>
          {feedbacks.map((f) => (
            <div key={f._id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between">
                <p className="font-bold text-sm">{f.subject}</p>
                <span className="text-xs capitalize px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">{f.status}</span>
              </div>
              <p className="text-xs text-slate-500">{f.name} ({f.email})</p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{f.message}</p>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
