const translations = {
  en: {
    // Nav
    'nav.dashboard': 'Dashboard', 'nav.tests': 'Assessments', 'nav.results': 'Results', 'nav.logout': 'Logout',
    // Landing
    'landing.title': 'Early-Stage Dementia Detection', 'landing.subtitle': 'AI-powered cognitive screening that assesses memory, attention, speech, and visuospatial skills to detect early signs of cognitive decline.',
    'landing.cta': 'Start Screening', 'landing.learn': 'Learn More',
    'landing.feat1.title': 'Memory Assessment', 'landing.feat1.desc': 'Word recall and pattern recognition tests to evaluate short-term and working memory.',
    'landing.feat2.title': 'Attention & Executive', 'landing.feat2.desc': 'Trail making and digit span tests measuring focus, processing speed, and executive function.',
    'landing.feat3.title': 'Speech Analysis', 'landing.feat3.desc': 'AI-powered verbal fluency analysis detecting pauses, repetitions, and semantic clustering.',
    'landing.feat4.title': 'Visuospatial Skills', 'landing.feat4.desc': 'Clock drawing and shape copying tests assessing spatial reasoning and constructional ability.',
    'landing.how.title': 'How It Works',
    'landing.how.step1': 'Create your account and set your preferred language',
    'landing.how.step2': 'Complete the cognitive screening assessments',
    'landing.how.step3': 'AI analyzes your results and generates a risk score',
    'landing.how.step4': 'Review detailed results and clinical recommendations',
    // Auth
    'auth.login': 'Sign In', 'auth.register': 'Create Account', 'auth.login.subtitle': 'Welcome back to NeuroScan', 'auth.register.subtitle': 'Start your cognitive health journey',
    'auth.username': 'Username', 'auth.email': 'Email', 'auth.password': 'Password', 'auth.fullname': 'Full Name', 'auth.age': 'Age', 'auth.language': 'Preferred Language',
    'auth.no_account': "Don't have an account?", 'auth.has_account': 'Already have an account?',
    // Dashboard
    'dash.welcome': 'Welcome back', 'dash.assessments': 'Total Assessments', 'dash.latest_risk': 'Latest Risk Score', 'dash.start': 'Start New Assessment',
    'dash.start.desc': 'Complete a full cognitive screening to track your brain health over time.',
    'dash.history': 'Assessment History', 'dash.no_history': 'No assessments yet. Start your first screening!',
    // Tests
    'test.memory': 'Memory Test', 'test.attention': 'Attention Test', 'test.speech': 'Speech Test', 'test.visuospatial': 'Visuospatial Test',
    'test.memory.desc': 'Word recall & pattern memory', 'test.attention.desc': 'Trail making & digit span', 'test.speech.desc': 'Verbal fluency analysis', 'test.visuospatial.desc': 'Clock drawing & shapes',
    'test.hub.title': 'Cognitive Assessment', 'test.hub.subtitle': 'Complete all four tests for a comprehensive screening',
    'test.start': 'Start Test', 'test.next': 'Next', 'test.submit': 'Submit', 'test.finish': 'Finish Assessment',
    'test.memorize': 'Memorize these words', 'test.recall': 'Type the words you remember',
    'test.pattern.memorize': 'Memorize the pattern', 'test.pattern.reproduce': 'Reproduce the pattern',
    'test.trail.instruction': 'Connect the numbers in order (1 → 2 → 3...) as fast as you can',
    'test.digit.instruction': 'Remember the digits and type them in order',
    'test.speech.instruction': 'Name as many animals as you can in 60 seconds',
    'test.speech.start': 'Start Speaking', 'test.speech.stop': 'Stop',
    'test.clock.instruction': 'Draw a clock showing 10 past 11 (11:10)',
    'test.clock.done': 'Done Drawing',
    // Results
    'results.title': 'Assessment Results', 'results.composite': 'Composite Risk Score',
    'results.domains': 'Domain Breakdown', 'results.recommendation': 'Clinical Recommendation',
    'results.trend': 'Score History', 'results.low': 'Low Risk', 'results.moderate': 'Moderate Risk', 'results.high': 'High Risk',
    'results.view': 'View Details', 'results.performance': 'Performance',
    // General
    'loading': 'Loading...', 'error': 'Something went wrong', 'back': 'Back',
  },
  hi: {
    'nav.dashboard': 'डैशबोर्ड', 'nav.tests': 'परीक्षण', 'nav.results': 'परिणाम', 'nav.logout': 'लॉग आउट',
    'landing.title': 'प्रारंभिक मनोभ्रंश पहचान', 'landing.subtitle': 'AI-संचालित संज्ञानात्मक जांच जो स्मृति, ध्यान, भाषण और दृश्य-स्थानिक कौशल का आकलन करती है।',
    'landing.cta': 'जांच शुरू करें', 'landing.learn': 'और जानें',
    'landing.feat1.title': 'स्मृति मूल्यांकन', 'landing.feat1.desc': 'शब्द स्मरण और पैटर्न पहचान परीक्षण।',
    'landing.feat2.title': 'ध्यान और कार्यकारी', 'landing.feat2.desc': 'ट्रेल मेकिंग और अंक अवधि परीक्षण।',
    'landing.feat3.title': 'भाषण विश्लेषण', 'landing.feat3.desc': 'AI-संचालित मौखिक प्रवाह विश्लेषण।',
    'landing.feat4.title': 'दृश्य-स्थानिक कौशल', 'landing.feat4.desc': 'घड़ी ड्राइंग और आकृति प्रतिलिपि परीक्षण।',
    'auth.login': 'साइन इन', 'auth.register': 'खाता बनाएं', 'auth.username': 'उपयोगकर्ता नाम', 'auth.email': 'ईमेल', 'auth.password': 'पासवर्ड', 'auth.fullname': 'पूरा नाम', 'auth.age': 'आयु', 'auth.language': 'पसंदीदा भाषा',
    'auth.no_account': 'खाता नहीं है?', 'auth.has_account': 'पहले से खाता है?',
    'dash.welcome': 'वापस स्वागत है', 'dash.assessments': 'कुल परीक्षण', 'dash.latest_risk': 'नवीनतम जोखिम', 'dash.start': 'नई जांच शुरू करें',
    'dash.start.desc': 'अपने मस्तिष्क स्वास्थ्य को ट्रैक करने के लिए पूर्ण संज्ञानात्मक जांच पूरी करें।',
    'dash.history': 'जांच इतिहास', 'dash.no_history': 'अभी तक कोई जांच नहीं।',
    'test.memory': 'स्मृति परीक्षण', 'test.attention': 'ध्यान परीक्षण', 'test.speech': 'भाषण परीक्षण', 'test.visuospatial': 'दृश्य-स्थानिक परीक्षण',
    'test.hub.title': 'संज्ञानात्मक मूल्यांकन', 'test.hub.subtitle': 'व्यापक जांच के लिए सभी चार परीक्षण पूरे करें',
    'test.start': 'परीक्षण शुरू करें', 'test.next': 'अगला', 'test.submit': 'जमा करें', 'test.finish': 'मूल्यांकन समाप्त करें',
    'test.memorize': 'इन शब्दों को याद करें', 'test.recall': 'याद किए गए शब्द लिखें',
    'test.speech.instruction': '60 सेकंड में अधिक से अधिक जानवरों के नाम बताएं',
    'test.speech.start': 'बोलना शुरू करें', 'test.speech.stop': 'रुकें',
    'test.clock.instruction': '11:10 दिखाने वाली घड़ी बनाएं',
    'results.title': 'मूल्यांकन परिणाम', 'results.composite': 'समग्र जोखिम स्कोर',
    'results.domains': 'डोमेन विवरण', 'results.recommendation': 'नैदानिक अनुशंसा',
    'results.low': 'कम जोखिम', 'results.moderate': 'मध्यम जोखिम', 'results.high': 'उच्च जोखिम',
    'loading': 'लोड हो रहा है...', 'error': 'कुछ गलत हो गया', 'back': 'वापस',
  },
  ta: {
    'nav.dashboard': 'டாஷ்போர்ட்', 'nav.tests': 'சோதனைகள்', 'nav.results': 'முடிவுகள்', 'nav.logout': 'வெளியேறு',
    'landing.title': 'ஆரம்ப நிலை டிமென்ஷியா கண்டறிதல்', 'landing.cta': 'ஸ்கிரீனிங் தொடங்கு',
    'auth.login': 'உள்நுழை', 'auth.register': 'கணக்கு உருவாக்கு',
    'dash.welcome': 'மீண்டும் வரவேற்கிறோம்', 'dash.start': 'புதிய மதிப்பீடு',
    'loading': 'ஏற்றுகிறது...', 'error': 'ஏதோ தவறு', 'back': 'பின்',
  },
  te: {
    'nav.dashboard': 'డాష్‌బోర్డ్', 'nav.tests': 'పరీక్షలు', 'nav.results': 'ఫలితాలు', 'nav.logout': 'లాగ్అవుట్',
    'landing.title': 'ప్రారంభ దశ డెమెన్షియా గుర్తింపు', 'landing.cta': 'స్క్రీనింగ్ ప్రారంభించండి',
    'auth.login': 'సైన్ ఇన్', 'auth.register': 'ఖాతా సృష్టించు',
    'dash.welcome': 'తిరిగి స్వాగతం', 'dash.start': 'కొత్త అంచనా',
    'loading': 'లోడ్ అవుతోంది...', 'error': 'ఏదో తప్పు జరిగింది', 'back': 'వెనుకకు',
  },
  bn: {
    'nav.dashboard': 'ড্যাশবোর্ড', 'nav.tests': 'পরীক্ষা', 'nav.results': 'ফলাফল', 'nav.logout': 'লগআউট',
    'landing.title': 'প্রাথমিক পর্যায়ে ডিমেনশিয়া সনাক্তকরণ', 'landing.cta': 'স্ক্রীনিং শুরু করুন',
    'auth.login': 'সাইন ইন', 'auth.register': 'অ্যাকাউন্ট তৈরি করুন',
    'dash.welcome': 'আবার স্বাগতম', 'dash.start': 'নতুন মূল্যায়ন',
    'loading': 'লোড হচ্ছে...', 'error': 'কিছু ভুল হয়েছে', 'back': 'পেছনে',
  }
};

let currentLang = localStorage.getItem('lang') || 'en';

export function t(key) {
  return translations[currentLang]?.[key] || translations['en']?.[key] || key;
}

export function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  window.dispatchEvent(new CustomEvent('language:changed', { detail: { lang } }));
}

export function getCurrentLanguage() {
  return currentLang;
}

export function getSpeechLangCode(lang) {
  const map = { en: 'en-US', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN', bn: 'bn-IN' };
  return map[lang] || 'en-US';
}

export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'ta', name: 'தமிழ் (Tamil)' },
  { code: 'te', name: 'తెలుగు (Telugu)' },
  { code: 'bn', name: 'বাংলা (Bengali)' },
];
