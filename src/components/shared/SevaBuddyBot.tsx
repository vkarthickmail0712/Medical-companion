import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Loader2,
  MessageCircleHeart,
  Phone,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { LanguageSwitcher, useLanguage, type LocalizedText } from '../../i18n/LanguageContext';
import type { CareHubSubTab } from '../care/CareHubView';

type AppTab = 'book' | 'hospitals' | 'recovery' | 'records' | 'track' | 'admin' | 'profile';

interface NavShortcut {
  id: string;
  label: LocalizedText;
  tab: AppTab;
  careSubTab?: CareHubSubTab;
  keywords: string[];
}

const APP_SHORTCUTS: NavShortcut[] = [
  {
    id: 'sc-infer',
    label: { en: 'Symptom Inference & Vitals', ta: 'அறிகுறி & உயிர்நிலை', hi: 'लक्षण व वाइटल्स' },
    tab: 'hospitals',
    careSubTab: 'library',
    keywords: ['vital', 'spo2', 'bp', 'pulse', 'infer', 'symptom', 'gartner', 'fever', 'sugar', 'அறிகுறி', 'कாய்ச்சல்', 'लक्षण', 'बुखार'],
  },
  {
    id: 'sc-anatomy',
    label: { en: 'Body Anatomy Map', ta: 'உடற்கூறியல் வரைபடம்', hi: 'शरीर रचना मानचित्र' },
    tab: 'hospitals',
    careSubTab: 'anatomy',
    keywords: ['anatomy', 'body', 'organ', 'physiology', 'heart', 'lung', 'உடல்', 'शरीर'],
  },
  {
    id: 'sc-library',
    label: { en: 'Books, Labs & Devices', ta: 'நூல்கள் & கருவிகள்', hi: 'किताबें व उपकरण' },
    tab: 'hospitals',
    careSubTab: 'library',
    keywords: ['book', 'phd', 'thesis', 'youtube', 'lab', 'cbc', 'device', 'physics', 'student', 'study', 'படிப்பு', 'किताब'],
  },
  {
    id: 'sc-patterns',
    label: { en: 'Top 30 Disease Patterns', ta: '30 நோய்கள் & தடுப்பூசி', hi: '30 रोग व टीकाकरण' },
    tab: 'hospitals',
    careSubTab: 'patterns',
    keywords: ['disease', 'dengue', 'seasonal', 'pattern', 'vaccine', 'நோய்', 'தடுப்பூசி', 'बीमारी', 'टीका'],
  },
  {
    id: 'sc-shop',
    label: { en: 'Symptoms & Med Shop', ta: 'மருந்து & மருத்துவர்', hi: 'दवा व डॉक्टर' },
    tab: 'hospitals',
    careSubTab: 'shop',
    keywords: ['shop', 'medicine', 'doctor', 'tablet', 'pharmacy', 'மருந்து', 'दवा'],
  },
  {
    id: 'sc-ayush',
    label: { en: 'AYUSH & Holistic Care', ta: 'ஆயுஷ் & சித்தா', hi: 'आयुष व प्राकृतिक' },
    tab: 'hospitals',
    careSubTab: 'ayush',
    keywords: ['ayush', 'siddha', 'ayurveda', 'unani', 'reiki', 'naturopathy', 'சித்தா', 'आयुर्वेद'],
  },
  {
    id: 'sc-policy',
    label: { en: 'Policy Decode & IT TPAs', ta: 'காப்பீடு & IT TPA', hi: 'बीमा व IT TPA' },
    tab: 'hospitals',
    careSubTab: 'insurers',
    keywords: ['policy', 'insurance', 'tpa', 'claim', 'medi assist', 'cashless', 'pm-jay', 'காப்பீடு', 'बीमा'],
  },
  {
    id: 'sc-vaccines',
    label: { en: 'BMI & Vaccine Timeline', ta: 'BMI & தடுப்பூசி', hi: 'BMI व टीका चार्ट' },
    tab: 'hospitals',
    careSubTab: 'wellness',
    keywords: ['bmi', '70', 'baby', 'immunization', 'chart', 'timeline'],
  },
  {
    id: 'sc-book',
    label: { en: 'Book Hospital Attender', ta: 'உதவியாளர் பதிவு', hi: 'अटेंडर बुक करें' },
    tab: 'book',
    keywords: ['book', 'attender', 'escort', 'sitter', 'wheelchair', 'பதிவு', 'बुकिंग'],
  },
  {
    id: 'sc-support',
    label: { en: 'FAQs, Queries & Support', ta: 'கேள்விகள் & உதவி', hi: 'FAQ व सहायता' },
    tab: 'hospitals',
    careSubTab: 'support',
    keywords: ['faq', 'query', 'ticket', 'support', 'email', 'social', 'instagram', 'youtube', 'help', 'உதவி', 'सहायता'],
  },
  {
    id: 'sc-offers',
    label: { en: 'Offers & Coupons', ta: 'சலுகைகள் & கூப்பன்கள்', hi: 'ऑफ़र व कूपन' },
    tab: 'hospitals',
    careSubTab: 'offers',
    keywords: ['offer', 'coupon', 'discount', 'promo', 'code', 'bundle', 'சலுகை', 'ऑफ़र', 'कूपन'],
  },
  {
    id: 'sc-decode',
    label: { en: 'Decode Center (7 Tabs)', ta: 'Decode மையம்', hi: 'डिकोड केंद्र (7 टैब)' },
    tab: 'hospitals',
    careSubTab: 'decode',
    keywords: ['decode', 'medicine', 'before food', 'after food', 'routine', 'purpose', 'timing', 'மருந்து', 'दवा'],
  },
  {
    id: 'sc-updates',
    label: { en: 'Data Updates (10-min)', ta: 'தகவல் புதுப்பிப்பு', hi: 'डेटा अपडेट (10-मिनट)' },
    tab: 'hospitals',
    careSubTab: 'updates',
    keywords: ['update', 'refresh', 'sync', 'trend', 'latest', 'புதுப்பிப்பு', 'अपडेट'],
  },
];

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  shortcut?: NavShortcut;
}

interface SevaBuddyBotProps {
  onNavigate: (tab: AppTab, careSubTab?: CareHubSubTab) => void;
}

export function SevaBuddyBot({ onNavigate }: SevaBuddyBotProps) {
  const { lang, t, pick } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Close cleanly on Esc (UI-036)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Auto-scroll chat
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending, open]);

  const matchShortcut = (text: string): NavShortcut | undefined => {
    const q = text.toLowerCase();
    return APP_SHORTCUTS.find((s) => s.keywords.some((kw) => q.includes(kw)));
  };

  const buildLocalFallback = (text: string, matched?: NavShortcut): string => {
    const label = matched ? pick(matched.label) : '';
    if (lang === 'ta') {
      return matched
        ? `உங்கள் கேள்விக்கு "${label}" பிரிவு உதவும். கீழே உள்ள பொத்தானைத் தட்டி உடனே திறக்கலாம்.\n• கல்வி வழிகாட்டுதல் மட்டுமே — அவசர அறிகுறிகளுக்கு (நெஞ்சு வலி, மூச்சுத்திணறல்) உடனே 108 / 112 அழைக்கவும்.`
        : `வணக்கம்! கீழே உள்ள பிரிவுகளில் ஒன்றைத் தேர்ந்தெடுக்கவும் அல்லது அறிகுறி, BP/SpO2, காப்பீடு, படிப்பு பற்றி கேளுங்கள். அவசர நிலைக்கு 108 / 112 அழைக்கவும்.`;
    }
    if (lang === 'hi') {
      return matched
        ? `आपके प्रश्न के लिए "${label}" अनुभाग सबसे उपयोगी है। नीचे बटन दबाकर सीधे खोलें।\n• यह केवल मार्गदर्शन है — आपातकालीन लक्षणों (सीने में दर्द, सांस फूलना) में तुरंत 108 / 112 पर कॉल करें।`
        : `नमस्ते! नीचे किसी सुविधा का चयन करें या लक्षण, BP/SpO2, बीमा/TPA, या अध्ययन के बारे में पूछें। आपातकाल में 108 / 112 कॉल करें।`;
    }
    return matched
      ? `For "${text.slice(0, 60)}", open **${label}** using the shortcut button below.\n• Reminder: Educational & navigation guide only — call 108 / 112 for chest pain, severe breathlessness, or stroke signs.`
      : `I can help navigate Symptoms & Vitals, Lab Decoder, Medical Devices, Body Anatomy, Disease Patterns, AYUSH, Policy/TPAs, FAQs & Support, or Attender Booking. Tap a shortcut below!`;
  };

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || sending) return;
    setInput('');
    const matched = matchShortcut(text);
    const nextHistory: ChatMsg[] = [...messages, { role: 'user', text }];
    setMessages(nextHistory);
    setSending(true);

    try {
      const resp = await fetch('/api/care-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: lang,
          departmentName: 'Seva Buddy Full-App Healthcare & Study Navigator',
          history: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      if (!resp.ok) throw new Error('offline');
      const data = (await resp.json()) as { reply?: string };
      const replyText = data.reply?.trim() || buildLocalFallback(text, matched);
      setMessages((prev) => [...prev, { role: 'assistant', text: replyText, shortcut: matched }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: buildLocalFallback(text, matched), shortcut: matched },
      ]);
    } finally {
      setSending(false);
    }
  };

  const jumpTo = (sc: NavShortcut) => {
    onNavigate(sc.tab, sc.careSubTab);
    setOpen(false);
  };

  return (
    <div className="print-hidden fixed bottom-[68px] md:bottom-4 right-3 sm:right-4 z-50 flex flex-col items-end gap-2">
      {/* Floating Chat Drawer */}
      {open && (
        <section
          role="dialog"
          aria-modal="true"
          aria-label={t('sb_title')}
          className="w-[calc(100vw-1.5rem)] sm:w-[400px] h-[520px] max-h-[74vh] bg-white border border-[#DAE6E6] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Drawer Header */}
          <div className="bg-[#0F766E] text-white px-4 py-3 space-y-2 shrink-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold leading-tight">{t('sb_title')}</h3>
                  <p className="text-[11px] text-teal-100 leading-tight mt-0.5">{t('sb_subtitle')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Seva Buddy"
                className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-white/15 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <LanguageSwitcher compact onDark />
              <a
                href="tel:108"
                className="min-h-[36px] px-3 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" />
                {t('sb_emergency')}
              </a>
            </div>
          </div>

          {/* Scrollable Body */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F6FAFA]">
            {/* Greeting */}
            <div className="bg-white border border-[#DAE6E6] rounded-2xl rounded-tl-sm p-3 text-xs text-[#0F2429] leading-relaxed">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0F766E] mb-1">
                <Sparkles className="w-3.5 h-3.5" /> Seva Buddy
              </div>
              {t('sb_greeting')}
            </div>

            {/* 1-Tap Feature Navigator Chips */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#4A6066]">
                {t('sb_quick_nav')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {APP_SHORTCUTS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => jumpTo(sc)}
                    className="min-h-[38px] px-2.5 rounded-lg bg-white hover:bg-[#E6F4F3] border border-[#DAE6E6] hover:border-[#0F766E] text-[11px] font-semibold text-[#0F2429] transition-colors"
                  >
                    {pick(sc.label)}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Messages */}
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} gap-1.5`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#0F766E] text-white rounded-tr-sm'
                      : 'bg-white border border-[#DAE6E6] text-[#0F2429] rounded-tl-sm'
                  }`}
                >
                  {m.text}
                </div>
                {m.role === 'assistant' && m.shortcut && (
                  <button
                    type="button"
                    onClick={() => jumpTo(m.shortcut!)}
                    className="min-h-[38px] px-3 rounded-lg bg-[#E6F4F3] hover:bg-teal-100 text-[#0F766E] text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    {t('sb_open_section')}: {pick(m.shortcut.label)}
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}

            {sending && (
              <div className="bg-white border border-[#DAE6E6] rounded-2xl rounded-tl-sm px-3 py-2 text-xs text-[#4A6066] inline-flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 text-[#0F766E] animate-spin" />
                {t('sb_thinking')}
              </div>
            )}
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="bg-white border-t border-[#DAE6E6] p-2.5 space-y-1.5 shrink-0"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label={t('sb_placeholder')}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('sb_placeholder')}
                className="flex-1 min-h-[44px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label={t('sb_send')}
                className="min-h-[44px] min-w-[44px] px-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[11px] text-[#4A6066] text-center">{t('sb_note')}</div>
          </form>
        </section>
      )}

      {/* Always-On Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t('sb_button')}
        className="min-h-[44px] px-3.5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white shadow-lg border border-white/80 inline-flex items-center gap-2 text-xs font-bold transition-transform active:scale-95 whitespace-nowrap"
      >
        {open ? <X className="w-4 h-4 shrink-0" /> : <MessageCircleHeart className="w-4 h-4 shrink-0" />}
        <span>{t('sb_button')}</span>
      </button>
    </div>
  );
}
