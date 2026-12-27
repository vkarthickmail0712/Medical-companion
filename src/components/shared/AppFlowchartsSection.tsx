import { useState } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  Calculator,
  Download,
  ExternalLink,
  FileText,
  HandHeart,
  HeartPulse,
  Phone,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useLanguage, type LocalizedText } from '../../i18n/LanguageContext';
import type { CareHubSubTab } from '../care/CareHubView';

export const USER_GUIDE_PDF_URL = '/manitha-neeyam-user-guide.pdf';
export const USER_GUIDE_PDF_FILENAME = 'Manitha-Neeyam-User-Guide-and-Flowchart.pdf';

type FlowId = 'booking' | 'volunteer' | 'decode' | 'recovery';

interface FlowStep {
  step: string;
  title: LocalizedText;
  detail: LocalizedText;
  highlight?: boolean;
}

interface FlowConfig {
  id: FlowId;
  tabLabel: LocalizedText;
  heading: LocalizedText;
  subheading: LocalizedText;
  ctaLabel: LocalizedText;
  targetSubTab?: CareHubSubTab;
  targetAppTab?: 'book' | 'recovery';
  Icon: typeof HeartPulse;
  steps: FlowStep[];
}

const FLOWS: FlowConfig[] = [
  {
    id: 'booking',
    tabLabel: { en: 'Book / ₹0 Seva', ta: 'முன்பதிவு / ₹0 சேவை', hi: 'बुकिंग / ₹0 सेवा' },
    heading: {
      en: 'End-to-End Hospital Attender or Free Seva (₹0) Flow',
      ta: 'மருத்துவமனை உதவியாளர் அல்லது இலவச சேவை (₹0) செயல்முறை',
      hi: 'अस्पताल अटेंडर या निःशुल्क सेवा (₹0) प्रक्रिया',
    },
    subheading: {
      en: 'Every booking supports standard transparent rates OR a 100% Free Seva Waiver for families in need.',
      ta: 'எல்லா முன்பதிவுகளிலும் வெளிப்படையான கட்டணம் அல்லது தேவைப்படும் குடும்பங்களுக்கு 100% இலவச சேவை (₹0) வசதி உள்ளது.',
      hi: 'हर बुकिंग में पारदर्शी शुल्क या ज़रूरतमंद परिवारों के लिए 100% निःशुल्क सेवा (₹0) का विकल्प है।',
    },
    ctaLabel: { en: 'Go to Booking & ₹0 Waiver', ta: 'முன்பதிவுக்குச் செல்லவும்', hi: 'बुकिंग पर जाएँ' },
    targetAppTab: 'book',
    Icon: HeartPulse,
    steps: [
      {
        step: 'STEP 1',
        title: { en: 'Choose Care Service', ta: 'சேவையைத் தேர்ந்தெடு', hi: 'सेवा चुनें' },
        detail: {
          en: 'OPD escort, bedside sitting, lab/X-ray aid, insurance desk, or home care.',
          ta: 'OPD துணை, படுக்கை பராமரிப்பு, பரிசோதனை உதவி, காப்பீட்டு பிரிவு அல்லது வீட்டுப் பராமரிப்பு.',
          hi: 'OPD सहायता, बेडसाइड देखभाल, लैब/एक्स-रे मदद, बीमा डेस्क या होम केयर।',
        },
        highlight: true,
      },
      {
        step: 'STEP 2',
        title: { en: 'Standard Fare or ₹0 Free Seva', ta: 'கட்டணம் அல்லது ₹0 இலவச சேவை', hi: 'मानक शुल्क या ₹0 निःशुल्क' },
        detail: {
          en: 'Tick "100% Free Seva Waiver" if you cannot afford fees—total drops to ₹0.',
          ta: 'கட்டணம் செலுத்த முடியாத நிலையில் "100% இலவச சேவை" என்பதைத் தேர்வு செய்க.',
          hi: 'यदि शुल्क देना संभव न हो तो "100% निःशुल्क सेवा" विकल्प चुनें—कुल ₹0।',
        },
      },
      {
        step: 'STEP 3',
        title: { en: 'Share 4-Digit Start OTP', ta: '4 இலக்க OTP பகிர்', hi: '4-अंक स्टार्ट OTP साझा करें' },
        detail: {
          en: 'Verify arrival with the Start OTP and watch live milestones, ETA & family chat.',
          ta: 'உதவியாளர் வந்ததும் OTP மூலம் உறுதி செய்து, நேரலை நிலை & குடும்ப அரட்டை பார்க்கவும்.',
          hi: 'अटेंडर के पहुँचने पर OTP से पुष्टि करें और लाइव स्थिति व चैट देखें।',
        },
      },
      {
        step: 'STEP 4',
        title: { en: 'End OTP, Summary & Review', ta: 'முடிவு OTP & மதிப்பீடு', hi: 'एंड OTP और समीक्षा' },
        detail: {
          en: 'Close visit with End OTP, view ₹0/invoice receipt & share feedback.',
          ta: 'முடிவு OTP உடன் நிறைவு செய்து, ரசீது & கருத்து பதிவிடவும்.',
          hi: 'एंड OTP से विज़िट पूर्ण करें, रसीद देखें और फीडबैक साझा करें।',
        },
        highlight: true,
      },
    ],
  },
  {
    id: 'volunteer',
    tabLabel: { en: 'Volunteer Module', ta: 'தன்னார்வலர் பகுதி', hi: 'स्वयंसेवक मॉड्यूल' },
    heading: {
      en: 'How Free Seva Volunteers Join & Help Families',
      ta: 'இலவச சேவை தன்னார்வலர்கள் இணைந்து உதவும் முறை',
      hi: 'निःशुल्क सेवा स्वयंसेवक कैसे जुड़ें और सहायता करें',
    },
    subheading: {
      en: 'Anyone with genuine seva spirit—students, teachers, retired staff, or citizens—can register and serve safely.',
      ta: 'சேவை மனப்பான்மை கொண்ட மாணவர்கள், ஆசிரியர்கள், ஓய்வூதியர்கள் யாரும் பாதுகாப்பாகப் பதிவு செய்து உதவலாம்.',
      hi: 'सेवा भाव रखने वाले छात्र, शिक्षक, सेवानिवृत्त कर्मी या नागरिक निःशुल्क पंजीकरण कर सकते हैं।',
    },
    ctaLabel: { en: 'Open Volunteer Module', ta: 'தன்னார்வலர் பகுதியைத் திற', hi: 'स्वयंसेवक मॉड्यूल खोलें' },
    targetSubTab: 'seva',
    Icon: HandHeart,
    steps: [
      {
        step: 'JOIN 1',
        title: { en: 'Open Free Seva Volunteer Hub', ta: 'தன்னார்வலர் மையத்தைத் திற', hi: 'स्वयंसेवक केंद्र खोलें' },
        detail: {
          en: 'Tap Volunteer in the floating dock or under Offers / Seva menus.',
          ta: 'மிதக்கும் பட்டியல் அல்லது சலுகைகள் மெனுவில் தன்னார்வலர் என்பதைக் கிளிக் செய்க.',
          hi: 'फ़्लोटिंग डॉक या ऑफ़र मेनू से स्वयंसेवक खोलें।',
        },
        highlight: true,
      },
      {
        step: 'JOIN 2',
        title: { en: 'Add Area, Hours & Languages', ta: 'பகுதி, நேரம் & மொழிகள்', hi: 'क्षेत्र, समय व भाषाएँ जोड़ें' },
        detail: {
          en: 'List your locality, Tamil/English/Hindi fluency, and weekday/weekend availability.',
          ta: 'உங்கள் பகுதி, பேசும் மொழிகள் மற்றும் உதவக்கூடிய நேரத்தை உள்ளிடவும்.',
          hi: 'अपना क्षेत्र, भाषा और उपलब्ध समय दर्ज करें।',
        },
      },
      {
        step: 'JOIN 3',
        title: { en: 'Choose Non-Clinical Skills', ta: 'மருத்துவம் அல்லாத உதவி', hi: 'गैर-चिकित्सीय सेवा चुनें' },
        detail: {
          en: 'OPD queues, wheelchair support, reading forms, and calm bedside presence only.',
          ta: 'வரிசை, சக்கர நாற்காலி, படிவ விளக்கம் மற்றும் அமைதியான துணை மட்டுமே.',
          hi: 'OPD कतार, व्हीलचेयर, फ़ॉर्म पढ़ने और साथ रहने में सहायता मात्र।',
        },
      },
      {
        step: 'JOIN 4',
        title: { en: 'Serve with Safety & 108 Rule', ta: 'பாதுகாப்பு & 108 விதி', hi: 'सुरक्षा व 108 नियम' },
        detail: {
          en: 'No injections/doses/PINs. For emergencies always dial 108 / 112 immediately.',
          ta: 'ஊசி/மருந்து மாற்றம் கூடாது. அவசர நிலைக்கு உடனே 108 / 112 அழைக்கவும்.',
          hi: 'इंजेक्शन या खुराक बदलाव नहीं। आपातकाल में तुरंत 108 / 112 पर कॉल करें।',
        },
        highlight: true,
      },
    ],
  },
  {
    id: 'decode',
    tabLabel: { en: 'Decode & Cost Calc', ta: 'டிகோட் & செலவு கணிப்பான்', hi: 'डिकोड व लागत कैलकुलेटर' },
    heading: {
      en: 'Decode Reports, Medicines & 10 km Cost Calculator',
      ta: 'அறிக்கைகள், மருந்துகள் & 10 கி.மீ செலவு கணிப்பு முறை',
      hi: 'रिपोर्ट, दवा व 10 किमी लागत कैलकुलेटर प्रक्रिया',
    },
    subheading: {
      en: 'Understand what symptoms, lab tests, devices, medicines, and insurance policies mean before visiting a hospital.',
      ta: 'மருத்துவமனை செல்லும் முன் அறிகுறிகள், பரிசோதனைகள், மருந்துகள் மற்றும் காப்பீட்டு விவரங்களை எளிதாகப் புரிந்துகொள்ளுங்கள்.',
      hi: 'अस्पताल जाने से पहले लक्षण, जांच, दवा और बीमा विवरण आसानी से समझें।',
    },
    ctaLabel: { en: 'Open Decode Center', ta: 'டிகோட் மையத்தைத் திற', hi: 'डिकोड सेंटर खोलें' },
    targetSubTab: 'decode',
    Icon: Activity,
    steps: [
      {
        step: 'PATH 1',
        title: { en: 'Symptoms & Vitals Check', ta: 'அறிகுறி & முக்கிய அளவுகள்', hi: 'लक्षण और वाइटल्स जांच' },
        detail: {
          en: 'Check normal/high/low BP, SpO2, sugar & which hospital department fits best.',
          ta: 'BP, SpO2, சர்க்கரை அளவுகள் மற்றும் சரியான மருத்துவத் துறையைப் பாருங்கள்.',
          hi: 'BP, SpO2, शुगर और सही अस्पताल विभाग की जानकारी देखें।',
        },
        highlight: true,
      },
      {
        step: 'PATH 2',
        title: { en: 'Labs, Devices & Medicines', ta: 'பரிசோதனை & மருந்து விளக்கம்', hi: 'लैब, उपकरण और दवा जानकारी' },
        detail: {
          en: 'Learn medicine purpose, before/after food timing & daily disease routines.',
          ta: 'மருந்தின் பயன், உணவுக்கு முன்/பின் மற்றும் தினசரி பராமரிப்பு வழிகாட்டல்.',
          hi: 'दवा का उद्देश्य, भोजन से पहले/बाद समय और दिनचर्या सलाह।',
        },
      },
      {
        step: 'PATH 3',
        title: { en: 'OPD / IPD Cost & Insurance', ta: 'OPD / IPD செலவு & காப்பீடு', hi: 'OPD / IPD लागत व बीमा' },
        detail: {
          en: 'Compare hospital tiers plus insurance offers, merits & demerits side by side.',
          ta: 'மருத்துவமனை கட்டணங்கள் மற்றும் காப்பீட்டு நன்மை/தீமைகளை ஒப்பிடுங்கள்.',
          hi: 'अस्पताल खर्च और बीमा के लाभ-हानि की तुलना करें।',
        },
      },
      {
        step: 'PATH 4',
        title: { en: '10 km Meds & Lab Quotes', ta: '10 கி.மீ மருந்து & லேப் விலை', hi: '10 किमी दवा व लैब कोट्स' },
        detail: {
          en: 'Compare generic Jan Aushadhi, pharmacy apps & nearby diagnostic center quotes.',
          ta: 'மருந்து ஆப்கள் மற்றும் அருகிலுள்ள லேப் விலைகளை ஒப்பிட்டு சேமிக்கவும்.',
          hi: 'जेनेरिक दवा, फ़ार्मेसी ऐप और नज़दीकी लैब दरों की तुलना करें।',
        },
        highlight: true,
      },
    ],
  },
  {
    id: 'recovery',
    tabLabel: { en: 'Recovery & Claims', ta: 'மீட்பு & காப்பீட்டு க்ளெய்ம்', hi: 'रिकवरी व क्लेम' },
    heading: {
      en: 'Post-Treatment Safety, Double-Dose Guard & Claim SLAs',
      ta: 'சிகிச்சைக்குப் பின் பாதுகாப்பு, மருந்து பதிவு & க்ளெய்ம் SLA',
      hi: 'उपचार के बाद सुरक्षा, डबल-डोज़ बचाव और क्लेम SLA',
    },
    subheading: {
      en: 'Designed for bedside safety with clear patient headers, localized 100.4°F / 108 alerts, and IRDAI 1h / 3h clocks.',
      ta: 'நோயாளி பெயர் பட்டை, தமிழ் 100.4°F / 108 எச்சரிக்கை மற்றும் IRDAI 1மணி / 3மணி நேர கண்காணிப்பு.',
      hi: 'रोगी नाम बैनर, 100.4°F / 108 अलर्ट और IRDAI 1 घंटे / 3 घंटे SLA ट्रैकर।',
    },
    ctaLabel: { en: 'Open Recovery & Claims', ta: 'மீட்பு பகுதியைத் திற', hi: 'रिकवरी व क्लेम खोलें' },
    targetAppTab: 'recovery',
    Icon: ShieldCheck,
    steps: [
      {
        step: 'SAFE 1',
        title: { en: 'Verify Active Patient Banner', ta: 'நோயாளி பெயரை உறுதி செய்', hi: 'सक्रिय रोगी नाम जांचें' },
        detail: {
          en: 'Confirm "Caring for: [Name]" pinned at top before logging any dose or vitals.',
          ta: 'மருந்து பதிவு செய்வதற்கு முன் மேலுள்ள நோயாளி பெயரை உறுதிப்படுத்தவும்.',
          hi: 'दवा लॉग करने से पहले ऊपर दिए रोगी के नाम की पुष्टि करें।',
        },
        highlight: true,
      },
      {
        step: 'SAFE 2',
        title: { en: 'Double-Dose Timestamp Guard', ta: 'இரட்டை மருந்து தடுப்பு', hi: 'डबल-डोज़ सुरक्षा लॉग' },
        detail: {
          en: 'Shows "Given by [Name] at HH:MM" so family helpers never repeat the same dose.',
          ta: '"கொடுத்தவர் பெயர் & நேரம்" காட்டப்படுவதால் தவறுதலாக மீண்டும் கொடுக்காது.',
          hi: '"दिया गया: नाम व समय" दिखता है जिससे दोहरी खुराक नहीं होती।',
        },
      },
      {
        step: 'SAFE 3',
        title: { en: 'Red-Flag (100.4°F) & ER Card', ta: 'அவசர எச்சரிக்கை & குரல் அட்டை', hi: 'रेड-फ़्लैग व वॉइस कार्ड' },
        detail: {
          en: 'Sticky alert separates pink ooze vs soaking gauze & reads 5-line ER card aloud.',
          ta: '100.4°F / ரத்தப்போக்கு எச்சரிக்கை + 108 அழைப்பு & 5-வரி குரல் குறிப்பு அட்டை.',
          hi: '100.4°F / ब्लीडिंग अलर्ट + 108 कॉल और 5-लाइन वॉइस कार्ड।',
        },
      },
      {
        step: 'SAFE 4',
        title: { en: 'Who Acts Next & IRDAI SLA', ta: 'அடுத்த நடவடிக்கை & SLA', hi: 'अगला कदम व SLA' },
        detail: {
          en: 'Clear [You] / [Insurer] / [Hospital] owner badges with 1h pre-auth & 3h discharge clocks.',
          ta: 'அடுத்த பொறுப்பு யார் என்பதையும் 1h / 3h காப்பீட்டு நேரத்தையும் தெளிவாகப் பாருங்கள்.',
          hi: 'स्पष्ट [आप] / [बीमा] / [अस्पताल] टैग और 1h / 3h SLA ट्रैकिंग।',
        },
        highlight: true,
      },
    ],
  },
];

interface AppFlowchartsSectionProps {
  onNavigateCare?: (subTab: CareHubSubTab) => void;
  onNavigateApp?: (tab: 'book' | 'recovery') => void;
}

export function AppFlowchartsSection({ onNavigateCare, onNavigateApp }: AppFlowchartsSectionProps) {
  const { pick } = useLanguage();
  const [activeFlowId, setActiveFlowId] = useState<FlowId>('booking');
  const activeFlow = FLOWS.find((f) => f.id === activeFlowId) || FLOWS[0];
  const ActiveIcon = activeFlow.Icon;

  return (
    <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-5">
      {/* Direct PDF Attachment Banner */}
      <div className="rounded-2xl bg-[#0F2429] text-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-[#0F766E] flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
              {pick({
                en: 'Official App Guide & Flowchart Attachment (PDF · 3 Pages)',
                ta: 'அதிகாரப்பூர்வ வழிகாட்டி & செயல்முறைப் படம் (PDF · 3 பக்கங்கள்)',
                hi: 'आधिकारिक ऐप गाइड और फ़्लोचार्ट अटैचमेंट (PDF · 3 पेज)',
              })}
            </div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-white mt-0.5">
              {pick({
                en: 'Manitha Neeyam Complete User Guide & Volunteer Handbook',
                ta: 'மனிதநேயம் முழுப் பயன்பாட்டு & தன்னார்வலர் வழிகாட்டி (PDF)',
                hi: 'मनिथ नेयम संपूर्ण यूज़र गाइड और स्वयंसेवक पुस्तिका (PDF)',
              })}
            </h3>
            <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
              {pick({
                en: 'Includes visual flowcharts for Booking, ₹0 Free Seva Volunteers, Decode & Calculator, Safety Alerts (100.4°F / 108), ABHA, and IRDAI SLAs.',
                ta: 'முன்பதிவு, ₹0 தன்னார்வலர் சேவை, டிகோட், செலவு கணிப்பான், 108 எச்சரிக்கை, ABHA மற்றும் காப்பீட்டு SLA விளக்கப்படங்கள் அடங்கும்.',
                hi: 'बुकिंग, ₹0 स्वयंसेवक सेवा, डिकोड, कैलकुलेटर, 108 अलर्ट, ABHA और IRDAI SLA के विज़ुअल फ़्लोचार्ट शामिल।',
              })}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href={USER_GUIDE_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-teal-50 text-[#0F2429] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-[#0F766E]" />
            {pick({ en: 'Open PDF Guide', ta: 'PDF திற', hi: 'PDF खोलें' })}
          </a>
          <a
            href={USER_GUIDE_PDF_URL}
            download={USER_GUIDE_PDF_FILENAME}
            className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#14B8A6] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" />
            {pick({ en: 'Download PDF', ta: 'PDF பதிவிறக்கம்', hi: 'PDF डाउनलोड' })}
          </a>
        </div>
      </div>

      {/* Flowchart Switcher */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-[#0F2429]">
              {pick({
                en: 'Interactive Process Flowcharts (Step by Step)',
                ta: 'எளிய செயல்முறை விளக்கப்படங்கள் (படிப்படியாக)',
                hi: 'इंटरैक्टिव प्रक्रिया फ़्लोचार्ट (चरण-दर-चरण)',
              })}
            </h3>
            <p className="text-xs text-[#4A6066]">
              {pick({
                en: 'Pick a topic below to see how every workflow connects across the app.',
                ta: 'ஒவ்வொரு பகுதியும் எவ்வாறு செயல்படுகிறது என்பதைக் கீழே பார்க்கவும்.',
                hi: 'नीचे विषय चुनें और जानें कि प्रत्येक प्रक्रिया कैसे काम करती है।',
              })}
            </p>
          </div>
          <a
            href="tel:108"
            className="min-h-[40px] px-3 rounded-xl bg-[#FEF2F2] border border-red-200 text-[#B91C1C] text-xs font-bold inline-flex items-center gap-1.5 self-start"
          >
            <Phone className="w-3.5 h-3.5" />
            108 / 112
          </a>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="App process flowcharts">
          {FLOWS.map((flow) => {
            const Icon = flow.Icon;
            const active = flow.id === activeFlow.id;
            return (
              <button
                key={flow.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFlowId(flow.id)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {pick(flow.tabLabel)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Visual Flowchart Diagram */}
      <div className="rounded-2xl bg-[#F6FAFA] border border-[#DAE6E6] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#E6F4F3] text-[#0F766E] flex items-center justify-center shrink-0 mt-0.5">
              <ActiveIcon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display text-sm sm:text-base font-bold text-[#0F2429]">
                {pick(activeFlow.heading)}
              </h4>
              <p className="text-xs text-[#4A6066] mt-0.5">{pick(activeFlow.subheading)}</p>
            </div>
          </div>

          {(activeFlow.targetSubTab && onNavigateCare) || (activeFlow.targetAppTab && onNavigateApp) ? (
            <button
              type="button"
              onClick={() => {
                if (activeFlow.targetSubTab && onNavigateCare) {
                  onNavigateCare(activeFlow.targetSubTab);
                } else if (activeFlow.targetAppTab && onNavigateApp) {
                  onNavigateApp(activeFlow.targetAppTab);
                }
              }}
              className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start"
            >
              {activeFlow.id === 'volunteer' ? (
                <UserPlus className="w-3.5 h-3.5" />
              ) : activeFlow.id === 'decode' ? (
                <Calculator className="w-3.5 h-3.5" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
              <span>{pick(activeFlow.ctaLabel)}</span>
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-11 gap-2 items-stretch">
          {activeFlow.steps.map((s, idx) => (
            <div key={s.step} className="contents">
              <div
                className={`lg:col-span-2 rounded-xl border p-3.5 flex flex-col gap-1.5 ${
                  s.highlight
                    ? 'bg-[#E6F4F3] border-[#0F766E]/50'
                    : 'bg-white border-[#DAE6E6]'
                }`}
              >
                <div
                  className={`text-[10px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded w-fit ${
                    s.highlight ? 'bg-[#0F766E] text-white' : 'bg-[#0F2429] text-white'
                  }`}
                >
                  {s.step}
                </div>
                <div className="font-display text-xs sm:text-sm font-bold text-[#0F2429] leading-snug">
                  {pick(s.title)}
                </div>
                <p className="text-[11px] text-[#4A6066] leading-relaxed">{pick(s.detail)}</p>
              </div>
              {idx < activeFlow.steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="lg:col-span-1 flex items-center justify-center py-0.5 text-[#0F766E]"
                >
                  <ArrowRight className="hidden lg:block w-5 h-5" />
                  <ArrowDown className="lg:hidden w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
