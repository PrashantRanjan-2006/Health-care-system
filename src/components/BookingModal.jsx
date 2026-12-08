import { useEffect, useState } from 'react';
import { X, Calendar, Clock, CheckCircle2, Video, MapPin, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export function BookingModal({ doctor, isOpen, onClose, onBooked }) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [date, setDate] = useState(tomorrow);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [type, setType] = useState('in-person');
  const [symptoms, setSymptoms] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedApt, setConfirmedApt] = useState(null);

  useEffect(() => {
    if (!isOpen || !doctor?._id) return;
    setConfirmedApt(null);
    setSelectedSlot('');
    const fetchSlots = async () => {
      setLoadingSlots(true);
      try {
        const { data } = await api.get(`/doctors/${doctor._id}/availability?date=${date}`);
        setSlots(data.data.slots || []);
      } catch {
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    };
    fetchSlots();
  }, [isOpen, doctor?._id, date]);

  if (!isOpen || !doctor) return null;

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please log in as a patient to book an appointment.', 'info');
      onClose();
      navigate('/login');
      return;
    }
    if (user?.role !== 'patient') {
      showToast('Only patient accounts can book appointments.', 'error');
      return;
    }
    if (!selectedSlot) {
      showToast('Please select an available time slot.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/appointments', {
        doctorId: doctor._id,
        date,
        timeSlot: selectedSlot,
        type,
        symptoms,
        notes,
      });
      setConfirmedApt(data.data);
      showToast('Appointment booked successfully!', 'success');
      if (onBooked) onBooked(data.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not book appointment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-card max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 id="booking-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Book Appointment
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {doctor.user?.name} • {doctor.specialization} (₹{doctor.consultationFee})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedApt ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto h-14 w-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-[#16A34A]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Appointment Confirmed!
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Reference ID:{' '}
                <span className="font-mono font-bold text-[#2563EB]">
                  {confirmedApt.appointmentCode}
                </span>
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-4 text-left text-sm space-y-1.5 border border-slate-200 dark:border-slate-800">
              <p><strong>Doctor:</strong> {doctor.user?.name}</p>
              <p><strong>Date:</strong> {confirmedApt.date}</p>
              <p><strong>Time Slot:</strong> {confirmedApt.timeSlot}</p>
              <p><strong>Mode:</strong> {confirmedApt.type === 'video' ? 'Video Consultation' : 'In-Person Visit'}</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/dashboard/patient');
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#2563EB] text-white font-semibold text-sm hover:bg-blue-700"
              >
                View in Dashboard
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="space-y-4 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  <Calendar className="h-3.5 w-3.5 inline mr-1" />
                  Select Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Consultation Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('in-person')}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-semibold ${
                      type === 'in-person'
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5" /> In-Person
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('video')}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-semibold ${
                      type === 'video'
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Video className="h-3.5 w-3.5" /> Video
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                <Clock className="h-3.5 w-3.5 inline mr-1" />
                Available Time Slots
              </label>
              {loadingSlots ? (
                <div className="flex items-center gap-2 text-sm text-slate-500 py-3">
                  <Loader2 className="h-4 w-4 animate-spin" /> Checking availability...
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot.time)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors ${
                        !slot.available
                          ? 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed line-through'
                          : selectedSlot === slot.time
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : 'border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Symptoms / Reason for Visit
              </label>
              <input
                type="text"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="e.g., Routine checkup, mild fever, blood pressure follow-up"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Additional Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any allergies or preferences..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !selectedSlot}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-2"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm Booking
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
