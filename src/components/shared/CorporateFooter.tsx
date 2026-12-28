import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  Send,
  Smartphone,
} from 'lucide-react';
import type { CareHubSubTab } from '../care/CareHubView';
import type { SupportJumpTab } from './CorporateHeaderMenu';
import { USER_GUIDE_PDF_FILENAME, USER_GUIDE_PDF_URL } from './AppFlowchartsSection';

const NEWSLETTER_KEY = 'manitha_neeyam_camps_newsletter_v1';
const ADMIN_EMAIL = 'vkarthickmail0712@gmail.com';
const QUERIES_EMAIL = 'karthick-velayutham@outlook.com';

interface CorporateFooterProps {
  onNavigate: (careSubTab: CareHubSubTab, supportSubTab?: SupportJumpTab) => void;
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
}

export function CorporateFooter({ onNavigate, onNotify }: CorporateFooterProps) {
  const [email, setEmail] = useState('');
  const [subscribedEmails, setSubscribedEmails] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(NEWSLETTER_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      onNotify?.('Please enter a valid email address for the Camps Newsletter.', 'alert');
      return;
    }
    if (!subscribedEmails.includes(clean)) {
      const next = [clean, ...subscribedEmails];
      setSubscribedEmails(next);
      try {
        localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    }
    setEmail('');
    onNotify?.(`Subscribed ${clean} to the Manitha Neeyam Health Camps Newsletter!`);
  };

  const copyEmail = (address: string, label: string) => {
    navigator.clipboard?.writeText(address).then(
      () => onNotify?.(`Copied ${label}: ${address}`),
      () => onNotify?.(`${label}: ${address}`),
    );
  };

  return (
    <footer className="print-hidden bg-[#0F2429] text-white mt-10 border-t border-[#1C3840] pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Brand & Mission */}
          <div className="space-y-2.5">
            <div className="font-display text-xl font-extrabold text-teal-300">Manitha Neeyam</div>
            <p className="text-xs text-white/75 leading-relaxed">
              Compassionate hospital attenders, trilingual clinical decode tools (EN / தமிழ் / हिन्दी), insurance/TPA clarity, and open medical learning inspired by Thirukkural #950.
            </p>
            <div className="text-[11px] font-semibold text-red-300">
              Medical Emergency: Call 108 / 112 (24×7)
            </div>
          </div>

          {/* Mobile App Links */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-200 inline-flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5" /> Mobile App Links
            </div>
            <p className="text-[11px] text-white/75 leading-relaxed">
              Install Manitha Neeyam directly to your phone home screen as a fast Web App or follow upcoming store builds.
            </p>
            <div className="flex flex-col gap-2">
              <a
                href="https://play.google.com/store"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] px-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold inline-flex items-center justify-between"
              >
                <span>Google Play (Android · Soon)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://www.apple.com/app-store/"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] px-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold inline-flex items-center justify-between"
              >
                <span>App Store (iOS · Soon)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Health Camps Newsletter */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-200">
              Health Camps Newsletter
            </div>
            <p className="text-[11px] text-slate-200 leading-relaxed">
              Weekly Chennai free screening camp alerts, vaccine timelines &amp; seasonal precautions.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-1.5">
              <input
                type="email"
                aria-label="Email address for Health Camps Newsletter"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="flex-1 min-h-[42px] px-3 rounded-lg bg-white/10 border border-white/25 text-xs text-white placeholder:text-slate-300"
              />
              <button
                type="submit"
                aria-label="Subscribe to camps newsletter"
                className="min-h-[42px] min-w-[42px] px-3 rounded-lg bg-[#0F766E] hover:bg-[#14B8A6] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
            {subscribedEmails.length > 0 && (
              <div className="text-[11px] text-teal-200 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {subscribedEmails.length} newsletter subscription(s) saved on this device
              </div>
            )}
          </div>

          {/* Mail Director / Admin & Quick Corporate Links */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-teal-200">
              Mail Director &amp; Socials
            </div>
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Director / Admin
              </div>
              <div className="text-[11px] font-mono text-white break-all">{ADMIN_EMAIL}</div>
              <div className="flex flex-wrap gap-1.5">
                <a
                  href={`mailto:${ADMIN_EMAIL}?subject=Manitha%20Neeyam%20Admin%20%2F%20Director%20Message`}
                  className="min-h-[40px] px-3 rounded-lg bg-[#0F766E] hover:bg-[#14B8A6] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" /> Mail Admin
                </a>
                <button
                  type="button"
                  onClick={() => copyEmail(ADMIN_EMAIL, 'Admin / Director email')}
                  className="min-h-[40px] px-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
            </div>
            <div className="space-y-1.5 pt-1 border-t border-white/15">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Further Queries
              </div>
              <div className="text-[11px] font-mono text-white break-all">{QUERIES_EMAIL}</div>
              <div className="flex flex-wrap gap-1.5">
                <a
                  href={`mailto:${QUERIES_EMAIL}?subject=Manitha%20Neeyam%20Query`}
                  className="min-h-[40px] px-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" /> Mail Queries
                </a>
                <button
                  type="button"
                  onClick={() => copyEmail(QUERIES_EMAIL, 'Queries email')}
                  className="min-h-[40px] px-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-2 text-[11px] text-slate-200 pt-1">
              <a
                href={USER_GUIDE_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-200 font-semibold hover:text-white underline underline-offset-2"
              >
                User Guide (PDF)
              </a>
              <a
                href={USER_GUIDE_PDF_URL}
                download={USER_GUIDE_PDF_FILENAME}
                className="text-slate-200 hover:text-teal-200"
              >
                Download PDF
              </a>
              <button type="button" onClick={() => onNavigate('seva')} className="hover:text-teal-200">Volunteers (₹0)</button>
              <button type="button" onClick={() => onNavigate('donors')} className="hover:text-teal-200">Blood &amp; Organ Donors</button>
              <button type="button" onClick={() => onNavigate('offers')} className="hover:text-teal-200">Offers &amp; Plans</button>
              <button type="button" onClick={() => onNavigate('decode')} className="hover:text-teal-200">Decode Hub</button>
              <button type="button" onClick={() => onNavigate('camps')} className="hover:text-teal-200">Camps (TN &amp; India)</button>
              <button type="button" onClick={() => onNavigate('support', 'faqs')} className="hover:text-teal-200">FAQs &amp; Flowcharts</button>
              <button type="button" onClick={() => onNavigate('support', 'reviews')} className="hover:text-teal-200">Reviews</button>
              <button type="button" onClick={() => onNavigate('support', 'social')} className="hover:text-teal-200">Social Handles</button>
              <button type="button" onClick={() => onNavigate('support', 'write')} className="hover:text-teal-200">Escalation</button>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <span>© 2026 Manitha Neeyam · Patient Companion &amp; Open Health Education</span>
          <span>Educational guidance only — not a substitute for licensed medical care.</span>
        </div>
      </div>
    </footer>
  );
}
