import { useState } from 'react';
import { MessageSquare, X, Send, Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FAQ_RESPONSES = [
  {
    keywords: ['book', 'appointment', 'schedule', 'slot'],
    reply:
      'To book an appointment: go to "Find a Doctor", choose a specialist, click "Book Appointment", pick a date and available slot, and confirm. You will receive a unique Appointment ID immediately.',
    action: { label: 'Find a Doctor', to: '/doctors' },
  },
  {
    keywords: ['hospital', 'map', 'nearby', 'location', 'clinic'],
    reply:
      'You can explore our interactive OpenStreetMap hospital locator, search by city, or share your browser location to find nearby hospitals.',
    action: { label: 'Open Hospital Locator', to: '/hospitals' },
  },
  {
    keywords: ['emergency', 'ambulance', 'urgent', 'helpline', '112', '108'],
    reply:
      'For urgent medical emergencies, please call local emergency services (112 / 108 / 911) immediately. You can also view our Emergency Assistance page for hospital emergency contacts.',
    action: { label: 'Emergency Page', to: '/emergency' },
  },
  {
    keywords: ['prescription', 'pdf', 'record', 'report', 'download'],
    reply:
      'Patients can view their medical records and download digital prescriptions as PDFs directly from the Patient Dashboard.',
    action: { label: 'Patient Portal', to: '/dashboard/patient' },
  },
];

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Hello! I am the HealthCare+ Navigation Assistant. Ask me about booking appointments, finding doctors, locating hospitals, or downloading reports. (Note: I do not diagnose conditions or prescribe medication.)',
    },
  ]);
  const navigate = useNavigate();

  const handleSend = (text) => {
    const query = (text || input).trim();
    if (!query) return;
    setInput('');

    const lower = query.toLowerCase();
    let botReply = {
      sender: 'bot',
      text: 'I can help you navigate HealthCare+! Try asking about booking an appointment, finding a doctor, hospital locations, prescriptions, or emergency helplines. For medical advice, please consult a qualified doctor.',
    };

    if (
      lower.includes('diagnos') ||
      lower.includes('medicine') ||
      lower.includes('dosage') ||
      lower.includes('pain') ||
      lower.includes('fever')
    ) {
      botReply = {
        sender: 'bot',
        text: 'I cannot diagnose medical conditions or recommend medications. Please book a consultation with a verified doctor or contact emergency services if symptoms are severe.',
        action: { label: 'Browse Doctors', to: '/doctors' },
      };
    } else {
      const match = FAQ_RESPONSES.find((f) => f.keywords.some((k) => lower.includes(k)));
      if (match) {
        botReply = { sender: 'bot', text: match.reply, action: match.action };
      }
    }

    setMessages((prev) => [...prev, { sender: 'user', text: query }, botReply]);
  };

  return (
    <div className="fixed bottom-5 left-5 z-40">
      {open ? (
        <div className="w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-card overflow-hidden flex flex-col max-h-[460px]">
          <div className="bg-gradient-to-r from-[#2563EB] to-[#14B8A6] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <p className="text-sm font-bold leading-none">HealthCare+ Assistant</p>
                <p className="text-[11px] opacity-85">FAQ &amp; Navigation Support</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/20"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-3 space-y-2.5 overflow-y-auto flex-1 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {m.text}
                </div>
                {m.action && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(m.action.to);
                    }}
                    className="mt-1 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    → {m.action.label}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {['Book appointment', 'Nearby hospitals', 'Emergency'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-300 font-medium hover:bg-blue-100"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="border-t border-slate-200 dark:border-slate-800 p-2.5 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask how to navigate..."
              className="flex-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="p-2 rounded-xl bg-[#2563EB] text-white hover:bg-blue-700"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#2563EB] text-white shadow-card hover:bg-blue-700 transition-transform hover:scale-105 text-sm font-semibold"
          aria-label="Open HealthCare+ Assistant"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Care Assistant</span>
        </button>
      )}
    </div>
  );
}
