import React, { useState } from 'react';
import {
  ChevronDown,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { Badge } from '../components/Badge';
import { usePortal } from '../context/PortalContext';

interface InquiryItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
}

const INQUIRY_KEY = 'nextstep_inquiries_v1';

const FAQS = [
  {
    q: 'How do students add or update their academic details?',
    a: 'Sign in as a Student, open My Profile (/profile), fill in your USN, Branch, Semester, CGPA, Backlogs, Skills, and Resume link, then click Save Details. Eligibility updates immediately across all drives.',
  },
  {
    q: 'Who can edit upcoming placement drives?',
    a: 'Both TPO Staff and Administrators can add, edit, change status (Upcoming / Open / Completed), update official registration links, and remove placement drives on /placements.',
  },
  {
    q: 'Who can manage student and staff profiles?',
    a: 'Only Administrators can access /users to create, edit, change roles, or remove both Student and TPO Staff profiles.',
  },
  {
    q: 'How do direct tracking links work?',
    a: 'Every course, scholarship, and placement vacancy generates a unique link (e.g. /placements/1?ref=CGIP-P1 or /alerts/course/1?ref=CGIP-C1). Views, copies, and official link clicks are logged in real time.',
  },
  {
    q: 'How do I install NextStep on my mobile phone?',
    a: 'Open the Download App page (/download) on Android Chrome or iPhone Safari and follow the one-tap install or Add to Home Screen instructions.',
  },
];

export const ContactPage: React.FC = () => {
  const { currentUser, pushToast } = usePortal();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [inquiries, setInquiries] = useState<InquiryItem[]>(() => {
    try {
      const raw = localStorage.getItem(INQUIRY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    name: currentUser?.name ?? '',
    email: currentUser?.email ?? '',
    subject: 'Placement Drive Inquiry',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item: InquiryItem = {
      id: `INQ-${Date.now().toString().slice(-4)}`,
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
      date: new Date().toLocaleDateString('en-IN'),
    };
    const next = [item, ...inquiries];
    setInquiries(next);
    try {
      localStorage.setItem(INQUIRY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setForm({ ...form, message: '' });
    pushToast({
      title: `Inquiry submitted (${item.id})`,
      description: 'Saved for coordinator review.',
      tone: 'success',
    });
  };

  const canReview = currentUser?.type === 1 || currentUser?.type === 2;

  return (
    <div className="space-y-5 max-w-5xl">
      <GlassCard className="p-6 sm:p-7">
        <Badge className="mb-2.5">Contact & Support</Badge>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-theme-primary tracking-tight">
          Reach the Placement Cell & Department
        </h1>
        <p className="mt-2 text-sm text-theme-secondary max-w-2xl">
          Questions about eligibility, upcoming drives, scholarship deadlines, or portal access?
          Reach out below or submit an inquiry.
        </p>
      </GlassCard>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left: Official Contact Cards */}
        <div className="lg:col-span-5 space-y-4">
          <GlassCard className="p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-theme-primary">
              Official Contact Details
            </h2>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="liquid-subcard rounded-2xl p-3.5 flex items-start gap-3">
                <MapPin className="h-4 w-4 text-theme-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-theme-primary">Campus Address</p>
                  <p className="text-theme-secondary mt-0.5">
                    Alva's Institute of Engineering & Technology, Shobhavana Campus, Mijar,
                    Moodbidri – 574225, D.K., Karnataka
                  </p>
                </div>
              </div>

              <div className="liquid-subcard rounded-2xl p-3.5 flex items-start gap-3">
                <Mail className="h-4 w-4 text-theme-primary shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="font-semibold text-theme-primary">Email Contacts</p>
                  <p className="text-theme-secondary mt-0.5 truncate">TPO Cell: tpo@aiet.edu.in</p>
                  <p className="text-theme-secondary truncate">Portal Admin: admin@aiet.edu.in</p>
                </div>
              </div>

              <div className="liquid-subcard rounded-2xl p-3.5 flex items-start gap-3">
                <Phone className="h-4 w-4 text-theme-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-theme-primary">Helpdesk Phone</p>
                  <p className="text-theme-secondary mt-0.5">
                    Update with official TPO / Dept. office number
                  </p>
                </div>
              </div>

              <div className="liquid-subcard rounded-2xl p-3.5 flex items-start gap-3">
                <Clock className="h-4 w-4 text-theme-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-theme-primary">Office Hours</p>
                  <p className="text-theme-secondary mt-0.5">
                    Mon – Sat · 9:00 AM to 4:30 PM IST (Closed Sundays)
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right: Inquiry Form */}
        <GlassCard className="lg:col-span-7 p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold text-theme-primary mb-4">
            Send an Inquiry
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-theme-secondary mb-1">
                  Your Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-theme-secondary mb-1">
                  Email *
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  placeholder="name@aiet.edu.in"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Topic *
              </label>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option>Placement Drive Inquiry</option>
                <option>Scholarship / Course Link Issue</option>
                <option>Student Profile / Eligibility Correction</option>
                <option>Aptitude Test Support</option>
                <option>Mobile App / Login Help</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-theme-secondary mb-1">
                Message *
              </label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Describe your question or issue..."
                className="liquid-input w-full rounded-xl px-3.5 py-2.5 text-sm resize-none"
              />
            </div>

            <button
              type="submit"
              className="liquid-btn-primary px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2"
            >
              <Send className="h-4 w-4" /> Submit Inquiry
            </button>
          </form>

          {canReview && inquiries.length > 0 && (
            <div className="mt-6 pt-4 border-t border-[var(--glass-border-subtle)] space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">
                Submitted Inquiries ({inquiries.length})
              </p>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="liquid-subcard rounded-xl p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-theme-primary">
                        {inq.id} · {inq.subject}
                      </span>
                      <span className="text-theme-muted">{inq.date}</span>
                    </div>
                    <p className="text-theme-secondary">{inq.message}</p>
                    <p className="text-[11px] text-theme-muted">
                      From: {inq.name} ({inq.email})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {/* FAQ Section */}
      <GlassCard className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <HelpCircle className="h-5 w-5 text-theme-primary" />
          <h2 className="font-display text-base font-semibold text-theme-primary">
            Frequently Asked Questions
          </h2>
        </div>
        <div className="space-y-2">
          {FAQS.map((f, i) => {
            const isOpen = openFaq === i;
            return (
              <div key={f.q} className="liquid-subcard rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-sm font-semibold text-theme-primary"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-theme-muted shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-4 pb-3.5 text-xs sm:text-sm text-theme-secondary leading-relaxed">
                    {f.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};
