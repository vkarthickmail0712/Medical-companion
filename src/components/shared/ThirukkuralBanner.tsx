import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, HeartHandshake, Pause, Play } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface KuralSlide {
  number: number;
  chapter: { ta: string; en: string; hi: string };
  line1: string;
  line2: string;
  transliteration: string;
  meaning: {
    ta: string;
    en: string;
    hi: string;
  };
  buddyNote: {
    ta: string;
    en: string;
    hi: string;
  };
}

const KURAL_SLIDES: KuralSlide[] = [
  {
    number: 950,
    chapter: { ta: 'மருந்து (அதிகாரம் 95)', en: 'Medicine (Ch. 95)', hi: 'औषधि / चिकित्सा (अध्याय 95)' },
    line1: 'உற்றவன் தீர்ப்பான் மருந்துழைச் செல்வானென்று',
    line2: 'அப்பால் நாற்கூற்றே மருந்து.',
    transliteration: 'Urravan theerppaan marundhuzhaich selvaanendru appaal naarkoorrae marundhu.',
    meaning: {
      ta: 'நோயாளி, மருத்துவர், மருந்து, அருகில் இருந்து கவனிக்கும் உதவியாளர் — இந்த நான்கும் சேர்ந்ததே முழுமையான சிகிச்சை.',
      en: 'Patient, doctor, medicine, and the caring attender beside the bed — these four together complete true healing.',
      hi: 'रोगी, चिकित्सक, औषधि और पास रहकर सेवा करने वाला सहायक (अटेंडर) — ये चारों मिलकर पूर्ण उपचार बनाते हैं।',
    },
    buddyNote: {
      ta: 'மனித நேயம் — உழைச்செல்வான் (அருகில் இருக்கும் நண்பன்)',
      en: 'The soul of Manitha Neeyam — your trusted bedside buddy',
      hi: 'मनिद नेयम का मूल — हर पल आपके साथ एक सच्चा सहायक',
    },
  },
  {
    number: 948,
    chapter: { ta: 'மருந்து (அதிகாரம் 95)', en: 'Medicine (Ch. 95)', hi: 'औषधि / चिकित्सा (अध्याय 95)' },
    line1: 'நோய்நாடி நோய்முதல் நாடி அதுதணிக்கும்',
    line2: 'வாய்நாடி வாய்ப்பச் செயல்.',
    transliteration: 'Noynaadi noymudhal naadi adhudhanikkum vaaynaadi vaayppach seyal.',
    meaning: {
      ta: 'நோயையும், அதன் மூல காரணத்தையும், அதனைத் தணிக்கும் வழியையும் ஆராய்ந்து சரியாகச் செயல்பட வேண்டும்.',
      en: 'Diagnose the illness, seek its true root cause, choose the right remedy, and act with timely care.',
      hi: 'रोग को पहचानें, उसके मूल कारण को खोजें, उचित उपचार चुनें और सही समय पर कार्य करें।',
    },
    buddyNote: {
      ta: 'சரியான அறிகுறி குறிப்பும் பரிசோதனையும் நல மீட்பின் முதல் படி',
      en: 'Thoughtful symptom tracking & right tests guide faster recovery',
      hi: 'सही लक्षण समझ और जांच ही शीघ्र स्वास्थ्य लाभ की पहली सीढ़ी है',
    },
  },
  {
    number: 949,
    chapter: { ta: 'மருந்து (அதிகாரம் 95)', en: 'Medicine (Ch. 95)', hi: 'औषधि / चिकित्सा (अध्याय 95)' },
    line1: 'உற்றான் அளவும் பிணியளவும் காலமும்',
    line2: 'கற்றான் கருதிச் செயல்.',
    transliteration: 'Urraan alavum piniyalavum kaalamum katraan karudhich seyal.',
    meaning: {
      ta: 'நோயாளியின் நிலை, நோயின் தீவிரம், காலம் ஆகிய மூன்றையும் கருத்தில் கொண்டே தகுந்த சிகிச்சை அளிக்க வேண்டும்.',
      en: 'A wise healer always considers the patient’s condition, the severity of illness, and the right timing before acting.',
      hi: 'एक कुशल चिकित्सक रोगी की स्थिति, रोग की गंभीरता और उचित समय — तीनों को ध्यान में रखकर उपचार करता है।',
    },
    buddyNote: {
      ta: 'மருத்துவர் ஆலோசனையுடன் தனிப்பட்ட கவனிப்பு',
      en: 'Personalized care aligned with your treating doctor',
      hi: 'डॉक्टर के परामर्श के साथ व्यक्तिगत देखभाल',
    },
  },
  {
    number: 788,
    chapter: { ta: 'நட்பு (அதிகாரம் 79)', en: 'True Friendship (Ch. 79)', hi: 'सच्ची मित्रता (अध्याय 79)' },
    line1: 'உடுக்கை இழந்தவன் கைபோல ஆங்கே',
    line2: 'இடுக்கண் களைவதாம் நட்பு.',
    transliteration: 'Udukkai izhandhavan kaibola aangae idukkan kalaivadhaam natpu.',
    meaning: {
      ta: 'ஆடை நெகிழும்போது கை உடனே சென்று உதவுவது போல, துன்பம் வரும்போது விரைந்து வந்து காப்பதே உண்மையான நட்பு.',
      en: 'Like a hand that rushes instinctively to steady a slipping garment, true companionship steps in immediately during distress.',
      hi: 'जैसे वस्त्र फिसलने पर हाथ तुरंत संभालने दौड़ता है, वैसे ही संकट के समय बिना कहे मदद करना सच्चा साथ है।',
    },
    buddyNote: {
      ta: 'மருத்துவமனை வரிசையிலும் அவசரத்திலும் உடனிருக்கும் நட்பு',
      en: 'Immediate human support when your family needs it most',
      hi: 'जब परिवार को सबसे अधिक आवश्यकता हो, तब तुरंत साथ',
    },
  },
  {
    number: 72,
    chapter: { ta: 'அன்புடைமை (அதிகாரம் 8)', en: 'Compassion & Love (Ch. 8)', hi: 'प्रेम और करुणा (अध्याय 8)' },
    line1: 'அன்பிலார் எல்லாம் தமக்குரியர் அன்புடையார்',
    line2: 'என்பும் உரியர் பிறர்க்கு.',
    transliteration: 'Anbilaar ellaam thamakkuriyar anbudaiyaar enbum uriyar pirarkku.',
    meaning: {
      ta: 'அன்பில்லாதவர் எல்லாவற்றையும் தமக்கே எனக் கொள்வர்; அன்புடையவரோ தம் உயிரையும் பிறருக்காகக் கொடுத்து உதவுவர்.',
      en: 'The loveless keep everything for themselves; the compassionate give their very heart and strength to help others.',
      hi: 'प्रेमहीन लोग सब कुछ अपने लिए रखते हैं; करुणामय लोग दूसरों की सेवा में अपना सब कुछ समर्पित करते हैं।',
    },
    buddyNote: {
      ta: 'கருணையோடு கூடிய சேவையே மனித நேயம்',
      en: 'Serving every patient with warmth and dignity',
      hi: 'हर रोगी की सेवा सम्मान और करुणा के साथ',
    },
  },
  {
    number: 243,
    chapter: { ta: 'அருளுடைமை (அதிகாரம் 25)', en: 'Grace & Kindness (Ch. 25)', hi: 'दया और सहानुभूति (अध्याय 25)' },
    line1: 'அருள்சேர்ந்த நெஞ்சினார்க் கில்லை இருள்சேர்ந்த',
    line2: 'இன்னா உலகம் புகல்.',
    transliteration: 'Arulserndha nenjinaark killai irulserndha innaa ulagam pugal.',
    meaning: {
      ta: 'கருணை நிறைந்த நெஞ்சம் கொண்டவர்களுக்கு இருள் சூழ்ந்த துன்ப உலகம் ஒருபோதும் இல்லை.',
      en: 'Those whose hearts are filled with mercy and kindness never walk alone in darkness or despair.',
      hi: 'जिनके हृदय में दया और करुणा बसती है, उनके जीवन में निराशा और अंधकार कभी नहीं ठहरता।',
    },
    buddyNote: {
      ta: 'நோயின் அச்சத்தைப் போக்கும் ஆறுதல் வார்த்தையும் துணையும்',
      en: 'Calm reassurance eases hospital anxiety for patients and elders',
      hi: 'शांत और स्नेहपूर्ण साथ अस्पताल की चिंता को कम करता है',
    },
  },
  {
    number: 214,
    chapter: { ta: 'ஒப்புரவறிதல் (அதிகாரம் 22)', en: 'Social Duty (Ch. 22)', hi: 'परोपकार और कर्तव्य (अध्याय 22)' },
    line1: 'ஒத்தது அறிவான் உயிர்வாழ்வான் மற்றையான்',
    line2: 'செத்தாருள் வைக்கப் படும்.',
    transliteration: 'Otthadhu arivaan uyirvaazhvaan matraiyaan setthaarul vaikkap padum.',
    meaning: {
      ta: 'உலகின் தேவையறிந்து பிறருக்கு உதவுபவனே உண்மையில் உயிர்வாழ்பவன்; மற்றவர் உயிரற்றவருக்குச் சமம்.',
      en: 'Only the one who lives in service and harmony with society truly lives; helping one another gives life meaning.',
      hi: 'जो समाज की ज़रूरत समझकर दूसरों की मदद करता है, वास्तव में वही सच्चा जीवन जीता है।',
    },
    buddyNote: {
      ta: 'ஒவ்வொரு உதவியும் ஒரு குடும்பத்திற்கு நம்பிக்கை தரும்',
      en: 'Every helping hand brings peace of mind to a family',
      hi: 'हर मददगार हाथ एक परिवार को नई उम्मीद देता है',
    },
  },
];

export function ThirukkuralBanner() {
  const { lang, pick } = useLanguage();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % KURAL_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = KURAL_SLIDES[index];
  const prevSlide = () => setIndex((prev) => (prev - 1 + KURAL_SLIDES.length) % KURAL_SLIDES.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % KURAL_SLIDES.length);

  return (
    <section
      aria-label="Thirukkural patient care inspiration slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="bg-gradient-to-br from-[#0F2429] via-[#123A3E] to-[#0F766E] text-white rounded-2xl p-4 sm:p-5 border border-[#0F766E]/40 overflow-hidden"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2.5 flex-1 min-w-0">
          {/* Header Meta */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 text-teal-100">
              <HeartHandshake className="w-3.5 h-3.5 text-teal-200" />
              திருக்குறள் · Thirukkural · तिरुक्कुरल
            </span>
            <span className="text-teal-200 tabular-nums">
              #{current.number} · {pick(current.chapter)}
            </span>
            <span className="text-white/75 text-[11px]">· {pick(current.buddyNote)}</span>
          </div>

          {/* Original 2-Line Tamil Verse */}
          <blockquote className="space-y-0.5">
            <p className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white leading-snug">
              {current.line1}
            </p>
            <p className="font-display text-base sm:text-lg font-extrabold tracking-tight text-teal-100 leading-snug">
              {current.line2}
            </p>
            <p className="text-[11px] italic text-white/70 pt-0.5">{current.transliteration}</p>
          </blockquote>

          {/* 3-Language Meanings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
            {([
              ['ta', 'தமிழ் பொருள்', current.meaning.ta],
              ['en', 'English Meaning', current.meaning.en],
              ['hi', 'हिन्दी अर्थ', current.meaning.hi],
            ] as const).map(([code, label, text]) => {
              const highlighted = lang === code;
              return (
                <div
                  key={code}
                  className={`rounded-xl px-3 py-2 text-[11px] leading-relaxed border transition-colors ${
                    highlighted
                      ? 'bg-white/18 border-teal-200/70 text-white'
                      : 'bg-white/8 border-white/15 text-white/85'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wide text-teal-200 mb-0.5">
                    {label}
                  </div>
                  {text}
                </div>
              );
            })}
          </div>
        </div>

        {/* Slide Controls */}
        <div className="flex lg:flex-col items-center justify-between lg:justify-center gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 lg:border-l border-white/15 lg:pl-4">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous Thirukkural"
              className="w-9 h-9 rounded-lg bg-white/12 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              aria-label={paused ? 'Play Thirukkural slides' : 'Pause Thirukkural slides'}
              className="w-9 h-9 rounded-lg bg-white/12 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next Thirukkural"
              className="w-9 h-9 rounded-lg bg-white/12 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Thirukkural slides">
            {KURAL_SLIDES.map((slide, idx) => (
              <button
                key={slide.number}
                type="button"
                role="tab"
                aria-selected={idx === index}
                aria-label={`Kural ${slide.number}`}
                onClick={() => setIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === index ? 'w-5 bg-teal-200' : 'w-2 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
          <div className="text-[10px] font-mono text-white/75 tabular-nums">
            {index + 1} / {KURAL_SLIDES.length}
          </div>
        </div>
      </div>
    </section>
  );
}
