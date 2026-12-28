import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  HeartHandshake,
  HelpCircle,
  Mail,
  MessageSquarePlus,
  Phone,
  Search,
  Send,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Star,
  Target,
  Trash2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useLanguage, type LocalizedText } from '../../i18n/LanguageContext';
import { AppFlowchartsSection } from '../shared/AppFlowchartsSection';
import type { CareHubSubTab } from './CareHubView';

const SUPPORT_QUERIES_KEY = 'manithaneeyam_support_queries_v1';
const REVIEWS_KEY = 'manitha_neeyam_reviews_v1';
const ADMIN_DIRECTOR_EMAIL = 'vkarthickmail0712@gmail.com';

type SupportTab = 'faqs' | 'query' | 'write' | 'about' | 'reviews' | 'social';

interface UserReview {
  id: string;
  name: string;
  role: 'Patient' | 'Family Caregiver' | 'Medical Student' | 'Hospital Desk';
  rating: number;
  comment: string;
  date: string;
}

const SEEDED_REVIEWS: UserReview[] = [
  {
    id: 'rev-1',
    name: 'Arjun R.',
    role: 'Family Caregiver',
    rating: 5,
    comment: 'Booked an OPD escort for my father’s cardiology review. Clear OTP updates, bill photos, and zero confusion.',
    date: 'Sample pilot review',
  },
  {
    id: 'rev-2',
    name: 'Dr. Kavitha S.',
    role: 'Medical Student',
    rating: 5,
    comment: 'The Decode Center combining vitals ranges, lab decoding, medicine before/after food rules, and device physics is super practical.',
    date: 'Sample pilot review',
  },
  {
    id: 'rev-3',
    name: 'Priya M.',
    role: 'Patient',
    rating: 4,
    comment: 'Tamil, English & Hindi switcher helped my parents read Thirukkural and discharge instructions comfortably.',
    date: 'Sample pilot review',
  },
];

interface FaqItem {
  id: string;
  category: 'Booking & Care' | 'ABHA & Records' | 'Insurance & TPAs' | 'Student & Learning' | 'Privacy & Safety';
  q: LocalizedText;
  a: LocalizedText;
}

interface SupportQuery {
  id: string;
  createdAt: string;
  category: string;
  priority: 'Normal' | 'Urgent' | 'Feedback';
  name: string;
  contact: string;
  subject: string;
  message: string;
  status: 'Open' | 'Resolved';
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Booking & Care',
    q: {
      en: 'How quickly can I book a verified hospital attender or medical escort?',
      ta: 'சரிபார்க்கப்பட்ட மருத்துவமனை உதவியாளரை எவ்வளவு விரைவில் பதிவு செய்யலாம்?',
      hi: 'मैं सत्यापित अस्पताल अटेंडर या मेडिकल एस्कॉर्ट कितनी जल्दी बुक कर सकता हूँ?',
    },
    a: {
      en: 'Scheduled bookings work for any future date across Chennai hospitals. For urgent visits, choose Urgent Assist and confirm the handover OTP upon arrival. For life-threatening emergencies, always call 108 / 112 immediately.',
      ta: 'சென்னை மருத்துவமனைகளில் எந்த தேதிக்கான முன்பதிவையும் செய்யலாம். அவசர தேவைக்கு Urgent Assist தேர்வு செய்து OTP மூலம் உறுதி செய்யவும். உயிருக்கு ஆபத்தான நிலைக்கு உடனே 108 / 112 அழைக்கவும்.',
      hi: 'चेन्नई के अस्पतालों के लिए आप किसी भी तारीख हेतु बुकिंग कर सकते हैं। तत्काल सहायता के लिए Urgent Assist चुनें और OTP से पुष्टि करें। जानलेवा आपातकाल में तुरंत 108 / 112 पर कॉल करें।',
    },
  },
  {
    id: 'faq-2',
    category: 'Booking & Care',
    q: {
      en: 'Can an attender give injections or change my doctor’s medicine dose?',
      ta: 'மருத்துவமனை உதவியாளர் ஊசி போடலாமா அல்லது மருந்து அளவை மாற்றலாமா?',
      hi: 'क्या अटेंडर इंजेक्शन लगा सकते हैं या डॉक्टर की दवा की खुराक बदल सकते हैं?',
    },
    a: {
      en: 'No. Non-clinical attenders help with wheelchairs, queues, pharmacy runs, discharge desks, lab navigation, food/hygiene support, and calm bedside presence. Clinical injections and dose changes must always be done by licensed doctors or nurses.',
      ta: 'இல்லை. உதவியாளர்கள் சக்கர நாற்காலி, வரிசை, மருந்தகம், பில்லிங், ஆய்வக வழிகாட்டுதல் மற்றும் துணையாக இருக்க மட்டுமே உதவுவார்கள். ஊசி மற்றும் மருந்து மாற்றங்களை மருத்துவர்கள் அல்லது செவிலியர்கள் மட்டுமே செய்ய வேண்டும்.',
      hi: 'नहीं। अटेंडर व्हीलचेयर, कतार, फ़ार्मेसी, बिलिंग, लैब मार्गदर्शन और देखभाल में सहायता करते हैं। इंजेक्शन और दवा की खुराक में बदलाव केवल डॉक्टर या पंजीकृत नर्स द्वारा किया जाना चाहिए।',
    },
  },
  {
    id: 'faq-3',
    category: 'Insurance & TPAs',
    q: {
      en: 'Where can I compare IT company default TPAs, insurance plans, and government schemes?',
      ta: 'IT நிறுவனங்களின் TPA, காப்பீட்டுத் திட்டங்கள் மற்றும் அரசு திட்டங்களை எங்கே ஒப்பிடலாம்?',
      hi: 'मैं IT कंपनियों के TPA, बीमा योजनाओं और सरकारी योजनाओं की तुलना कहाँ कर सकता हूँ?',
    },
    a: {
      en: 'Open Hospitals & Care Hub → Policy Decode. You will find Policybazaar-style archetype benchmarks, IT company GMC/TPA pairings (e.g., Medi Assist, Paramount, FHPL), cashless checklists, and PM-JAY / CMCHIS / CGHS / state schemes.',
      ta: 'மருத்துவமனை பிரிவு → Policy Decode என்பதைத் திறக்கவும். அங்கே காப்பீட்டு ஒப்பீடு, IT நிறுவனங்களின் GMC/TPA விவரங்கள், Cashless வழிகாட்டி மற்றும் PM-JAY / CMCHIS / CGHS திட்டங்களைக் காணலாம்.',
      hi: 'अस्पताल अनुभाग → Policy Decode खोलें। यहाँ बीमा प्लान बेंचमार्क, IT कंपनी GMC/TPA जानकारी, कैशलेस चेकलिस्ट और PM-JAY / CMCHIS / CGHS योजनाएँ उपलब्ध हैं।',
    },
  },
  {
    id: 'faq-4',
    category: 'Student & Learning',
    q: {
      en: 'What is inside the Student Study & Research Library?',
      ta: 'மாணவர் படிப்பு மற்றும் ஆராய்ச்சி நூலகத்தில் என்ன உள்ளது?',
      hi: 'छात्र अध्ययन और अनुसंधान पुस्तकालय में क्या उपलब्ध है?',
    },
    a: {
      en: 'It includes 8 complete learning tabs: Core Textbooks, Online Open Portals (PubMed/StatPearls/Shodhganga), YouTube Lecture Channels, PhD Thesis Blueprints, Global/India/State Research Hubs, Body Tests & Lab Decoder, Medical Devices & Physics, and Symptom Inference & Vitals (with Gartner-style report).',
      ta: 'இதில் 8 முழுமையான பிரிவுகள் உள்ளன: பாடநூல்கள், ஆன்லைன் குறிப்புகள், YouTube விரிவுரைகள், PhD ஆராய்ச்சி வழிகாட்டி, உலக/இந்திய/மாநில ஆராய்ச்சி, ரத்தப் பரிசோதனை விளக்கம், மருத்துவ கருவிகளின் அறிவியல், மற்றும் அறிகுறி அனுமானம் & உயிர்நிலை அட்டவணை.',
      hi: 'इसमें 8 पूर्ण अनुभाग हैं: पाठ्यपुस्तकें, ऑनलाइन पोर्टल, YouTube व्याख्यान, PhD थीसिस ब्लूप्रिंट, वैश्विक/भारत/राज्य शोध केंद्र, लैब टेस्ट डिकोडर, मेडिकल डिवाइस भौतिकी, और लक्षण निष्कर्ष व वाइटल्स तालिका।',
    },
  },
  {
    id: 'faq-5',
    category: 'Student & Learning',
    q: {
      en: 'Are the Symptom Inference ranges and Body Anatomy map a medical diagnosis?',
      ta: 'அறிகுறி அனுமானம் மற்றும் உடற்கூறியல் வரைபடம் மருத்துவ நோயறிதலா?',
      hi: 'क्या लक्षण निष्कर्ष सीमाएँ और शरीर रचना मानचित्र चिकित्सीय निदान हैं?',
    },
    a: {
      en: 'No. They are structured educational tools for students, caregivers, and families to prepare smarter questions for doctors and spot red flags early. Always confirm any test interpretation or treatment plan with a licensed physician.',
      ta: 'இல்லை. இவை மாணவர்கள் மற்றும் குடும்பத்தினர் மருத்துவர்களிடம் சரியான கேள்விகளைக் கேட்கவும் ஆபத்தான அறிகுறிகளை முன்கூட்டியே அறியவும் உதவும் கல்வி கருவிகள் மட்டுமே.',
      hi: 'नहीं। ये छात्रों और परिवारों के लिए डॉक्टर से बेहतर प्रश्न पूछने और खतरे के संकेतों को जल्दी पहचानने के शैक्षणिक उपकरण हैं। किसी भी जांच की पुष्टि चिकित्सक से ही करें।',
    },
  },
  {
    id: 'faq-6',
    category: 'ABHA & Records',
    q: {
      en: 'How does the app protect my ABHA ID, discharge papers, and support queries?',
      ta: 'எனது ABHA ID, மருத்துவ ஆவணங்கள் மற்றும் வினவல்கள் எவ்வாறு பாதுகாக்கப்படுகின்றன?',
      hi: 'ऐप मेरी ABHA ID, डिस्चार्ज पेपर और प्रश्नों की सुरक्षा कैसे करता है?',
    },
    a: {
      en: 'DPDP consents start unticked by default, demo/local study records stay on your own browser storage unless you sign in and save to your private cloud account, and you can export or remove your local entries anytime.',
      ta: 'DPDP ஒப்புதல் இயல்பாகவே தேர்ந்தெடுக்கப்படாமல் இருக்கும். உங்கள் உள்ளூர் சேமிப்புகள் உங்களுடைய உலாவியிலேயே பாதுகாப்பாக இருக்கும்; எப்போது வேண்டுமானாலும் ஏற்றுமதி அல்லது நீக்கலாம்.',
      hi: 'DPDP सहमतियाँ डिफ़ॉल्ट रूप से अनचेक रहती हैं। स्थानीय अध्ययन व टिकट रिकॉर्ड आपके ब्राउज़र में ही रहते हैं, और आप उन्हें कभी भी हटा या निर्यात कर सकते हैं।',
    },
  },
  {
    id: 'faq-7',
    category: 'Privacy & Safety',
    q: {
      en: 'How do I switch between English, Tamil, and Hindi?',
      ta: 'English, தமிழ் மற்றும் हिन्दी ஆகிய மொழிகளுக்கு எவ்வாறு மாறுவது?',
      hi: 'मैं English, தமிழ் और हिन्दी भाषाओं के बीच कैसे स्विच करूँ?',
    },
    a: {
      en: 'Use the EN | தமிழ் | हिन्दी switcher in the top bar (or inside the floating Seva Buddy chat header). Your selection is saved automatically and also tells Seva Buddy which language to reply in.',
      ta: 'மேல் பட்டையில் (அல்லது Seva Buddy உள்ளே) உள்ள EN | தமிழ் | हिन्दी பொத்தானைப் பயன்படுத்தவும். உங்கள் தேர்வு சேமிக்கப்பட்டு Seva Buddy அதே மொழியில் பதிலளிக்கும்.',
      hi: 'शीर्ष बार में (या फ़्लोटिंग सेवा बडी चैट के अंदर) EN | தமிழ் | हिन्दी बटन दबाएँ। आपकी पसंद सुरक्षित रहती है और सेवा बडी उसी भाषा में उत्तर देगा।',
    },
  },
  {
    id: 'faq-8',
    category: 'Privacy & Safety',
    q: {
      en: 'How long does it take to get a response after I raise a query?',
      ta: 'நான் கேள்வி பதிவு செய்த பிறகு எவ்வளவு நேரத்தில் பதில் கிடைக்கும்?',
      hi: 'प्रश्न दर्ज करने के बाद कितने समय में उत्तर मिलेगा?',
    },
    a: {
      en: 'Urgent booking/care queries target < 2 hours SLA. Standard queries, student/library suggestions, and insurance desk inquiries target within 24 working hours. For immediate medical emergencies, call 108 / 112.',
      ta: 'அவசர உதவி கேள்விகளுக்கு 2 மணி நேரத்திற்குள் பதில். பொதுவான கேள்விகள், படிப்பு மற்றும் காப்பீட்டு வினவல்களுக்கு 24 மணி நேரத்திற்குள் பதில். அவசரத்திற்கு 108 / 112 அழைக்கவும்.',
      hi: 'तत्काल बुकिंग प्रश्नों का लक्ष्य 2 घंटे से कम है। सामान्य, छात्र और बीमा प्रश्नों का उत्तर 24 कार्य घंटों के भीतर दिया जाता है। आपातकाल के लिए 108 / 112 पर कॉल करें।',
    },
  },
];

const SOCIAL_HANDLES = [
  {
    id: 'soc-yt',
    platform: 'YouTube',
    handle: '@ManithaNeeyamCare',
    purpose: {
      en: 'Hospital walk-throughs, vitals tutorials, Tamil/Hindi/English awareness videos',
      ta: 'மருத்துவமனை வழிகாட்டுதல், உயிர்நிலை விளக்கம் மற்றும் விழிப்புணர்வு காணொளிகள்',
      hi: 'अस्पताल गाइड, वाइटल्स ट्यूटोरियल और जागरूकता वीडियो',
    },
    url: 'https://www.youtube.com/',
    tone: 'bg-red-50 text-red-700 border-red-200',
  },
  {
    id: 'soc-ig',
    platform: 'Instagram',
    handle: '@manitha.neeyam',
    purpose: {
      en: 'Daily vaccine timeline reels, lab test decoding carousels & caregiver tips',
      ta: 'தினசரி தடுப்பூசி கால அட்டவணை, ரத்தப் பரிசோதனை & பராமரிப்பாளர் குறிப்புகள்',
      hi: 'दैनिक टीकाकरण रील्स, लैब टेस्ट डिकोडिंग और देखभाल टिप्स',
    },
    url: 'https://www.instagram.com/',
    tone: 'bg-pink-50 text-pink-700 border-pink-200',
  },
  {
    id: 'soc-x',
    platform: 'X (Twitter)',
    handle: '@ManithaNeeyamIN',
    purpose: {
      en: 'Seasonal outbreak alerts, IRDAI/PM-JAY updates & platform announcements',
      ta: 'பருவ நோய்கள் எச்சரிக்கை, காப்பீட்டு மாற்றங்கள் & புதிய அறிவிப்புகள்',
      hi: 'मौसमी बीमारी अलर्ट, IRDAI/PM-JAY अपडेट और घोषणाएँ',
    },
    url: 'https://x.com/',
    tone: 'bg-slate-100 text-slate-800 border-slate-300',
  },
  {
    id: 'soc-li',
    platform: 'LinkedIn',
    handle: 'Manitha Neeyam Healthcare',
    purpose: {
      en: 'Hospital B2B partnerships, TPA integrations, clinical research & careers',
      ta: 'மருத்துவமனை கூட்டாண்மை, TPA இணைப்புகள், ஆராய்ச்சி & வேலைவாய்ப்பு',
      hi: 'अस्पताल साझेदारी, TPA एकीकरण, शोध और करियर',
    },
    url: 'https://www.linkedin.com/',
    tone: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 'soc-wa',
    platform: 'WhatsApp Channel',
    handle: 'Manitha Neeyam Health Desk',
    purpose: {
      en: 'Verified camp schedules, Tamil/Hindi health bulletins & seasonal checklists',
      ta: 'மருத்துவ முகாம் விவரங்கள், பருவ கால ஆரோக்கிய செய்திகள் & வழிகாட்டி',
      hi: 'स्वास्थ्य शिविर शेड्यूल, हिन्दी/तमिल बुलेटिन और चेकलिस्ट',
    },
    url: 'https://whatsapp.com/',
    tone: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'soc-tg',
    platform: 'Telegram Study Group',
    handle: '@ManithaNeeyamScholars',
    purpose: {
      en: 'MBBS, MD/MS & PhD peer notes, Shodhganga links & weekly case quizzes',
      ta: 'MBBS, MD/MS & PhD குறிப்புகள், ஆராய்ச்சி இணைப்புகள் & வாராந்திர வினாடி வினா',
      hi: 'MBBS, MD/MS और PhD नोट्स, शोध लिंक और साप्ताहिक क्विज़',
    },
    url: 'https://t.me/',
    tone: 'bg-sky-50 text-sky-700 border-sky-200',
  },
];

interface HelpSupportHubViewProps {
  initialSubTab?: SupportTab;
  onSubTabChange?: (sub: SupportTab) => void;
  onNotify?: (msg: string, tone?: 'ok' | 'alert') => void;
  onNavigateCare?: (subTab: CareHubSubTab) => void;
  onNavigateApp?: (tab: 'book' | 'recovery') => void;
}

export function HelpSupportHubView({
  initialSubTab = 'faqs',
  onSubTabChange,
  onNotify,
  onNavigateCare,
  onNavigateApp,
}: HelpSupportHubViewProps) {
  const { lang, pick } = useLanguage();
  const [subTab, setSubTab] = useState<SupportTab>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const [faqQuery, setFaqQuery] = useState('');
  const [faqCat, setFaqCat] = useState<string>('All');
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  // Query Form State
  const [qName, setQName] = useState('');
  const [qContact, setQContact] = useState('');
  const [qCategory, setQCategory] = useState('Attender Booking');
  const [qPriority, setQPriority] = useState<'Normal' | 'Urgent' | 'Feedback'>('Normal');
  const [qSubject, setQSubject] = useState('');
  const [qMessage, setQMessage] = useState('');

  // Reviews State
  const [rName, setRName] = useState('');
  const [rRole, setRRole] = useState<UserReview['role']>('Family Caregiver');
  const [rRating, setRRating] = useState<number>(5);
  const [rComment, setRComment] = useState('');
  const [reviews, setReviews] = useState<UserReview[]>(() => {
    try {
      const raw = localStorage.getItem(REVIEWS_KEY);
      return raw ? (JSON.parse(raw) as UserReview[]) : SEEDED_REVIEWS;
    } catch {
      return SEEDED_REVIEWS;
    }
  });

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rComment.trim()) {
      onNotify?.('Please write a short feedback comment before submitting.', 'alert');
      return;
    }
    const nextEntry: UserReview = {
      id: `rev-${Date.now()}`,
      name: rName.trim() || 'Community Member',
      role: rRole,
      rating: rRating,
      comment: rComment.trim(),
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    const next = [nextEntry, ...reviews];
    setReviews(next);
    try {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setRName('');
    setRComment('');
    onNotify?.('Thank you! Your review has been posted.');
  };

  const avgRating = useMemo(() => {
    if (!reviews.length) return '0.0';
    return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  }, [reviews]);

  const [queries, setQueries] = useState<SupportQuery[]>(() => {
    try {
      const raw = localStorage.getItem(SUPPORT_QUERIES_KEY);
      return raw ? (JSON.parse(raw) as SupportQuery[]) : [];
    } catch {
      return [];
    }
  });

  const saveQueries = (next: SupportQuery[]) => {
    setQueries(next);
    try {
      localStorage.setItem(SUPPORT_QUERIES_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const faqCategories = useMemo(
    () => ['All', ...Array.from(new Set(FAQ_ITEMS.map((f) => f.category)))],
    [],
  );

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (faqCat !== 'All' && item.category !== faqCat) return false;
      if (!q) return true;
      return (
        item.q.en.toLowerCase().includes(q) ||
        item.q.ta.toLowerCase().includes(q) ||
        item.q.hi.toLowerCase().includes(q) ||
        item.a.en.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [faqQuery, faqCat]);

  const handleSubmitQuery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qSubject.trim() || !qMessage.trim()) {
      onNotify?.('Please enter both a subject and message for your query.', 'alert');
      return;
    }
    const ticketNum = Math.floor(1000 + Math.random() * 8999);
    const entry: SupportQuery = {
      id: `MNT-2026-${ticketNum}`,
      createdAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      category: qCategory,
      priority: qPriority,
      name: qName.trim() || 'Guest User',
      contact: qContact.trim() || 'Not shared',
      subject: qSubject.trim(),
      message: qMessage.trim(),
      status: 'Open',
    };
    saveQueries([entry, ...queries]);
    setQSubject('');
    setQMessage('');
    onNotify?.(`Query logged as ${entry.id}. Saved locally in My Queries.`);
  };

  const toggleQueryStatus = (id: string) => {
    const next = queries.map((item) =>
      item.id === id
        ? { ...item, status: (item.status === 'Open' ? 'Resolved' : 'Open') as 'Open' | 'Resolved' }
        : item,
    );
    saveQueries(next);
  };

  const deleteQuery = (id: string) => {
    saveQueries(queries.filter((item) => item.id !== id));
    onNotify?.('Removed query from your local tracker.');
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => onNotify?.(`Copied ${label}: ${text}`),
      () => onNotify?.(`${label}: ${text}`),
    );
  };

  const mailtoBody = encodeURIComponent(
    `Hello Manitha Neeyam Support,\n\n[Language: ${lang.toUpperCase()}]\nName: ${qName || ''}\nTopic: ${qCategory}\nDetails:\n`,
  );

  const labels = {
    title: {
      en: 'FAQs, Create Query, Support Desk & Social Handles',
      ta: 'கேள்வி-பதில், புகார் பதிவு, உதவி மையம் & சமூக ஊடகங்கள்',
      hi: 'FAQ, प्रश्न दर्ज करें, सहायता डेस्क और सोशल हैंडल',
    },
    subtitle: {
      en: 'Find instant answers, raise tracked queries, write directly to our support team, or connect with our verified Tamil, English & Hindi communities.',
      ta: 'உடனடி பதில்களைப் பெறுங்கள், உங்கள் கேள்விகளைப் பதிவு செய்யுங்கள், ஆதரவு குழுவிற்கு மின்னஞ்சல் அனுப்புங்கள் அல்லது எங்கள் சமூக ஊடகங்களில் இணையுங்கள்.',
      hi: 'तुरंत उत्तर पाएँ, ट्रैक किए गए प्रश्न दर्ज करें, हमारी सपोर्ट टीम को लिखें या हमारे तमिल, अंग्रेज़ी और हिन्दी समुदायों से जुड़ें।',
    },
    tabFaqs: { en: 'FAQs', ta: 'கேள்வி-பதில்', hi: 'FAQ' },
    tabQuery: { en: `Create Query (${queries.length})`, ta: `கேள்வி பதிவு (${queries.length})`, hi: `प्रश्न दर्ज करें (${queries.length})` },
    tabWrite: { en: 'Contacts & Escalation', ta: 'தொடர்பு & மேல்முறையீடு', hi: 'संपर्क और एस्केलेशन' },
    tabAbout: { en: 'About Us & Mission', ta: 'எங்களை பற்றி & நோக்கம்', hi: 'हमारे बारे में व मिशन' },
    tabReviews: { en: `Feedback & Reviews (${reviews.length})`, ta: `கருத்து & மதிப்பீடு (${reviews.length})`, hi: `प्रतिक्रिया व समीक्षा (${reviews.length})` },
    tabSocial: { en: 'Social & Mail Admin', ta: 'சமூக ஊடகம் & நிர்வாகி', hi: 'सोशल व एडमिन मेल' },
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="space-y-1 max-w-3xl">
          <div className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4" />
            Manitha Neeyam Help Center · EN / தமிழ் / हिन्दी
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429]">
            {pick(labels.title)}
          </h2>
          <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
            {pick(labels.subtitle)}
          </p>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {([
            ['faqs', pick(labels.tabFaqs), HelpCircle],
            ['query', pick(labels.tabQuery), MessageSquarePlus],
            ['write', pick(labels.tabWrite), Mail],
            ['about', pick(labels.tabAbout), HeartHandshake],
            ['reviews', pick(labels.tabReviews), Star],
            ['social', pick(labels.tabSocial), Share2],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSubTab(key);
                onSubTabChange?.(key);
              }}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
                subTab === key
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* SUB-TAB 1: FAQs + Visual Process Flowcharts & PDF Guide */}
      {subTab === 'faqs' && (
        <section className="space-y-4">
          <AppFlowchartsSection
            onNavigateCare={onNavigateCare}
            onNavigateApp={onNavigateApp}
          />
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="relative md:col-span-8">
              <Search className="w-4 h-4 text-[#4A6066] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search FAQs (booking, TPA, ABHA, language, SLA, student library)..."
                className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
            </div>
            <select
              value={faqCat}
              onChange={(e) => setFaqCat(e.target.value)}
              className="md:col-span-4 min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-medium"
            >
              {faqCategories.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {filteredFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-4 sm:px-5 py-4 flex items-center justify-between gap-3 hover:bg-[#F6FAFA] transition-colors"
                  >
                    <div className="space-y-0.5">
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#0F766E]">
                        {item.category}
                      </div>
                      <div className="text-sm font-semibold text-[#0F2429]">{pick(item.q)}</div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#0F766E] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#4A6066] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-4 pt-1 text-xs sm:text-sm text-[#4A6066] leading-relaxed border-t border-[#EEF4F4] bg-[#F6FAFA]/60">
                      {pick(item.a)}
                    </div>
                  )}
                </div>
              );
            })}
            {filteredFaqs.length === 0 && (
              <div className="bg-white border border-[#DAE6E6] rounded-2xl p-6 text-center text-xs text-[#4A6066]">
                No FAQ matched your search. Switch to <strong>Create Query</strong> to ask our team directly.
              </div>
            )}
          </div>
        </section>
      )}

      {/* SUB-TAB 2: CREATE QUERY */}
      {subTab === 'query' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form onSubmit={handleSubmitQuery} className="lg:col-span-7 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#0F2429]">Create a Support Query / Ticket</h3>
            <p className="text-xs text-[#4A6066]">
              Log a question about bookings, hospital coordination, insurance/TPAs, student study tools, or a bug report. Every query receives a trackable ticket ID.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs font-medium text-[#0F2429]">
                Your Name (Optional)
                <input
                  value={qName}
                  onChange={(e) => setQName(e.target.value)}
                  placeholder="e.g. Karthick / Meenakshi"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-normal"
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-[#0F2429]">
                Phone or Email (Optional)
                <input
                  value={qContact}
                  onChange={(e) => setQContact(e.target.value)}
                  placeholder="e.g. 98xxx / name@email.com"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-normal"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs font-medium text-[#0F2429]">
                Topic Category
                <select
                  value={qCategory}
                  onChange={(e) => setQCategory(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-normal"
                >
                  <option>Attender Booking</option>
                  <option>Insurance & TPA Help</option>
                  <option>Student Library / Lab Decoder</option>
                  <option>AYUSH / Hospital Listing</option>
                  <option>Technical Bug / Feedback</option>
                  <option>Privacy / DPDP Request</option>
                </select>
              </label>
              <label className="space-y-1 text-xs font-medium text-[#0F2429]">
                Priority
                <select
                  value={qPriority}
                  onChange={(e) => setQPriority(e.target.value as 'Normal' | 'Urgent' | 'Feedback')}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-normal"
                >
                  <option value="Normal">Normal (24h SLA)</option>
                  <option value="Urgent">Urgent (2h SLA)</option>
                  <option value="Feedback">Suggestion / Feedback</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1 text-xs font-medium text-[#0F2429]">
              Subject *
              <input
                required
                value={qSubject}
                onChange={(e) => setQSubject(e.target.value)}
                placeholder="Short summary of your query"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-normal"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-[#0F2429]">
              Detailed Message *
              <textarea
                required
                rows={4}
                value={qMessage}
                onChange={(e) => setQMessage(e.target.value)}
                placeholder="Explain your question, hospital name, booking ID, or feature feedback..."
                className="w-full p-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-normal resize-y"
              />
            </label>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4" />
              Submit Query & Generate Ticket ID
            </button>
          </form>

          <aside className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#0F2429]">My Queries ({queries.length})</h3>
              <span className="text-[11px] text-[#4A6066]">Saved on this device</span>
            </div>
            {queries.length === 0 ? (
              <div className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-5 text-center text-xs text-[#4A6066]">
                No queries created yet. Submit the form to create a trackable ticket.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                {queries.map((q) => (
                  <article key={q.id} className="rounded-xl border border-[#DAE6E6] bg-[#F6FAFA]/60 p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#0F766E] tabular-nums">{q.id}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          q.status === 'Resolved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : q.priority === 'Urgent'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-teal-50 text-teal-800'
                        }`}
                      >
                        {q.status} · {q.priority}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#0F2429]">{q.subject}</div>
                    <div className="text-[11px] text-[#4A6066] line-clamp-2">{q.message}</div>
                    <div className="text-[10px] text-[#4A6066] flex items-center justify-between pt-1 border-t border-[#EEF4F4]">
                      <span>{q.category} · {q.createdAt}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleQueryStatus(q.id)}
                          className="text-[#0F766E] hover:underline font-semibold inline-flex items-center gap-0.5"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {q.status === 'Open' ? 'Mark Resolved' : 'Reopen'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteQuery(q.id)}
                          aria-label={`Delete ${q.id}`}
                          className="text-[#DC2626] hover:opacity-75"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* SUB-TAB 3: WRITE TO SUPPORT */}
      {subTab === 'write' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <article className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#E6F4F3] text-[#0F766E] flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#0F2429]">Email Support Desk</h3>
              <p className="text-xs text-[#4A6066] leading-relaxed">
                Write directly for booking changes, hospital onboarding, TPA desk coordination, academic references, or technical issues.
              </p>
              <div className="font-mono text-xs font-semibold text-[#0F766E]">support@manitha-neeyam.in</div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={`mailto:support@manitha-neeyam.in?subject=Manitha%20Neeyam%20Support%20Query&body=${mailtoBody}`}
                className="min-h-[40px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                Write Email
              </a>
              <button
                type="button"
                onClick={() => copyText('support@manitha-neeyam.in', 'Support Email')}
                className="min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-semibold text-[#0F2429] inline-flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" /> Copy
              </button>
            </div>
          </article>

          <article className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Phone className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#0F2429]">Care Helpline & Escalation</h3>
              <p className="text-xs text-[#4A6066] leading-relaxed">
                Speak in Tamil, English, or Hindi for active booking guidance and caregiver support (non-emergency).
              </p>
              <div className="text-xs space-y-1 text-[#0F2429] tabular-nums">
                <div><strong>Care Desk:</strong> +91 44-4800-1080 (Demo placeholder)</div>
                <div className="text-[#DC2626] font-semibold"><strong>Medical Emergency:</strong> Dial 108 or 112 (24×7 Govt)</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href="tel:108"
                className="min-h-[40px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" /> Call 108
              </a>
              <button
                type="button"
                onClick={() => copyText('grievance@manitha-neeyam.in', 'DPO Email')}
                className="min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-semibold text-[#0F2429] inline-flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" /> Grievance Mail
              </button>
            </div>
          </article>

          <article className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-display text-base font-bold text-[#0F2429]">Hours, SLA &amp; Headquarters</h3>
            <ul className="text-xs text-[#4A6066] space-y-1.5 leading-relaxed">
              <li><strong className="text-[#0F2429]">Care Desk Hours:</strong> 7:00 AM – 10:00 PM IST (All days)</li>
              <li><strong className="text-[#0F2429]">Urgent Ticket SLA:</strong> Within 2 hours</li>
              <li><strong className="text-[#0F2429]">General / Student Queries:</strong> Within 24 working hours</li>
              <li><strong className="text-[#0F2429]">Office Hub:</strong> T. Nagar / Adyar, Chennai, Tamil Nadu</li>
              <li><strong className="text-[#0F2429]">Languages:</strong> English · தமிழ் · हिन्दी</li>
            </ul>
          </article>

          {/* 4-Level Contacts & Escalation Matrix */}
          <section className="md:col-span-2 lg:col-span-3 bg-white border border-[#DAE6E6] rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 bg-[#F6FAFA] border-b border-[#DAE6E6] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#0F766E]" />
              <div>
                <h3 className="font-display text-sm font-bold text-[#0F2429]">
                  Contacts &amp; 4-Level Escalation Support Matrix
                </h3>
                <p className="text-[11px] text-[#4A6066]">
                  If your concern is not resolved inside the target SLA, escalate directly to the next level with your Ticket ID (MNT-2026-XXXX).
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#EEF4F4] text-[11px] font-bold text-[#0F2429] border-b border-[#DAE6E6]">
                    <th className="py-2.5 px-4">Level</th>
                    <th className="py-2.5 px-4">Desk / Contact Person</th>
                    <th className="py-2.5 px-4">When to Contact</th>
                    <th className="py-2.5 px-4">Phone / Email</th>
                    <th className="py-2.5 px-4">Target SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F4]">
                  <tr>
                    <td className="py-3 px-4 font-bold text-[#0F766E]">Level 1</td>
                    <td className="py-3 px-4 font-semibold text-[#0F2429]">Care Support Desk</td>
                    <td className="py-3 px-4 text-[#4A6066]">Bookings, rescheduling, FAQs, student library &amp; app help</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#0F2429]">support@manitha-neeyam.in<br />+91 44-4800-1080</td>
                    <td className="py-3 px-4 font-semibold text-[#0F766E] tabular-nums">&lt; 2h urgent · 24h std</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-amber-800">Level 2</td>
                    <td className="py-3 px-4 font-semibold text-[#0F2429]">City Operations Supervisor</td>
                    <td className="py-3 px-4 text-[#4A6066]">Attender delays, hospital desk handoff, receipt/billing disputes</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#0F2429]">ops-lead@manitha-neeyam.in<br />+91 44-4800-1082</td>
                    <td className="py-3 px-4 font-semibold text-amber-800 tabular-nums">Within 4 hours</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-red-700">Level 3</td>
                    <td className="py-3 px-4 font-semibold text-[#0F2429]">Safety &amp; Clinical Governance Lead</td>
                    <td className="py-3 px-4 text-[#4A6066]">Conduct concerns, SOS incident review, hospital escalations</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#0F2429]">safety@manitha-neeyam.in<br />+91 44-4800-1089</td>
                    <td className="py-3 px-4 font-semibold text-red-700 tabular-nums">&lt; 30 min active SOS</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold text-indigo-800">Level 4</td>
                    <td className="py-3 px-4 font-semibold text-[#0F2429]">Grievance &amp; DPDP Data Officer</td>
                    <td className="py-3 px-4 text-[#4A6066]">Unresolved tickets, privacy/data erasure, regulatory notices</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#0F2429]">grievance@manitha-neeyam.in</td>
                    <td className="py-3 px-4 font-semibold text-indigo-800 tabular-nums">Ack 48h · Close T+7d</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 4: ABOUT US & MISSION STATEMENT */}
      {subTab === 'about' && (
        <div className="space-y-4">
          <section className="bg-gradient-to-br from-[#0F2429] to-[#0F766E] text-white rounded-2xl p-5 sm:p-7 space-y-3">
            <div className="text-xs font-semibold text-teal-200 inline-flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4" />
              {pick({ en: 'About Manitha Neeyam', ta: 'மனித நேயம் பற்றி', hi: 'मनिद नेयम के बारे में' })}
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold leading-tight">
              {pick({
                en: '“Patient, Doctor, Medicine, and the Caring Buddy Beside the Bed.”',
                ta: '“நோயாளி, மருத்துவர், மருந்து, அருகில் இருக்கும் உதவியாளர் — இவையே முழு நலம்.”',
                hi: '“रोगी, चिकित्सक, औषधि और पास रहने वाला सच्चा सहायक — यही पूर्ण उपचार है।”',
              })}
            </h3>
            <p className="text-xs sm:text-sm text-white/90 max-w-3xl leading-relaxed">
              {pick({
                en: 'Manitha Neeyam (meaning “Humanity & Compassion”) is a trusted healthcare companion, hospital navigation, and open medical-learning platform built for families, elders, caregivers, and medical students across India.',
                ta: 'மனித நேயம் என்பது குடும்பத்தினர், முதியோர், பராமரிப்பாளர்கள் மற்றும் மருத்துவ மாணவர்களுக்கான நம்பகமான மருத்துவமனை வழிகாட்டுதல், உதவியாளர் பதிவு மற்றும் கல்வி தளமாகும்.',
                hi: 'मनिद नेयम (अर्थात “मानवता और करुणा”) परिवारों, बुज़ुर्गों, देखभालकर्ताओं और मेडिकल छात्रों के लिए एक विश्वसनीय स्वास्थ्य सहायक, अस्पताल मार्गदर्शन और चिकित्सा शिक्षा मंच है।',
              })}
            </p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <article className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#E6F4F3] text-[#0F766E] flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h4 className="font-display text-base font-bold text-[#0F2429]">
                {pick({ en: 'Our Mission Statement', ta: 'எங்கள் நோக்கம் (Mission)', hi: 'हमारा मिशन' })}
              </h4>
              <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
                {pick({
                  en: 'To ensure no patient walks through a hospital alone — pairing verified, compassionate human attenders with clear trilingual health literacy (Tamil, English, Hindi), transparent insurance/TPA decoding, and safe digital recovery tracking.',
                  ta: 'எந்த ஒரு நோயாளியும் மருத்துவமனையில் தனியாக இருக்கக் கூடாது — சரிபார்க்கப்பட்ட கருணையான உதவியாளர்கள், மூன்று மொழி ஆரோக்கிய அறிவு, வெளிப்படையான காப்பீட்டு விளக்கம் மற்றும் பாதுகாப்பான நல மீட்பு கண்காணிப்பு ஆகியவற்றை இணைப்பதே எங்கள் நோக்கம்.',
                  hi: 'यह सुनिश्चित करना कि कोई भी रोगी अस्पताल में अकेला न रहे — सत्यापित और करुणामय अटेंडरों को तीन भाषाओं में स्पष्ट स्वास्थ्य ज्ञान, पारदर्शी बीमा/TPA समझ और सुरक्षित रिकवरी ट्रैकिंग के साथ जोड़ना।',
                })}
              </p>
            </article>

            <article className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h4 className="font-display text-base font-bold text-[#0F2429]">
                {pick({ en: 'Our Vision', ta: 'எங்கள் தொலைநோக்கு (Vision)', hi: 'हमारा दृष्टिकोण (Vision)' })}
              </h4>
              <p className="text-xs sm:text-sm text-[#4A6066] leading-relaxed">
                {pick({
                  en: 'Inspired by Thirukkural #950, we envision an India where families feel calm at 2 AM during a hospital stay, seniors live with dignity, and future doctors learn clinical reasoning openly across modern medicine and holistic care.',
                  ta: 'திருக்குறள் 950 வழியில், குடும்பத்தினர் இரவு நேர மருத்துவமனை அச்சமின்றி நிம்மதியாக இருக்கவும், முதியோர் கண்ணியத்துடன் வாழவும், மாணவர்கள் மருத்துவ அறிவை அனைவருக்கும் எளிமையாக கற்கவும் உதவும் இந்தியாவை உருவாக்குவதே எங்கள் கனவு.',
                  hi: 'तिरुक्कुरल 950 से प्रेरित होकर, हम ऐसे भारत की कल्पना करते हैं जहाँ परिवार आपातकालीन अस्पताल यात्रा में शांत महसूस करें, बुज़ुर्ग सम्मान से रहें और छात्र आधुनिक व समग्र चिकित्सा को सरलता से सीख सकें।',
                })}
              </p>
            </article>
          </div>

          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3">
            <h4 className="font-display text-sm font-bold text-[#0F2429]">
              {pick({ en: 'Core Values & Care Charter', ta: 'அடிப்படை மதிப்புகள்', hi: 'हमारे मूल मूल्य' })}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                { title: '1. Dignity First', body: 'Every elder and patient is escorted with patience, privacy, and warm human respect.' },
                { title: '2. Zero-Guesswork Clarity', body: 'Plain-language Tamil, English & Hindi explanations for labs, vitals, bills, and TPAs.' },
                { title: '3. Strict Clinical Safety', body: 'Non-clinical attenders never inject or alter doses; severe red flags always route to 108/112.' },
                { title: '4. Open Medical Learning', body: 'Free, structured references linking textbooks, PubMed, Shodhganga, devices, and physiology.' },
              ].map((val) => (
                <div key={val.title} className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5 space-y-1">
                  <div className="font-bold text-[#0F766E]">{val.title}</div>
                  <p className="text-[#4A6066] leading-relaxed">{val.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Impact Statistics (Platform Capacity & Benchmark Metrics) */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-sm font-bold text-[#0F2429]">
                Platform Readiness &amp; Coverage Statistics
              </h4>
              <span className="text-[11px] text-[#4A6066]">Indexed catalogue &amp; pilot benchmark metrics</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { value: '27+', label: 'Chennai Hospitals', sub: 'Escort & desk mapped' },
                { value: '30+', label: 'Disease Patterns', sub: 'India & state seasonal' },
                { value: '58+', label: 'Books, Portals & Theses', sub: 'MBBS to PhD level' },
                { value: '14', label: 'Medical Devices', sub: 'Physics & buy guides' },
                { value: '14', label: 'AYUSH Centers', sub: 'Siddha, Ayurveda & Unani' },
                { value: '3', label: 'Languages Live', sub: 'EN · தமிழ் · हिन्दी' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-[#F6FAFA] border border-[#EEF4F4] p-3.5 text-center space-y-0.5">
                  <div className="font-display text-2xl font-extrabold text-[#0F766E] tabular-nums">{stat.value}</div>
                  <div className="text-[11px] font-bold text-[#0F2429]">{stat.label}</div>
                  <div className="text-[10px] text-[#4A6066]">{stat.sub}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Illustrative Care & Learning Success Stories */}
          <section className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-sm font-bold text-[#0F2429]">
                Care &amp; Learning Success Stories
              </h4>
              <span className="text-[11px] text-[#4A6066]">Representative pilot scenarios (illustrative stories)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {[
                {
                  tag: 'Elder Escort · Adyar',
                  headline: 'Zero-stress morning dialysis & cardiology follow-up for a 74-year-old parent',
                  story: 'Working in Bengaluru, Arjun booked a verified attender for his mother’s fasting labs and ECG review. OTP check-in, live updates, and clear bill photos gave his family total calm throughout the 5-hour visit.',
                  outcome: 'Outcome: Safe wheelchair transfer + complete lab summary sent before noon',
                },
                {
                  tag: 'Cashless TPA · OMR IT Corridor',
                  headline: 'Smooth discharge & pre-auth checklist with corporate GMC policy',
                  story: 'Using the Policy Decode & IT TPA matrix, Kavitha prepared her Medi Assist pre-auth documents in advance. The hospital desk escort kept receipts organized and cut waiting confusion significantly.',
                  outcome: 'Outcome: Zero missing itemized bills during discharge clearance',
                },
                {
                  tag: 'Post-Op Recovery · Anna Nagar',
                  headline: '7-day home recovery checklist helped a family track vitals accurately',
                  story: 'After knee replacement discharge, Meenakshi’s daughter used the Recovery Hub and Vitals Measurement Techniques guide to avoid cuff errors and spot rising evening fever early for her surgeon.',
                  outcome: 'Outcome: Clean vitals log shared directly at Day-7 review',
                },
                {
                  tag: 'Medical Education · MBBS & MD',
                  headline: 'One open desk connecting symptom inference, devices & Shodhganga theses',
                  story: 'Final-year students paired the Body Tests Decoder with the Symptom Inference & Vitals Matrix to prepare viva questions on dengue confounders, pulse oximetry pleth waves, and ECG workflows.',
                  outcome: 'Outcome: Faster clinical recall across Tamil, English & Hindi explanations',
                },
              ].map((s) => (
                <article key={s.headline} className="rounded-xl bg-[#F6FAFA] border border-[#DAE6E6] p-4 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#0F766E]">{s.tag}</div>
                  <h5 className="font-display text-sm font-bold text-[#0F2429] leading-snug">{s.headline}</h5>
                  <p className="text-xs text-[#4A6066] leading-relaxed">{s.story}</p>
                  <div className="text-[11px] font-semibold text-[#0F2429] pt-1.5 border-t border-[#EEF4F4]">
                    {s.outcome}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 5: FEEDBACK & REVIEWS */}
      {subTab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form onSubmit={handleSubmitReview} className="lg:col-span-5 bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-[#0F2429]">Share Your Feedback &amp; Rating</h3>
            <p className="text-xs text-[#4A6066]">Help families and students know what worked well and what we should improve next.</p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRRating(n)}
                  aria-label={`Rate ${n} star`}
                  className="p-1.5 rounded-lg hover:bg-amber-50 transition-colors"
                >
                  <Star className={`w-6 h-6 ${n <= rRating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`} />
                </button>
              ))}
              <span className="text-xs font-bold text-[#0F2429] ml-1 tabular-nums">{rRating} / 5</span>
            </div>
            <label className="block text-xs font-medium text-[#0F2429] space-y-1">
              Your Name (Optional)
              <input
                value={rName}
                onChange={(e) => setRName(e.target.value)}
                placeholder="e.g. Sundaram / Anitha"
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-normal"
              />
            </label>
            <label className="block text-xs font-medium text-[#0F2429] space-y-1">
              Your Role
              <select
                value={rRole}
                onChange={(e) => setRRole(e.target.value as UserReview['role'])}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-normal"
              >
                <option value="Patient">Patient</option>
                <option value="Family Caregiver">Family Caregiver</option>
                <option value="Medical Student">Medical Student</option>
                <option value="Hospital Desk">Hospital Desk</option>
              </select>
            </label>
            <label className="block text-xs font-medium text-[#0F2429] space-y-1">
              Review / Feedback *
              <textarea
                required
                rows={4}
                value={rComment}
                onChange={(e) => setRComment(e.target.value)}
                placeholder="Share your experience with attender booking, Decode Center, labs, TPAs, or suggestions..."
                className="w-full p-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs font-normal resize-y"
              />
            </label>
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" /> Submit Review
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#4A6066]">Average Community Rating</div>
                <div className="font-display text-3xl font-extrabold text-[#0F2429] tabular-nums">{avgRating} / 5.0</div>
              </div>
              <div className="text-right text-xs text-[#4A6066] tabular-nums">
                <div className="flex items-center justify-end gap-0.5 text-amber-500">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <div className="mt-1">{reviews.length} total reviews (includes sample pilot entries)</div>
              </div>
            </div>
            <div className="space-y-2.5">
              {reviews.map((rev) => (
                <article key={rev.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#0F2429]">{rev.name}</span>
                      <span className="text-[11px] text-[#0F766E] font-medium ml-2">{rev.role}</span>
                    </div>
                    <span className="text-[11px] font-bold text-amber-700 inline-flex items-center gap-0.5 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-xs text-[#4A6066] leading-relaxed">{rev.comment}</p>
                  <div className="text-[10px] text-[#4A6066]">{rev.date}</div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 6: SOCIAL HANDLES & MAIL DIRECTOR / ADMIN */}
      {subTab === 'social' && (
        <div className="space-y-4">
          {/* Direct Mail to Admin / Director Card */}
          <section className="bg-gradient-to-br from-[#0F2429] to-[#0F766E] text-white rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
                Direct Escalation · Admin &amp; Director Desk
              </div>
              <h3 className="font-display text-lg font-extrabold">Write Directly to the Director / Admin</h3>
              <p className="text-xs text-white/85 leading-relaxed">
                For hospital partnerships, institutional student collaborations, urgent escalations, or platform feedback.
              </p>
              <div className="font-mono text-xs font-semibold text-teal-100 pt-0.5">{ADMIN_DIRECTOR_EMAIL}</div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href={`mailto:${ADMIN_DIRECTOR_EMAIL}?subject=Manitha%20Neeyam%20Director%20Inquiry`}
                className="min-h-[42px] px-4 rounded-xl bg-white text-[#0F766E] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Mail className="w-4 h-4" /> Mail Director / Admin
              </a>
              <button
                type="button"
                onClick={() => copyText(ADMIN_DIRECTOR_EMAIL, 'Admin / Director Email')}
                className="min-h-[42px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Email
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {SOCIAL_HANDLES.map((soc) => (
              <article key={soc.id} className="bg-white border border-[#DAE6E6] rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${soc.tone}`}>
                      {soc.platform}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(soc.handle, `${soc.platform} handle`)}
                      className="text-[11px] font-semibold text-[#4A6066] hover:text-[#0F766E] inline-flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                  <div className="font-mono text-xs font-semibold text-[#0F2429]">{soc.handle}</div>
                  <p className="text-xs text-[#4A6066] leading-relaxed">{pick(soc.purpose)}</p>
                </div>
                <a
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#F6FAFA] hover:bg-[#E6F4F3] border border-[#DAE6E6] text-[#0F766E] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  Open {soc.platform}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Honest Notice */}
      <div className="bg-[#EEF4F4]/70 rounded-xl px-4 py-3 text-[11px] text-[#4A6066] flex items-start gap-2 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          Queries raised here are stored safely on your device browser storage for immediate tracking. Email links open your mail client directly. Contact handles and support addresses shown here are demo configuration placeholders for review.
        </span>
      </div>
    </div>
  );
}
