import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarCheck,
  Search,
  PhoneCall,
  ShieldCheck,
  FileText,
  MapPin,
  Clock,
  Star,
  ChevronDown,
  Stethoscope,
  HeartPulse,
  Brain,
  Bone,
  Sparkles,
  Baby,
  Smile,
  HeartHandshake,
  Eye,
  Activity,
  Ear,
  Dumbbell,
  ArrowRight,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { BookingModal } from '../components/BookingModal';
import { SkeletonCard } from '../components/SkeletonCard';

const ICON_MAP = {
  HeartPulse,
  Brain,
  Bone,
  Sparkles,
  Baby,
  Smile,
  Stethoscope,
  HeartHandshake,
  Eye,
  Activity,
  Ear,
  Dumbbell,
};

const FAQS = [
  {
    q: 'How do I book an appointment with a specialist?',
    a: 'Click "Find a Doctor", filter by specialty or city, select a doctor, choose an available date and time slot, and confirm. You will receive a unique appointment ID.',
  },
  {
    q: 'Are doctor and administrator accounts open for public signup?',
    a: 'No. Public registration creates Patient accounts only. Doctor and Administrator accounts are provisioned and verified by authorized system administrators.',
  },
  {
    q: 'Can I download my prescriptions and medical reports?',
    a: 'Yes. Log in to your Patient Dashboard to view your consultation history and download formatted PDF prescriptions and medical record summaries.',
  },
  {
    q: 'Is this platform connected to real emergency dispatch?',
    a: 'No. HealthCare+ is a portfolio demonstration platform. In any real medical emergency, call your local emergency number (e.g., 112 / 108 / 911) directly.',
  },
];

const SAMPLE_TESTIMONIALS = [
  {
    name: 'Meenakshi R. (Sample Patient)',
    role: 'Cardiology Consultation',
    quote:
      'Booking my follow-up took less than two minutes, and having my prescription PDF ready in the dashboard saved me a trip.',
  },
  {
    name: 'Karthik N. (Sample Patient)',
    role: 'Orthopedics & Physio',
    quote:
      'The hospital locator helped me find the nearest clinic with open slots, and rescheduling was effortless.',
  },
  {
    name: 'Divya S. (Sample Patient)',
    role: 'Pediatrics Care',
    quote:
      'Clean interface, clear doctor qualifications, and instant status updates whenever the doctor confirmed our visit.',
  },
];

export function HomePage() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const [contact, setContact] = useState({ name: '', email: '', subject: '', message: '' });
  const [sendingContact, setSendingContact] = useState(false);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [deptRes, docRes, hospRes] = await Promise.all([
          api.get('/departments'),
          api.get('/doctors'),
          api.get('/hospitals'),
        ]);
        setDepartments(deptRes.data.data || []);
        setDoctors((docRes.data.data || []).slice(0, 4));
        setHospitals((hospRes.data.data || []).slice(0, 3));
      } catch {
        // handled gracefully with empty states
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSendingContact(true);
    try {
      await api.post('/feedback', contact);
      showToast('Message sent! Thank you for contacting HealthCare+.', 'success');
      setContact({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send message.', 'error');
    } finally {
      setSendingContact(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/80 via-[#F8FAFC] to-[#F8FAFC] dark:from-slate-900 dark:via-[#0B1120] dark:to-[#0B1120] py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 text-xs font-semibold">
              <ShieldCheck className="h-4 w-4" />
              {t('hero.badge')}
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              {t('hero.title')}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2563EB] text-white font-semibold text-sm hover:bg-blue-700 shadow-sm transition-all"
              >
                <CalendarCheck className="h-4 w-4" />
                {t('hero.bookBtn')}
              </Link>
              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm hover:border-[#2563EB] transition-all"
              >
                <Search className="h-4 w-4" />
                {t('hero.findDoctorBtn')}
              </Link>
              <Link
                to="/emergency"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-[#DC2626] dark:text-red-400 font-semibold text-sm hover:bg-red-100 transition-all"
              >
                <PhoneCall className="h-4 w-4" />
                {t('hero.emergencyBtn')}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">12+</p>
                <p className="text-xs text-slate-500">Medical Specialties</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#14B8A6]">24/7</p>
                <p className="text-xs text-slate-500">Emergency Directory</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#2563EB]">100%</p>
                <p className="text-xs text-slate-500">Role-Protected Records</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 relative"
          >
            <div className="rounded-3xl overflow-hidden shadow-card border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
              <img
                src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80"
                alt="Doctor reviewing digital healthcare records with modern medical technology"
                className="w-full h-[360px] sm:h-[420px] object-cover"
              />
            </div>
            <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -left-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-card">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-[#16A34A] flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Verified Specialists</p>
                <p className="text-xs text-slate-500">Instant slot conflict protection</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{t('services.title')}</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-2">{t('services.subtitle')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: CalendarCheck, title: t('services.s1Title'), desc: t('services.s1Desc'), color: 'text-[#2563EB] bg-blue-50 dark:bg-blue-950/50' },
            { icon: FileText, title: t('services.s2Title'), desc: t('services.s2Desc'), color: 'text-[#14B8A6] bg-teal-50 dark:bg-teal-950/50' },
            { icon: MapPin, title: t('services.s3Title'), desc: t('services.s3Desc'), color: 'text-[#DC2626] bg-red-50 dark:bg-red-950/50' },
            { icon: ShieldCheck, title: t('services.s4Title'), desc: t('services.s4Desc'), color: 'text-[#16A34A] bg-emerald-50 dark:bg-emerald-950/50' },
          ].map((item) => (
            <div key={item.title} className="card-surface p-6 hover:-translate-y-1 transition-transform">
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center mb-4 ${item.color}`}>
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 12 Medical Specialties */}
      <section className="py-16 bg-white dark:bg-[#0F172A]/50 border-y border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Medical Specialties</h2>
              <p className="text-slate-600 dark:text-slate-400 mt-1">
                Explore 12 clinical departments and connect with dedicated specialists.
              </p>
            </div>
            <Link
              to="/doctors"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
            >
              Browse All Doctors <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} rows={1} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {departments.map((dept) => {
                const IconComp = ICON_MAP[dept.icon] || Stethoscope;
                return (
                  <button
                    key={dept._id}
                    type="button"
                    onClick={() => navigate(`/doctors?specialization=${encodeURIComponent(dept.name)}`)}
                    className="card-surface p-5 text-left hover:border-[#2563EB] transition-all group"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] flex items-center justify-center group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                        <IconComp className="h-5 w-5" />
                      </div>
                      <h3 className="font-bold text-slate-900 dark:text-white">{dept.name}</h3>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {dept.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Featured Doctors</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Experienced, verified clinicians ready for in-person and video consultations.
            </p>
          </div>
          <Link to="/doctors" className="text-sm font-semibold text-[#2563EB] hover:underline">
            View Full Directory →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {doctors.map((doc) => (
            <div key={doc._id} className="card-surface overflow-hidden flex flex-col">
              <img
                src={doc.user?.avatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80'}
                alt={doc.user?.name}
                className="h-48 w-full object-cover"
              />
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/50 text-[#14B8A6]">
                      {doc.specialization}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400" /> {doc.rating}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white mt-2">{doc.user?.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{doc.qualifications}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {doc.experienceYears} yrs exp • {doc.location} • ₹{doc.consultationFee}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setBookingDoctor(doc)}
                  className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                >
                  Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Nearby Hospitals Preview & How It Works */}
      <section id="how-it-works" className="py-16 bg-white dark:bg-[#0F172A]/50 border-y border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">How HealthCare+ Works</h2>
            <div className="space-y-4">
              {[
                { step: '01', title: 'Search Specialists & Hospitals', desc: 'Filter verified doctors by department, location, fee, and availability.' },
                { step: '02', title: 'Book a Conflict-Free Slot', desc: 'Pick your preferred date and time slot with instant unique Appointment ID generation.' },
                { step: '03', title: 'Manage Records & Prescriptions', desc: 'Access consultation notes, vitals, and downloadable PDF prescriptions in your portal.' },
              ].map((s) => (
                <div key={s.step} className="card-surface p-5 flex items-start gap-4">
                  <span className="h-10 w-10 rounded-xl bg-[#2563EB] text-white font-bold text-sm flex items-center justify-center shrink-0">
                    {s.step}
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{s.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Partner Hospitals</h2>
              <Link to="/hospitals" className="text-sm font-semibold text-[#2563EB] hover:underline">
                Open Map →
              </Link>
            </div>
            <div className="space-y-4">
              {hospitals.map((h) => (
                <div key={h._id} className="card-surface p-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-white">{h.name}</h3>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                        Demo
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{h.address}, {h.city}</p>
                    <p className="text-xs text-[#14B8A6] font-medium mt-1">
                      <Clock className="h-3 w-3 inline mr-1" />
                      {h.bedsAvailable} beds available • Emergency: {h.emergencyPhone}
                    </p>
                  </div>
                  <Link
                    to="/hospitals"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-[#2563EB] shrink-0"
                  >
                    Locate
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sample Patient Testimonials */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
            Sample Testimonials (Demo Content)
          </span>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Designed Around Patient Clarity
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <div key={item.name} className="card-surface p-6 space-y-3">
              <div className="flex gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                “{item.quote}”
              </p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ & Contact Form */}
      <section id="contact" className="py-16 bg-white dark:bg-[#0F172A]/50 border-t border-slate-200/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {FAQS.map((faq, idx) => (
                <div key={faq.q} className="card-surface overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-900 dark:text-white"
                  >
                    {faq.q}
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Contact Us</h2>
            <p className="text-sm text-slate-500 mb-6">
              Have feedback or questions about HealthCare+? Send us a message.
            </p>
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={contact.name}
                  onChange={(e) => setContact({ ...contact, name: e.target.value })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Subject"
                value={contact.subject}
                onChange={(e) => setContact({ ...contact, subject: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <textarea
                rows={4}
                required
                placeholder="How can we help?"
                value={contact.message}
                onChange={(e) => setContact({ ...contact, message: e.target.value })}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sendingContact}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {sendingContact ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>

      <BookingModal
        doctor={bookingDoctor}
        isOpen={Boolean(bookingDoctor)}
        onClose={() => setBookingDoctor(null)}
      />
    </div>
  );
}
