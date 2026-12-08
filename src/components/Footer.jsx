import { Link } from 'react-router-dom';
import { HeartPulse, ShieldAlert } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#14B8A6] flex items-center justify-center text-white">
                <HeartPulse className="h-5 w-5" />
              </div>
              <span className="font-bold text-lg text-white">HealthCare+</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Modern digital healthcare coordination platform connecting patients, doctors, and
              hospitals. Built as a portfolio &amp; academic demonstration system.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/doctors" className="hover:text-white transition-colors">Find a Doctor</Link></li>
              <li><Link to="/hospitals" className="hover:text-white transition-colors">Hospital Locator</Link></li>
              <li><Link to="/emergency" className="hover:text-red-400 text-red-400 font-medium">Emergency Assistance</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Patient &amp; Doctor Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Legal &amp; Trust
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-wide">
              <ShieldAlert className="h-4 w-4" />
              Demonstration Notice
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              All doctors, hospitals, records, and testimonials displayed are fictional demo data.
              In a real medical emergency, call your local emergency number immediately.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} HealthCare+ Demonstration Platform. All rights reserved.</p>
          <p>Primary Stack: React • Tailwind CSS • Express • MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
