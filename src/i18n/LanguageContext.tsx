import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type AppLang = 'en' | 'ta' | 'hi';

export interface LocalizedText {
  en: string;
  ta: string;
  hi: string;
}

const LANG_STORAGE_KEY = 'manithaneeyam_lang_v1';

export const LANG_OPTIONS: Array<{ code: AppLang; label: string; fullName: string }> = [
  { code: 'en', label: 'EN', fullName: 'English' },
  { code: 'ta', label: 'தமிழ்', fullName: 'தமிழ் (Tamil)' },
  { code: 'hi', label: 'हिन्दी', fullName: 'हिन्दी (Hindi)' },
];

export const UI_STRINGS = {
  // Navigation
  nav_book: { en: 'Book Care', ta: 'சேவை பதிவு', hi: 'सेवा बुक करें' },
  nav_hospitals: { en: 'Hospitals', ta: 'மருத்துவமனை', hi: 'अस्पताल' },
  nav_recovery: { en: 'Recovery', ta: 'நல மீட்பு', hi: 'रिकवरी' },
  nav_records: { en: 'ABHA & KYC', ta: 'ABHA & ஆவணம்', hi: 'ABHA और KYC' },
  nav_track: { en: 'Live Track', ta: 'நேரடி கண்காணிப்பு', hi: 'लाइव ट्रैक' },
  nav_profile: { en: 'Profile', ta: 'சுயவிவரம்', hi: 'प्रोफ़ाइल' },
  nav_signin: { en: 'Sign in', ta: 'உள்நுழை', hi: 'साइन इन' },
  nav_signing_in: { en: 'Signing in…', ta: 'உள்நுழைகிறது…', hi: 'साइन इन हो रहा…' },

  // Mobile bottom nav
  m_book: { en: 'Book', ta: 'பதிவு', hi: 'बुक' },
  m_hospitals: { en: 'Hospitals', ta: 'மருத்துவம்', hi: 'अस्पताल' },
  m_recovery: { en: 'Recovery', ta: 'மீட்பு', hi: 'रिकवरी' },
  m_abha: { en: 'ABHA', ta: 'ABHA', hi: 'ABHA' },
  m_profile: { en: 'Profile', ta: 'சுயவிவரம்', hi: 'प्रोफ़ाइल' },

  // Medical Library Tab 8 label
  lib_tab_clinical: {
    en: 'Symptom Inference & Vitals',
    ta: 'அறிகுறி அனுமானம் & உயிர்நிலை',
    hi: 'लक्षण निष्कर्ष और वाइटल्स',
  },
  lib_tab_clinical_hint: {
    en: 'Matrix & Gartner view',
    ta: 'அட்டவணை & அறிக்கை',
    hi: 'तालिका और रिपोर्ट',
  },

  // Clinical Inference & Vitals View
  ci_badge: {
    en: 'MD Clinical Reasoning & Bedside Diagnostics Guide',
    ta: 'மருத்துவ அனுமானம் & உயிர்நிலை வழிகாட்டி',
    hi: 'नैदानिक तर्क और वाइटल्स निदान मार्गदर्शिका',
  },
  ci_title: {
    en: 'How to Infer Symptoms, Decode Routine Vitals & Match Disease Tests',
    ta: 'அறிகுறிகளை பகுப்பாய்வு செய்தல், உயிர்நிலை அளவீடு & நோய் பரிசோதனை வழிகாட்டி',
    hi: 'लक्षणों का निष्कर्ष, सामान्य वाइटल्स की समझ और रोग-जांच मिलान',
  },
  ci_subtitle: {
    en: 'Structured reasoning from symptom clues to interferences (confounders), likely inferences, bedside devices, multi-column vital/test ranges (Low → Normal → Slight High → Critical), and a Gartner-style quick clinical report.',
    ta: 'அறிகுறி முதல் தவறாக வழிநடத்தும் காரணிகள் (குறுக்கீடுகள்), சரியான அனுமானம், பரிசோதனை கருவிகள், குறைவு → இயல்பு → லேசான உயர்வு → ஆபத்தான அளவு அட்டவணை மற்றும் விரைவு அறிக்கை வரை எளிமையாக கற்க.',
    hi: 'लक्षणों के सुराग से लेकर भ्रमित करने वाले कारकों (हस्तक्षेप), संभावित निष्कर्ष, जांच उपकरण, बहु-स्तंभ तालिका (कम → सामान्य → हल्का उच्च → गंभीर) और त्वरित गार्टनर-शैली रिपोर्ट।',
  },
  ci_tab_inference: {
    en: 'Symptom Inference & Devices',
    ta: 'அறிகுறி அனுமானம் & கருவிகள்',
    hi: 'लक्षण निष्कर्ष और उपकरण',
  },
  ci_tab_matrix: {
    en: 'Vitals & Tests Table',
    ta: 'உயிர்நிலை & பரிசோதனை அட்டவணை',
    hi: 'वाइटल्स व जांच तालिका',
  },
  ci_tab_techniques: {
    en: 'Vitals Techniques',
    ta: 'அளவிடும் நுட்பங்கள்',
    hi: 'मापने की तकनीक',
  },
  ci_tab_gartner: {
    en: 'Gartner-Style Report',
    ta: 'விரைவு அறிக்கை (Gartner)',
    hi: 'त्वरित रिपोर्ट (Gartner)',
  },
  ci_search_placeholder: {
    en: 'Search symptom, vital, test, device, or disease (e.g. fever, SpO2, HbA1c, dengue)...',
    ta: 'அறிகுறி, பரிசோதனை, கருவி அல்லது நோய் தேடுங்கள் (காய்ச்சல், SpO2, HbA1c)...',
    hi: 'लक्षण, वाइटल, जांच, उपकरण या रोग खोजें (बुखार, SpO2, HbA1c)...',
  },
  ci_print: { en: 'Print View', ta: 'அச்சிடு', hi: 'प्रिंट करें' },
  ci_disclaimer: {
    en: 'Educational & Study Reference Only: Reference ranges vary slightly by lab kit, age, pregnancy, and clinical history. Always confirm diagnoses with a licensed physician. Call 108 / 112 immediately for chest pain, severe breathlessness, stroke signs, or heavy bleeding.',
    ta: 'கல்வி மற்றும் வழிகாட்டுதல் குறிப்பு மட்டுமே: ஆய்வக அளவுகள் வயது, கருவுற்ற நிலை மற்றும் இயந்திரத்திற்கு ஏற்ப சற்று மாறுபடலாம். எப்போதும் தகுதியான மருத்துவரை அணுகவும். நெஞ்சு வலி, மூச்சுத்திணறல், அதிக ரத்தப்போக்கு ஆகியவற்றுக்கு உடனே 108 / 112 அழைக்கவும்.',
    hi: 'केवल शैक्षणिक संदर्भ हेतु: सामान्य सीमाएँ आयु, लैब किट और गर्भावस्था के अनुसार थोड़ी बदल सकती हैं। हमेशा चिकित्सक से पुष्टि करें। सीने में दर्द, सांस फूलने, स्ट्रोक लक्षण या भारी रक्तस्राव में तुरंत 108 / 112 पर कॉल करें।',
  },

  // Table headers
  col_test: { en: 'Test / Vital', ta: 'பரிசோதனை / உயிர்நிலை', hi: 'जांच / वाइटल' },
  col_low: { en: 'Low / Medium-Low', ta: 'குறைவு / எச்சரிக்கை', hi: 'कम / निम्न' },
  col_normal: { en: 'Expected Normal', ta: 'எதிர்பார்க்கும் இயல்பு', hi: 'अपेक्षित सामान्य' },
  col_slight: { en: 'Slight High / Borderline', ta: 'லேசான உயர்வு / எல்லை', hi: 'हल्का उच्च / सीमावर्ती' },
  col_high: { en: 'High / Critical Alert', ta: 'அதிகம் / அவசர நிலை', hi: 'उच्च / गंभीर चेतावनी' },
  col_device: { en: 'Device / Method', ta: 'கருவி / முறை', hi: 'उपकरण / विधि' },
  col_diseases: { en: 'Diseases Requiring Test', ta: 'தேவையான நோய்கள்', hi: 'किन रोगों में ज़रूरी' },

  // Seva Buddy
  sb_button: { en: 'Seva Buddy', ta: 'சேவா நண்பன்', hi: 'सेवा बडी' },
  sb_title: { en: 'Seva Buddy Guide', ta: 'சேவா நண்பன் வழிகாட்டி', hi: 'सेवा बडी गाइड' },
  sb_subtitle: {
    en: 'Always-on helper · Navigate any feature in 1 tap',
    ta: 'எப்போதும் உடனிருக்கும் வழிகாட்டி · 1 தட்டில் திறக்கலாம்',
    hi: 'हमेशा उपलब्ध सहायक · 1 टैप में कोई भी सुविधा खोलें',
  },
  sb_greeting: {
    en: 'Vanakkam! I am Seva Buddy. Ask me about symptoms, routine vitals, lab reports, insurance/TPAs, AYUSH hospitals, anatomy, or jump directly to any section below.',
    ta: 'வணக்கம்! நான் சேவா நண்பன். அறிகுறிகள், உயிர்நிலை அளவீடுகள், ரத்தப் பரிசோதனை, காப்பீடு/TPA, ஆயுஷ் மருத்துவம், உடற்கூறியல் பற்றி கேளுங்கள் அல்லது கீழே உள்ள பிரிவைத் தேர்ந்தெடுக்கவும்.',
    hi: 'नमस्ते! मैं सेवा बडी हूँ। लक्षण, वाइटल्स, लैब रिपोर्ट, बीमा/TPA, आयुष अस्पताल, शरीर रचना के बारे में पूछें या नीचे से किसी भी अनुभाग पर तुरंत जाएँ।',
  },
  sb_placeholder: {
    en: 'Ask Seva Buddy anything (EN / தமிழ் / हिन्दी)...',
    ta: 'சேவா நண்பனிடம் கேளுங்கள் (தமிழ் / EN / हिन्दी)...',
    hi: 'सेवा बडी से कुछ भी पूछें (हिन्दी / EN / தமிழ்)...',
  },
  sb_send: { en: 'Send', ta: 'அனுப்பு', hi: 'भेजें' },
  sb_thinking: { en: 'Thinking…', ta: 'பதில் தயாராகிறது…', hi: 'जवाब तैयार हो रहा…' },
  sb_quick_nav: { en: 'Jump to Feature', ta: 'பிரிவைத் திற', hi: 'सुविधा खोलें' },
  sb_emergency: { en: '108 / 112 Emergency', ta: '108 / 112 அவசரம்', hi: '108 / 112 आपातकाल' },
  sb_note: {
    en: 'Navigation & learning assistant — not a medical diagnosis.',
    ta: 'வழிகாட்டுதல் மற்றும் கல்வி உதவி மட்டுமே — மருத்துவ நோயறிதல் அல்ல.',
    hi: 'नेविगेशन और शिक्षा सहायक — यह चिकित्सीय निदान नहीं है।',
  },
  sb_open_section: { en: 'Open section', ta: 'பிரிவைத் திற', hi: 'अनुभाग खोलें' },
} as const;

export type UiKey = keyof typeof UI_STRINGS;

interface LanguageContextValue {
  lang: AppLang;
  setLang: (next: AppLang) => void;
  t: (key: UiKey) => string;
  pick: (obj: LocalizedText) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectInitialLang(): AppLang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ta' || saved === 'hi') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLang>(detectInitialLang);

  const setLang = (next: AppLang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      t: (key: UiKey) => UI_STRINGS[key][lang] ?? UI_STRINGS[key].en,
      pick: (obj: LocalizedText) => obj[lang] ?? obj.en,
    }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'en' as AppLang,
      setLang: () => undefined,
      t: (key: UiKey) => UI_STRINGS[key].en,
      pick: (obj: LocalizedText) => obj.en,
    };
  }
  return ctx;
}

interface LanguageSwitcherProps {
  compact?: boolean;
  onDark?: boolean;
}

export function LanguageSwitcher({ compact = false, onDark = false }: LanguageSwitcherProps) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language selection"
      className={`inline-flex items-center rounded-xl border p-0.5 shrink-0 ${
        onDark
          ? 'bg-white/10 border-white/25'
          : 'bg-[#F6FAFA] border-[#DAE6E6]'
      }`}
    >
      {LANG_OPTIONS.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLang(opt.code)}
            aria-pressed={active}
            title={opt.fullName}
            className={`${
              compact ? 'min-h-[36px] px-1.5 sm:px-2 text-[10px] sm:text-[11px]' : 'min-h-[40px] px-2.5 text-[11px]'
            } rounded-lg font-semibold whitespace-nowrap transition-colors ${
              active
                ? onDark
                  ? 'bg-white text-[#0F766E]'
                  : 'bg-[#0F766E] text-white'
                : onDark
                  ? 'text-white/90 hover:bg-white/15'
                  : 'text-[#4A6066] hover:text-[#0F2429]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
