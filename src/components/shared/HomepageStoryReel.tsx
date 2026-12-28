import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Film,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import decodeGuideImg from '../../assets/images/decode_clinical_guide_1798390322857.jpg';
import heroCareImg from '../../assets/images/manitha_hero_care_1798390325408.jpg';
import adsSpotlightImg from '../../assets/images/reel_ads_spotlight_1798391216644.jpg';
import hospitalCollabImg from '../../assets/images/reel_hospital_collab_1798391215791.jpg';
import howToUseImg from '../../assets/images/reel_how_to_use_1798391213077.jpg';
import missionVisionImg from '../../assets/images/reel_mission_vision_1798391213922.jpg';
import offersPlansImg from '../../assets/images/reel_offers_plans_1798391213330.jpg';
import reviewsCommunityImg from '../../assets/images/reel_reviews_community_1798391214666.jpg';
import { useLanguage, type AppLang as AppLanguage } from '../../i18n/LanguageContext';
import type { CareHubSubTab } from '../care/CareHubView';
import type { SupportJumpTab } from './CorporateHeaderMenu';

interface StorySlide {
  id: string;
  chapterNo: string;
  category: Record<AppLanguage, string>;
  title: Record<AppLanguage, string>;
  metric: string;
  metricLabel: Record<AppLanguage, string>;
  image: string;
  motionClass: 'animate-ken-burns-a' | 'animate-ken-burns-b' | 'animate-ken-burns-c';
  imagePosition?: string;
  beats: Record<AppLanguage, [string, string, string]>;
  narration: Record<AppLanguage, string>;
  ctaLabel: Record<AppLanguage, string>;
  target?: {
    careSubTab: CareHubSubTab;
    supportSubTab?: SupportJumpTab;
  };
}

const STORY_SLIDES: StorySlide[] = [
  {
    id: 'offers',
    chapterNo: '01',
    category: { en: 'Offers & Plans', ta: 'சலுகைகள் & திட்டங்கள்', hi: 'ऑफ़र और प्लान' },
    title: {
      en: 'Up to 20% off senior escorts, lab aid & family care passes',
      ta: 'மூத்தோர் துணை, ஆய்வக உதவி மற்றும் குடும்ப திட்டங்களில் 20% வரை தள்ளுபடி',
      hi: 'वरिष्ठ सहायक, लैब सहायता व फ़ैमिली केयर पास पर 20% तक की छूट',
    },
    metric: '20% Off',
    metricLabel: { en: '6 active coupon codes', ta: '6 செயலில் உள்ள கூப்பன்கள்', hi: '6 सक्रिय कूपन कोड' },
    image: offersPlansImg,
    motionClass: 'animate-ken-burns-a',
    beats: {
      en: [
        'Use verified promotional coupons on outpatient visits & bedside sitting.',
        'Bundle weekly home-care and medicine pickups inside one subscription pass.',
        'Compare transparent pricing before confirming — zero hidden hospital fees.',
      ],
      ta: [
        'புறநோயாளி மற்றும் மருத்துவமனை துணை சேவைகளுக்கு சலுகைக் கூப்பன்களைப் பயன்படுத்துங்கள்.',
        'வாராந்திர வீட்டு பராமரிப்பு மற்றும் மருந்து சேகரிப்பை ஒரே திட்டத்தில் இணையுங்கள்.',
        'முன்பதிவுக்கு முன் தெளிவான கட்டண விவரங்களை ஒப்பிட்டு அறியலாம்.',
      ],
      hi: [
        'ओपीडी विज़िट और बेडसाइड सहायता पर सत्यापित कूपन लागू करें।',
        'साप्ताहिक होम केयर और दवा पिकअप को एक ही सब्सक्रिप्शन पास में जोड़ें।',
        'बुकिंग से पहले पारदर्शी शुल्क देखें — कोई छिपा चार्ज नहीं।',
      ],
    },
    narration: {
      en: 'Save up to twenty percent on senior hospital escorts, diagnostic lab support, and weekly family care subscription plans with transparent pricing.',
      ta: 'மூத்தோர் மருத்துவமனை துணை, பரிசோதனை உதவி மற்றும் குடும்ப பராமரிப்பு திட்டங்களில் இருபது சதவீதம் வரை சேமிக்கலாம்.',
      hi: 'वरिष्ठ अस्पताल सहायक, लैब सहायता और साप्ताहिक पारिवारिक केयर प्लान पर बीस प्रतिशत तक बचत करें।',
    },
    ctaLabel: { en: 'Open Offers & Plans', ta: 'சலுகைகளைத் திறக்கவும்', hi: 'ऑफ़र और प्लान खोलें' },
    target: { careSubTab: 'offers' },
  },
  {
    id: 'how-to-use',
    chapterNo: '02',
    category: { en: 'How to Use', ta: 'பயன்படுத்தும் முறை', hi: 'ऐप कैसे उपयोग करें' },
    title: {
      en: 'Book, verify, track live & decode every report in 4 steps',
      ta: '4 எளிய படிகளில் முன்பதிவு, நேரடி கண்காணிப்பு & அறிக்கை விளக்கம்',
      hi: '4 आसान चरणों में बुक करें, लाइव ट्रैक करें और रिपोर्ट समझें',
    },
    metric: '4 Steps',
    metricLabel: { en: 'Under 2 min setup', ta: '2 நிமிடங்களில் முன்பதிவு', hi: '2 मिनट में सेटअप' },
    image: howToUseImg,
    motionClass: 'animate-ken-burns-b',
    beats: {
      en: [
        'Step 1: Pick your hospital, shift duration, and wheelchair or TPA desk add-ons.',
        'Step 2: Meet your KYC-checked attender and track arrival milestones live.',
        'Step 3 & 4: Upload lab/discharge sheets into the Decode Center & recovery plan.',
      ],
      ta: [
        'படி 1: மருத்துவமனை, நேரம் மற்றும் சக்கர நாற்காலி/காப்பீட்டு உதவியைத் தேர்ந்தெடுக்கவும்.',
        'படி 2: KYC சரிபார்க்கப்பட்ட துணையாளரை நேரடியாகக் கண்காணிக்கவும்.',
        'படி 3 & 4: பரிசோதனை அறிக்கைகளை எளிமையாகப் புரிந்துகொண்டு மீண்டு வாருங்கள்.',
      ],
      hi: [
        'चरण 1: अस्पताल, शिफ़्ट समय और व्हीलचेयर या टीपीए डेस्क सहायता चुनें।',
        'चरण 2: केवाईसी-सत्यापित अटेंडर से मिलें और लाइव अपडेट ट्रैक करें।',
        'चरण 3 व 4: लैब रिपोर्ट और डिस्चार्ज पेपर को डिकोड सेंटर में समझें।',
      ],
    },
    narration: {
      en: 'Using Manitha Neeyam takes four simple steps: choose your hospital and shift, meet a verified companion, track milestones live, and understand your reports in the Decode Center.',
      ta: 'மனித நேயம் செயலியை நான்கு எளிய படிகளில் பயன்படுத்தலாம்: மருத்துவமனையைத் தேர்ந்தெடுத்து, துணையாளரை உறுதி செய்து, நேரடியாகக் கண்காணித்து, அறிக்கைகளை எளிமையாகப் புரியலாம்.',
      hi: 'मनिता नेयम का उपयोग चार सरल चरणों में करें: अस्पताल और शिफ्ट चुनें, सत्यापित सहायक से मिलें, लाइव प्रगति ट्रैक करें, और अपनी रिपोर्ट को डिकोड सेंटर में समझें।',
    },
    ctaLabel: { en: 'Try Decode Center', ta: 'டீகோட் மையம்', hi: 'डिकोड सेंटर देखें' },
    target: { careSubTab: 'decode' },
  },
  {
    id: 'influence',
    chapterNo: '03',
    category: { en: 'Family Impact', ta: 'குடும்பங்களில் தாக்கம்', hi: 'परिवारों पर प्रभाव' },
    title: {
      en: 'How calm bedside care restores dignity & peace for families',
      ta: 'அமைதியான துணை சேவை குடும்பங்களுக்கு எவ்வாறு நம்பிக்கை அளிக்கிறது',
      hi: 'शांत बेडसाइड सहायता कैसे परिवारों को सुकून और सम्मान देती है',
    },
    metric: '24×7 Calm',
    metricLabel: { en: 'Reduced caregiver stress', ta: 'குடும்ப மனஅழுத்தம் குறைவு', hi: 'कम मानसिक तनाव' },
    image: heroCareImg,
    motionClass: 'animate-ken-burns-c',
    beats: {
      en: [
        'Elders never navigate crowded OP queues, pharmacies, or scan desks alone.',
        'Working children abroad or in offices receive milestone notes in real time.',
        'Clear plain-language summaries eliminate midnight guesswork over prescriptions.',
      ],
      ta: [
        'முதியவர்கள் மருத்துவமனை வரிசைகளில் தனியாகக் காத்திருக்க வேண்டியதில்லை.',
        'வெளியூரில் வேலை செய்யும் பிள்ளைகளுக்கு உடனடி நிலைத் தகவல்கள் கிடைக்கும்.',
        'மருந்து நேரங்கள் மற்றும் எச்சரிக்கை அறிகுறிகளைக் குழப்பமின்றி அறியலாம்.',
      ],
      hi: [
        'बुज़ुर्गों को भीड़भरी ओपीडी या लैब लाइन में अकेले नहीं भटकना पड़ता।',
        'ऑफ़िस या विदेश में रहने वाले बच्चों को समय-समय पर लाइव अपडेट मिलते हैं।',
        'दवाइयों के समय और देखभाल निर्देशों में कोई भ्रम नहीं रहता।',
      ],
    },
    narration: {
      en: 'When family members cannot take leave or live in another city, a verified Manitha Neeyam companion walks beside elderly parents with patience, dignity, and live updates.',
      ta: 'குடும்பத்தினர் உடனிருக்க முடியாத நேரங்களில், மனித நேயம் துணையாளர் முதியவர்களுடன் அன்போடும் மரியாதையோடும் துணை நிற்பார்.',
      hi: 'जब परिवार के सदस्य दूसरे शहर या ऑफिस में हों, तब मनिता नेयम के सहायक धैर्य और सम्मान के साथ बुज़ुर्गों का साथ देते हैं।',
    },
    ctaLabel: { en: 'Book a Companion', ta: 'துணையாளர் முன்பதிவு', hi: 'सहायक बुक करें' },
  },
  {
    id: 'mission',
    chapterNo: '04',
    category: { en: 'Aim & Mission', ta: 'நோக்கம் & பணி', hi: 'उद्देश्य और मिशन' },
    title: {
      en: 'Inspired by Thirukkural #950: compassionate presence with clarity',
      ta: 'திருக்குறள் #950 வழியில்: அன்பும் தெளிவும் இணைந்த சேவை',
      hi: 'तिरुक्कुरल #950 से प्रेरित: करुणा और स्पष्ट स्वास्थ्य सेवा',
    },
    metric: 'Kural #950',
    metricLabel: { en: 'Patient-first ethics', ta: 'நோயாளி நலன் முதன்மை', hi: 'रोगी-केंद्रित सेवा' },
    image: missionVisionImg,
    motionClass: 'animate-ken-burns-a',
    beats: {
      en: [
        'Bridge the gap between clinical instructions and everyday bedside caregiving.',
        'Keep medical guidance accessible in Tamil, English, and Hindi for every home.',
        'Ensure every family knows what to ask, what to claim, and when to call 108.',
      ],
      ta: [
        'மருத்துவர் அறிவுரைகளுக்கும் வீட்டுப் பராமரிப்புக்கும் இடையே பாலமாக செயல்படுதல்.',
        'தமிழ், ஆங்கிலம், இந்தி ஆகிய மூன்று மொழிகளிலும் எளிய மருத்துவ வழிகாட்டல்.',
        'என்ன கேட்க வேண்டும், எதை காப்பீடு செய்யலாம், 108 எப்போது அழைக்க வேண்டும் என்பதைத் தெளிவாக்குதல்.',
      ],
      hi: [
        'डॉक्टर के निर्देशों और घर पर देखभाल के बीच की दूरी को पाटना।',
        'हर परिवार के लिए तमिल, अंग्रेज़ी और हिंदी में सरल मार्गदर्शन।',
        'कागज़ात, बीमा और आपातकालीन 108 निर्णयों की स्पष्ट समझ देना।',
      ],
    },
    narration: {
      en: 'Our mission is inspired by Thirukkural nine hundred fifty: combining compassionate human attendance with clear trilingual medical literacy, so no patient ever feels alone.',
      ta: 'நோயாளியும் மருத்துவரும் துணையாளரும் இணைந்து செயல்பட வேண்டும் என்ற திருக்குறள் 950 நெறியில் எங்கள் சேவை அமைந்துள்ளது.',
      hi: 'हमारा मिशन तिरुक्कुरल नौ सौ पचास से प्रेरित है: मानवीय संवेदना और तीन भाषाओं की स्पष्ट चिकित्सा समझ को एक साथ लाना।',
    },
    ctaLabel: { en: 'Read About & Mission', ta: 'எங்களைப் பற்றி', hi: 'हमारे बारे में पढ़ें' },
    target: { careSubTab: 'support', supportSubTab: 'about' },
  },
  {
    id: 'vision',
    chapterNo: '05',
    category: { en: 'Vision Statement', ta: 'தொலைநோக்குப் பார்வை', hi: 'विज़न स्टेटमेंट' },
    title: {
      en: "India's trusted trilingual hospital, TPA & medical study ecosystem",
      ta: 'இந்தியாவின் நம்பகமான மும்மொழி மருத்துவமனை & கல்வி வழிகாட்டி',
      hi: 'भारत का विश्वसनीय त्रिभाषी अस्पताल, बीमा और चिकित्सा अध्ययन मंच',
    },
    metric: 'EN · த · हि',
    metricLabel: { en: 'One inclusive platform', ta: 'மும்மொழி ஒருங்கிணைப்பு', hi: 'एक समावेशी मंच' },
    image: decodeGuideImg,
    motionClass: 'animate-ken-burns-b',
    beats: {
      en: [
        'Empower families with instant lab report, vitals, and medicine-timing clarity.',
        'Streamline cashless insurance desks, government schemes, and ABHA readiness.',
        'Give medical students open reference guides from bedside signs to PhD links.',
      ],
      ta: [
        'ஆய்வக அறிக்கைகள் மற்றும் மருந்து நேரங்களை உடனடியாகப் புரிந்துகொள்ள உதவுதல்.',
        'பணமில்லா காப்பீடு, அரசு திட்டங்கள் மற்றும் ABHA ஆவணங்களை எளிமைப்படுத்துதல்.',
        'மருத்துவ மாணவர்களுக்குத் தரமான ஆய்வு மற்றும் கற்றல் குறிப்புகளை வழங்குதல்.',
      ],
      hi: [
        'लैब रिपोर्ट, वाइटल्स और दवा समय की तुरंत समझ प्रदान करना।',
        'कैशलेस बीमा, सरकारी योजनाओं और ABHA तैयारी को सरल बनाना।',
        'मेडिकल छात्रों को अध्ययन और संदर्भ लिंक एक जगह उपलब्ध कराना।',
      ],
    },
    narration: {
      en: 'Our vision is to become India’s most trusted trilingual care platform—connecting hospital companions, transparent insurance literacy, and open clinical education.',
      ta: 'மருத்துவமனை துணை சேவை, காப்பீட்டுத் தெளிவு மற்றும் திறந்த மருத்துவக் கல்வியை இணைக்கும் இந்தியாவின் நம்பகமான தளமாக வளர்வதே எங்கள் தொலைநோக்கு.',
      hi: 'हमारा विज़न है कि हम अस्पताल सहायता, पारदर्शी बीमा समझ और चिकित्सा शिक्षा को जोड़ने वाला भारत का सबसे भरोसेमंद मंच बनें।',
    },
    ctaLabel: { en: 'Explore Decode Hub', ta: 'டீகோட் மையத்தைக் காண்க', hi: 'डिकोड हब देखें' },
    target: { careSubTab: 'decode' },
  },
  {
    id: 'reviews',
    chapterNo: '06',
    category: { en: 'Feedback & Reviews', ta: 'பின்னூட்டம் & மதிப்புரை', hi: 'फ़ीडबैक और समीक्षाएँ' },
    title: {
      en: 'Trusted pilot feedback from families, attenders & students',
      ta: 'குடும்பங்கள், துணையாளர்கள் & மாணவர்களின் நம்பிக்கையான கருத்துகள்',
      hi: 'परिवारों, अटेंडरों और छात्रों की विश्वसनीय पायलट समीक्षाएँ',
    },
    metric: '4.8 / 5',
    metricLabel: { en: 'Sample pilot rating', ta: 'மாதிரி முன்னோட்ட மதிப்பீடு', hi: 'सैंपल पायलट रेटिंग' },
    image: reviewsCommunityImg,
    motionClass: 'animate-ken-burns-c',
    beats: {
      en: [
        '“My mother’s blood tests and discharge paperwork finished calmly on time.”',
        '“Medicine timing charts in Tamil helped our parents follow every dose safely.”',
        'Share your own star rating and read live community reviews in Support.',
      ],
      ta: [
        '“என் அம்மாவின் பரிசோதனை மற்றும் டிஸ்சார்ஜ் பணிகள் அமைதியாக முடிந்தன.”',
        '“தமிழில் உள்ள மருந்து நேர அட்டவணை பெற்றோருக்கு மிகவும் உதவியது.”',
        'உங்கள் மதிப்பீட்டைப் பகிர்ந்து மற்றவர்களின் அனுபவங்களையும் படிக்கலாம்.',
      ],
      hi: [
        '“माँ के ब्लड टेस्ट और डिस्चार्ज पेपर बिना किसी तनाव के समय पर हो गए।”',
        '“हिंदी/तमिल में दवाइयों के समय चार्ट ने बुज़ुर्गों को बड़ी राहत दी।”',
        'अपनी स्टार रेटिंग जोड़ें और अन्य परिवारों की समीक्षाएँ पढ़ें।',
      ],
    },
    narration: {
      en: 'Families in our sample pilot rate Manitha Neeyam four point eight out of five for punctual hospital support, clear checklists, and polite trilingual communication.',
      ta: 'நேரம் தவறாத மருத்துவமனை உதவி மற்றும் தெளிவான வழிகாட்டலுக்காக மாதிரி முன்னோட்டத்தில் 4.8 மதிப்பீடு பெற்றுள்ளது.',
      hi: 'समयनिष्ठ अस्पताल सहायता और स्पष्ट चेकलिस्ट के लिए हमारे सैंपल पायलट को पांच में से चार दशमलव आठ की रेटिंग मिली है।',
    },
    ctaLabel: { en: 'Read & Post Reviews', ta: 'மதிப்புரைகளைப் பார்க்கவும்', hi: 'समीक्षाएँ देखें व लिखें' },
    target: { careSubTab: 'support', supportSubTab: 'reviews' },
  },
  {
    id: 'hospitals',
    chapterNo: '07',
    category: { en: 'Hospital Network', ta: 'மருத்துவமனை இணைப்பு', hi: 'अस्पताल सहयोग' },
    title: {
      en: 'Workflows spanning 27 Chennai hospitals, AYUSH & lab desks',
      ta: '27 சென்னை மருத்துவமனைகள், ஆயுஷ் & ஆய்வகங்களுக்கான ஒருங்கிணைப்பு',
      hi: '27 चेन्नई अस्पताल, आयुष केंद्र और लैब डेस्क का समन्वय',
    },
    metric: '27 + 14',
    metricLabel: { en: 'Hospitals & AYUSH guides', ta: 'மருத்துவமனை & ஆயுஷ்', hi: 'अस्पताल और आयुष' },
    image: hospitalCollabImg,
    motionClass: 'animate-ken-burns-a',
    beats: {
      en: [
        'Reference desk playbooks for private multi-specialty, govt colleges & trusts.',
        'Smooth links to 14 Siddha, Ayurveda, Homeopathy & holistic wellness centers.',
        'Direct 108 / 112 ambulance reference directory across Tamil Nadu districts.',
      ],
      ta: [
        'தனியார், அரசு மருத்துவக் கல்லூரிகள் மற்றும் அறக்கட்டளை மருத்துவமனைகளுக்கான வழிகாட்டல்கள்.',
        '14 சித்தா, ஆயுர்வேத, ஹோமியோபதி மையங்களுக்கான எளிய தகவல்கள்.',
        'தமிழ்நாடு முழுவதும் 108 / 112 ஆம்புலன்ஸ் தொடர்பு விவரங்கள்.',
      ],
      hi: [
        'निजी मल्टी-स्पेशियलिटी, सरकारी कॉलेज और ट्रस्ट अस्पतालों के लिए डेस्क गाइड।',
        '14 आयुष और समग्र वेलनेस केंद्रों की स्पष्ट जानकारी।',
        'आपात स्थिति के लिए 108 / 112 एम्बुलेंस संदर्भ निर्देशिका।',
      ],
    },
    narration: {
      en: 'Our directory covers navigation workflows across twenty-seven Chennai hospitals, fourteen AYUSH and holistic wellness centers, plus emergency ambulance references.',
      ta: 'சென்னையின் 27 மருத்துவமனைகள், 14 ஆயுஷ் மையங்கள் மற்றும் 108 அவசர ஆம்புலன்ஸ் வழிகாட்டல்களை ஒரே இடத்தில் காணலாம்.',
      hi: 'हमारी निर्देशिका चेन्नई के 27 अस्पतालों, 14 आयुष केंद्रों और 108 आपातकालीन एम्बुलेंस संदर्भों को जोड़ती है।',
    },
    ctaLabel: { en: 'Browse Hospitals', ta: 'மருத்துவமனைப் பட்டியல்', hi: 'अस्पताल सूची देखें' },
    target: { careSubTab: 'directory' },
  },
  {
    id: 'user-base',
    chapterNo: '08',
    category: { en: 'User Base & Reach', ta: 'பயனர் தளம் & அணுகல்', hi: 'उपयोगकर्ता समुदाय' },
    title: {
      en: 'Built for families, senior caregivers, HR teams & students',
      ta: 'குடும்பங்கள், மூத்தோர் பராமரிப்பாளர், நிறுவனங்கள் & மாணவர்களுக்காக',
      hi: 'परिवारों, वरिष्ठ देखभालकर्ताओं, एचआर टीमों और छात्रों के लिए निर्मित',
    },
    metric: '4 Groups',
    metricLabel: { en: 'Unified care journeys', ta: 'ஒருங்கிணைந்த பயணங்கள்', hi: 'एकीकृत उपयोगकर्ता पथ' },
    image: reviewsCommunityImg,
    motionClass: 'animate-ken-burns-b',
    imagePosition: 'object-right',
    beats: {
      en: [
        'Adult children & elders managing OP visits, tests, and discharge checklists.',
        'Bedside attenders tracking KYC shifts, handovers, and care documentation.',
        'Medical/nursing students using symptom inference, vitals & Shodhganga guides.',
      ],
      ta: [
        'மருத்துவமனை சந்திப்புகள் மற்றும் பரிசோதனைகளை நிர்வகிக்கும் குடும்பங்கள்.',
        'நேரடி ஷிப்ட் மற்றும் ஆவணங்களைக் கையாளும் சரிபார்க்கப்பட்ட துணையாளர்கள்.',
        'மருத்துவம் மற்றும் செவிலியர் மாணவர்களுக்கான திறந்த கல்வி வழிகாட்டல்.',
      ],
      hi: [
        'ओपीडी, टेस्ट और डिस्चार्ज चेकलिस्ट सँभालने वाले परिवार और बुज़ुर्ग।',
        'केवाईसी शिफ़्ट और देखभाल दस्तावेज़ ट्रैक करने वाले अटेंडर।',
        'लक्षण विश्लेषण और वाइटल्स सीखने वाले मेडिकल व नर्सिंग छात्र।',
      ],
    },
    narration: {
      en: 'Manitha Neeyam serves four connected communities: working families caring for elders, verified attenders, corporate HR teams, and medical or nursing students.',
      ta: 'மனித நேயம் குடும்பங்கள், துணையாளர்கள், நிறுவனங்கள் மற்றும் மருத்துவ மாணவர்கள் ஆகிய நான்கு தரப்பினரையும் ஒருங்கிணைக்கிறது.',
      hi: 'मनिता नेयम चार समुदायों को जोड़ता है: परिवार, सत्यापित अटेंडर, कॉर्पोरेट एचआर टीमें और मेडिकल छात्र।',
    },
    ctaLabel: { en: 'Open Study Hub', ta: 'கல்வி மையம்', hi: 'अध्ययन हब खोलें' },
    target: { careSubTab: 'library' },
  },
  {
    id: 'ads',
    chapterNo: '09',
    category: { en: 'Featured Spotlight', ta: 'சிறப்பு விளம்பரம்', hi: 'विशेष ऑफ़र स्पॉटलाइट' },
    title: {
      en: 'Corporate Parent-Care & Weekly Recovery Bundle Ads',
      ta: 'நிறுவன பெற்றோர் பராமரிப்பு & வாராந்திர மீட்பு தொகுப்பு சலுகைகள்',
      hi: 'कॉर्पोरेट पैरेंट-केयर व साप्ताहिक रिकवरी बंडल',
    },
    metric: 'New Bundle',
    metricLabel: { en: 'HR & family pass ready', ta: 'நிறுவன & குடும்ப பாஸ்', hi: 'एचआर व फ़ैमिली पास' },
    image: adsSpotlightImg,
    motionClass: 'animate-ken-burns-c',
    beats: {
      en: [
        'Give IT & hybrid employees peace of mind with sponsored senior escort credits.',
        'Host monthly free community BP, sugar & eye-check camps with newsletter alerts.',
        'Partner or advertise ethical health services by writing directly to Admin.',
      ],
      ta: [
        'தகவல் தொழில்நுட்ப ஊழியர்களின் பெற்றோருக்கான சிறப்பு மருத்துவ துணை சலுகைகள்.',
        'மாதாந்திர இலவச ரத்த அழுத்தம், சர்க்கரை மற்றும் கண் பரிசோதனை முகாம்கள்.',
        'கூட்டாண்மை மற்றும் சேவை விவரங்களுக்கு நேரடியாக நிர்வாகிக்கு மின்னஞ்சல் செய்யவும்.',
      ],
      hi: [
        'आईटी व हाइब्रिड कर्मचारियों के माता-पिता के लिए प्रायोजित अस्पताल सहायक क्रेडिट।',
        'मुफ़्त मासिक बीपी, शुगर और नेत्र जाँच शिविरों के न्यूज़लेटर अलर्ट।',
        'साझेदारी या स्वास्थ्य सेवा सहयोग के लिए सीधे एडमिन को ईमेल करें।',
      ],
    },
    narration: {
      en: 'Featured spotlight: launch corporate employee parent-care passes, subscribe to free monthly health camp newsletters, or contact our admin desk for hospital partnerships.',
      ta: 'சிறப்பு அறிவிப்பு: நிறுவன ஊழியர்களுக்கான பெற்றோர் பராமரிப்பு திட்டங்கள் மற்றும் இலவச மருத்துவ முகாம் தகவல்களில் இப்போதே இணையுங்கள்.',
      hi: 'विशेष स्पॉटलाइट: कॉर्पोरेट पैरेंट-केयर पास शुरू करें, मुफ़्त स्वास्थ्य शिविर न्यूज़लेटर से जुड़ें, या साझेदारी के लिए सीधे एडमिन से संपर्क करें।',
    },
    ctaLabel: { en: 'View Plans & Partner', ta: 'திட்டங்களைப் பார்க்கவும்', hi: 'प्लान और साझेदारी देखें' },
    target: { careSubTab: 'offers' },
  },
];

const SLIDE_DURATION_MS = 8500;

interface HomepageStoryReelProps {
  onNavigate: (careSubTab: CareHubSubTab, supportSubTab?: SupportJumpTab) => void;
  onStartBooking?: () => void;
}

export function HomepageStoryReel({ onNavigate, onStartBooking }: HomepageStoryReelProps) {
  const { lang: language } = useLanguage();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);
  const stripRef = useRef<HTMLDivElement | null>(null);

  const activeSlide = activeIndex !== null ? STORY_SLIDES[activeIndex] : null;

  const beatIndex = useMemo(() => {
    const pct = elapsedMs / SLIDE_DURATION_MS;
    if (pct < 0.34) return 0;
    if (pct < 0.67) return 1;
    return 2;
  }, [elapsedMs]);

  const stopSpeech = useCallback(() => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore speech cancellation errors
    }
  }, []);

  const speakSlide = useCallback(
    (slide: StorySlide) => {
      try {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(slide.narration[language]);
        utter.lang = language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
        utter.rate = 0.96;
        window.speechSynthesis.speak(utter);
      } catch {
        // graceful no-op if browser blocks TTS
      }
    },
    [language],
  );

  const openSlide = (index: number) => {
    setActiveIndex(index);
    setElapsedMs(0);
    setIsPlaying(true);
    setReplaySeed((n) => n + 1);
  };

  const closeModal = useCallback(() => {
    stopSpeech();
    setActiveIndex(null);
    setElapsedMs(0);
  }, [stopSpeech]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return (prev + 1) % STORY_SLIDES.length;
    });
    setElapsedMs(0);
    setReplaySeed((n) => n + 1);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return (prev - 1 + STORY_SLIDES.length) % STORY_SLIDES.length;
    });
    setElapsedMs(0);
    setReplaySeed((n) => n + 1);
  }, []);

  // Auto-advance timer inside open modal
  useEffect(() => {
    if (activeIndex === null || !isPlaying) return;
    const tickMs = 80;
    const timer = window.setInterval(() => {
      setElapsedMs((prev) => {
        if (prev + tickMs >= SLIDE_DURATION_MS) {
          setActiveIndex((curr) => (curr === null ? null : (curr + 1) % STORY_SLIDES.length));
          setReplaySeed((n) => n + 1);
          return 0;
        }
        return prev + tickMs;
      });
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPlaying]);

  // Voice narration trigger when active slide changes or voice toggles on
  useEffect(() => {
    if (!activeSlide || !isPlaying || !voiceOn) {
      stopSpeech();
      return;
    }
    speakSlide(activeSlide);
    return () => stopSpeech();
  }, [activeSlide, isPlaying, voiceOn, speakSlide, stopSpeech]);

  // Keyboard shortcuts + body scroll lock while player modal is open
  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, closeModal, goNext, goPrev]);

  const scrollStrip = (dir: -1 | 1) => {
    stripRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Manitha Neeyam interactive story slideshow"
      className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3.5"
    >
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold text-[#0F766E] inline-flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5" />
            <span>
              {language === 'ta'
                ? 'காட்சித் தொகுப்பு · படத்தை அழுத்தி இயக்குக'
                : language === 'hi'
                  ? 'इंटरैक्टिव स्टोरी रील · चलाने के लिए किसी चित्र पर क्लिक करें'
                  : 'Interactive Story Reel · Click any image to play'}
            </span>
          </div>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0F2429] mt-0.5">
            {language === 'ta'
              ? 'சலுகைகள், நோக்கம், மதிப்புரைகள் & மருத்துவமனை இணைப்பு'
              : language === 'hi'
                ? 'ऑफ़र, उपयोग विधि, मिशन, समीक्षाएँ और अस्पताल सहयोग'
                : 'Explore Offers, How It Works, Mission, Reviews & Partner Hospitals'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollStrip(-1)}
            aria-label="Scroll slides left"
            className="hidden sm:inline-flex w-9 h-9 rounded-lg border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA] items-center justify-center text-[#0F2429]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollStrip(1)}
            aria-label="Scroll slides right"
            className="hidden sm:inline-flex w-9 h-9 rounded-lg border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA] items-center justify-center text-[#0F2429]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openSlide(0)}
            className="min-h-[40px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>
              {language === 'ta'
                ? 'முழு தொகுப்பு இயக்கு (9)'
                : language === 'hi'
                  ? 'सभी स्टोरी चलाएँ (9)'
                  : 'Play All Stories (9)'}
            </span>
          </button>
        </div>
      </div>

      {/* Horizontal clickable image reel */}
      <div
        ref={stripRef}
        className="flex gap-3 overflow-x-auto pb-1.5 snap-x snap-mandatory scroll-smooth"
      >
        {STORY_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => openSlide(idx)}
            className="group snap-start shrink-0 w-[235px] sm:w-[258px] text-left rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA] overflow-hidden transition-all focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-[#0F2429]">
              <img
                src={slide.image}
                alt={slide.title[language]}
                loading="lazy"
                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${slide.imagePosition ?? 'object-center'}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F2429]/80 via-[#0F2429]/20 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="w-11 h-11 rounded-full bg-white/90 group-hover:bg-[#0F766E] text-[#0F2429] group-hover:text-white flex items-center justify-center shadow-md transition-colors">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </span>
              </div>
              <div className="absolute bottom-2 left-2.5 right-2.5 flex items-end justify-between text-white">
                <span className="text-[11px] font-semibold tracking-wide opacity-90 tabular-nums">
                  {slide.chapterNo} · {slide.category[language]}
                </span>
                <span className="text-[11px] font-bold tabular-nums text-teal-200">
                  {slide.metric}
                </span>
              </div>
            </div>
            <div className="p-3 space-y-1">
              <div className="text-xs font-semibold text-[#0F2429] line-clamp-2 leading-snug">
                {slide.title[language]}
              </div>
              <div className="text-[11px] text-[#4A6066]">
                {slide.metricLabel[language]}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Expanded Animated Story Video Player Modal */}
      {activeSlide && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeSlide.title[language]}
          className="fixed inset-0 z-[70] bg-[#071519]/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-5xl rounded-2xl overflow-hidden bg-[#0F2429] border border-white/15 shadow-2xl flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top chapter progress bars */}
            <div className="px-3 sm:px-4 pt-3 pb-2 bg-[#0B1C20] space-y-2">
              <div className="grid grid-cols-9 gap-1.5">
                {STORY_SLIDES.map((s, idx) => {
                  const widthPct =
                    idx < activeIndex
                      ? 100
                      : idx === activeIndex
                        ? Math.min(100, (elapsedMs / SLIDE_DURATION_MS) * 100)
                        : 0;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => openSlide(idx)}
                      aria-label={`Play chapter ${idx + 1}: ${s.category[language]}`}
                      className="h-2 py-0.5 flex items-center group"
                    >
                      <span className="w-full h-1 rounded-full bg-white/25 overflow-hidden">
                        <span
                          className="block h-full bg-teal-300 transition-[width] duration-75 ease-linear"
                          style={{ width: `${widthPct}%` }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 text-white">
                <div className="text-xs font-medium flex items-center gap-2 min-w-0">
                  <span className="tabular-nums text-teal-300 font-bold">
                    {activeSlide.chapterNo} / 09
                  </span>
                  <span aria-hidden="true" className="text-white/40">
                    ·
                  </span>
                  <span className="truncate">{activeSlide.category[language]}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setVoiceOn((v) => !v)}
                    className={`min-h-[40px] px-3 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                      voiceOn
                        ? 'bg-[#0F766E] border-teal-400 text-white'
                        : 'bg-white/10 border-white/20 text-white/90 hover:bg-white/20'
                    }`}
                  >
                    {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">
                      {voiceOn ? 'Voice On' : 'Voice Off'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close story player"
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Animated Ken Burns visual viewport */}
            <div className="relative flex-1 min-h-[280px] sm:min-h-[390px] aspect-[16/9] max-h-[62vh] overflow-hidden bg-[#0F2429]">
              <img
                key={`${activeSlide.id}-${replaySeed}`}
                src={activeSlide.image}
                alt={activeSlide.title[language]}
                className={`w-full h-full object-cover ${activeSlide.imagePosition ?? 'object-center'} ${
                  isPlaying ? activeSlide.motionClass : ''
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071519]/92 via-[#071519]/35 to-[#071519]/15" />

              {/* Left/Right click zones on desktop */}
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous chapter"
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#071519]/60 hover:bg-[#0F766E] text-white items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next chapter"
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#071519]/60 hover:bg-[#0F766E] text-white items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Animated subtitle & highlight overlay */}
              <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-8 right-4 sm:right-8 space-y-2.5">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-teal-200">
                  <span className="font-display text-2xl sm:text-4xl font-extrabold tabular-nums">
                    {activeSlide.metric}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-white/85">
                    {activeSlide.metricLabel[language]}
                  </span>
                </div>
                <h3 className="font-display text-lg sm:text-2xl font-bold text-white max-w-3xl text-balance leading-snug">
                  {activeSlide.title[language]}
                </h3>
                <p
                  key={`${activeSlide.id}-beat-${beatIndex}`}
                  className="animate-story-caption text-sm sm:text-base text-white/95 max-w-2xl leading-relaxed"
                >
                  {activeSlide.beats[language][beatIndex]}
                </p>
              </div>
            </div>

            {/* Playback controls & direct feature action */}
            <div className="px-3 sm:px-5 py-3 bg-[#0B1C20] border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous slide"
                  className="min-h-[40px] w-10 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="min-h-[40px] px-4 rounded-lg bg-white text-[#0F2429] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next slide"
                  className="min-h-[40px] w-10 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setElapsedMs(0);
                    setReplaySeed((n) => n + 1);
                    setIsPlaying(true);
                  }}
                  aria-label="Replay current chapter"
                  className="min-h-[40px] w-10 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <span className="hidden md:inline text-[11px] text-white/60 pl-1 tabular-nums">
                  {Math.ceil((SLIDE_DURATION_MS - elapsedMs) / 1000)}s · Animated Story Reel
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const target = activeSlide.target;
                  closeModal();
                  if (target) {
                    onNavigate(target.careSubTab, target.supportSubTab);
                  } else {
                    onStartBooking?.();
                  }
                }}
                className="min-h-[40px] px-4 rounded-lg bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>{activeSlide.ctaLabel[language]}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
