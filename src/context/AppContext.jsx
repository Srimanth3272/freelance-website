import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AppContext = createContext();

// Mock data for workers
const MOCK_WORKERS = [];

const CATEGORIES = [
  { id: 'plumber', name: 'Plumber', icon: '🔧', nameHi: 'प्लंबर', nameTe: 'ప్లంబర్', nameTa: 'குழாய்த்தொழிலாளி', color: '#3b82f6' },
  { id: 'electrician', name: 'Electrician', icon: '⚡', nameHi: 'इलेक्ट्रीशियन', nameTe: 'ఎలక్ట్రీషియన్', nameTa: 'மின்சாரத் தொழிலாளி', color: '#f59e0b' },
  { id: 'painter', name: 'Painter', icon: '🎨', nameHi: 'पेंटर', nameTe: 'పెయింటర్', nameTa: 'ஓவியர்', color: '#8b5cf6' },
  { id: 'carpenter', name: 'Carpenter', icon: '🪚', nameHi: 'बढ़ई', nameTe: 'వడ్లవాడు', nameTa: 'தச்சர்', color: '#a16207' },
  { id: 'construction', name: 'Construction', icon: '🏗️', nameHi: 'निर्माण', nameTe: 'నిర్మాణం', nameTa: 'கட்டுமானம்', color: '#dc2626' },
  { id: 'cleaner', name: 'Cleaner', icon: '🧹', nameHi: 'सफाई', nameTe: 'శుభ్రం', nameTa: 'சுத்தம்', color: '#10b981' },
  { id: 'ac_repair', name: 'AC Repair', icon: '❄️', nameHi: 'एसी रिपेयर', nameTe: 'AC రిపేర్', nameTa: 'ஏசி பழுது', color: '#06b6d4' },
  { id: 'appliance', name: 'Appliance Repair', icon: '🔌', nameHi: 'उपकरण मरम्मत', nameTe: 'ఉపకరణ రిపేర్', nameTa: 'சாதன பழுது', color: '#6366f1' },
];

const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
];

const TRANSLATIONS = {
  en: {
    appName: 'KaamWala',
    tagline: 'Find Trusted Workers Near You',
    searchPlaceholder: 'Search for a service... (e.g., "plumber near me")',
    voiceSearch: 'Tap to speak',
    categories: 'Categories',
    nearbyWorkers: 'Nearby Workers',
    viewAll: 'View All',
    bookNow: 'Book Now',
    verified: 'Verified',
    available: 'Available',
    unavailable: 'Busy',
    reviews: 'reviews',
    experience: 'yrs exp',
    perHour: '/hr',
    perDay: '/day',
    login: 'Login',
    signup: 'Sign Up',
    home: 'Home',
    search: 'Search',
    bookings: 'Bookings',
    profile: 'Profile',
    chat: 'Chat',
    howItWorks: 'How It Works',
    step1Title: 'Search',
    step1Desc: 'Find workers by category or describe your problem',
    step2Title: 'Compare',
    step2Desc: 'View profiles, ratings, and transparent prices',
    step3Title: 'Book',
    step3Desc: 'Book instantly and track your service',
    step4Title: 'Review',
    step4Desc: 'Rate your experience and help others',
    aiAssistant: 'AI Assistant',
    aiGreeting: 'Hi! I\'m your KaamWala assistant. How can I help you today?',
    aiPlaceholder: 'Type or speak your problem...',
    popularServices: 'Popular Services',
    whyKaamWala: 'Why KaamWala?',
    benefit1Title: 'Verified Workers',
    benefit1Desc: 'All workers are background-verified for your safety',
    benefit2Title: 'Fair Pricing',
    benefit2Desc: 'AI-powered price estimates ensure you pay a fair price',
    benefit3Title: 'Voice First',
    benefit3Desc: 'Use voice in your language — no typing needed',
    benefit4Title: 'Instant Booking',
    benefit4Desc: 'Book a worker in under 60 seconds',
    getStarted: 'Get Started',
    orContinueWith: 'or continue with',
    enterMobile: 'Enter your mobile number',
    sendOTP: 'Send OTP',
    enterOTP: 'Enter OTP',
    verifyOTP: 'Verify OTP',
    selectRole: 'I am a',
    customer: 'Customer',
    worker: 'Worker',
    filterDistance: 'Distance',
    filterRating: 'Rating',
    filterPrice: 'Price',
    filterAvailability: 'Availability',
    sortBy: 'Sort by',
    results: 'results',
    noResults: 'No workers found',
    tryAgain: 'Try different filters or search terms',
    estimatedPrice: 'Estimated Price',
    bookingDetails: 'Booking Details',
    selectDate: 'Select Date',
    selectTime: 'Select Time',
    describeIssue: 'Describe your issue',
    confirmBooking: 'Confirm Booking',
    paymentMethod: 'Payment Method',
    upi: 'UPI',
    cash: 'Cash',
    workerProfile: 'Worker Profile',
    completedJobs: 'Jobs Done',
    languages: 'Languages',
    skills: 'Skills',
    aboutMe: 'About Me',
    bookThisWorker: 'Book This Worker',
    callNow: 'Call Now',
    messageNow: 'Message',
    heroTitlePrefix: 'Find',
    heroTitleHighlight: 'Trusted Workers',
    heroTitleMid: 'Near You,',
    heroTitleAccent: 'Instantly',
    heroSubtitle: 'Plumbers, electricians, painters, carpenters & more — verified, rated, and ready to help. Just speak or type what you need.',
  },
  hi: {
    appName: 'कामवाला',
    tagline: 'अपने पास भरोसेमंद कारीगर खोजें',
    searchPlaceholder: 'सेवा खोजें... (जैसे "पास में प्लंबर")',
    voiceSearch: 'बोलने के लिए टैप करें',
    categories: 'श्रेणियां',
    nearbyWorkers: 'पास के कारीगर',
    viewAll: 'सभी देखें',
    bookNow: 'अभी बुक करें',
    verified: 'सत्यापित',
    available: 'उपलब्ध',
    unavailable: 'व्यस्त',
    reviews: 'समीक्षाएं',
    experience: 'साल अनुभव',
    login: 'लॉगिन',
    signup: 'साइन अप',
    home: 'होम',
    search: 'खोजें',
    bookings: 'बुकिंग',
    profile: 'प्रोफ़ाइल',
    getStarted: 'शुरू करें',
    enterMobile: 'अपना मोबाइल नंबर दर्ज करें',
    sendOTP: 'OTP भेजें',
    heroTitlePrefix: 'खोजें',
    heroTitleHighlight: 'भरोसेमंद कारीगर',
    heroTitleMid: 'अपने पास,',
    heroTitleAccent: 'तुरंत',
    heroSubtitle: 'प्लंबर, इलेक्ट्रीशियन, पेंटर, बढ़ई और बहुत कुछ - सत्यापित और मदद के लिए तैयार। बस बोलें या टाइप करें।',
  },
  te: {
    appName: 'కామ్‌వాలా',
    tagline: 'మీ సమీపంలో నమ్మకమైన పనివారిని కనుగొనండి',
    searchPlaceholder: 'సేవ కోసం వెతకండి... (ఉదా: "సమీపంలో ప్లంబర్")',
    voiceSearch: 'మాట్లాడటానికి నొక్కండి',
    categories: 'వర్గాలు',
    nearbyWorkers: 'సమీపంలోని పనివారు',
    viewAll: 'అన్నీ చూడండి',
    bookNow: 'ఇప్పుడు బుక్ చేయండి',
    verified: 'ధృవీకరించబడింది',
    available: 'అందుబాటులో',
    unavailable: 'బిజీ',
    reviews: 'సమీక్షలు',
    experience: 'సంవత్సరాల అనుభవం',
    login: 'లాగిన్',
    signup: 'సైన్ అప్',
    home: 'హోమ్',
    search: 'వెతకండి',
    bookings: 'బుకింగ్‌లు',
    profile: 'ప్రొఫైల్',
    getStarted: 'ప్రారంభించండి',
    enterMobile: 'మీ మొబైల్ నంబర్ నమోదు చేయండి',
    sendOTP: 'OTP పంపండి',
    heroTitlePrefix: 'కనుగొనండి',
    heroTitleHighlight: 'నమ్మకమైన పనివారిని',
    heroTitleMid: 'మీ సమీపంలో,',
    heroTitleAccent: 'తక్షణమే',
    heroSubtitle: 'ప్లంబర్లు, ఎలక్ట్రీషియన్లు, పెయింటర్లు మరియు మరిన్ని - ధృవీకరించబడినవారు మరియు సహాయం చేయడానికి సిద్ధంగా ఉన్నారు. మాట్లాడండి లేదా టైప్ చేయండి.',
  },
  ta: {
    appName: 'காம்வாலா',
    tagline: 'உங்களுக்கு அருகிலுள்ள நம்பகமான தொழிலாளர்களைக் கண்டறியுங்கள்',
    searchPlaceholder: 'சேவையைத் தேடுங்கள்...',
    voiceSearch: 'பேச தட்டவும்',
    categories: 'வகைகள்',
    nearbyWorkers: 'அருகிலுள்ள தொழிலாளர்கள்',
    getStarted: 'தொடங்கு',
  }
};

const WORKERS_CACHE_KEY = 'kaamwala_workers_cache';
const APPS_CACHE_KEY = 'kaamwala_applications_cache';
const DELETED_WORKERS_KEY = 'kaamwala_deleted_worker_ids';

function safeParseArray(value, fallback = []) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch (_) {
      return value.split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  return fallback;
}

function normalizeWorker(w) {
  if (!w) return null;
  const priceMin = w.priceRange?.min ?? w.price_min ?? 300;
  const priceMax = w.priceRange?.max ?? w.price_max ?? 800;
  const priceUnit = w.priceRange?.unit ?? w.price_unit ?? 'per hour';
  const area = w.location?.area ?? w.area ?? '';
  const city = w.location?.city ?? w.city ?? 'Hyderabad';
  return {
    ...w,
    name: w.name || '',
    phone: w.phone || '',
    email: w.email || '',
    category: w.category || 'plumber',
    skills: safeParseArray(w.skills, []),
    languages: safeParseArray(w.languages, ['English']),
    experience: Number(w.experience) || 0,
    rating: Number(w.rating) || 0,
    reviews: w.reviews ?? w.reviews_count ?? 0,
    completedJobs: w.completedJobs ?? w.completed_jobs ?? 0,
    bio: w.bio || '',
    avatar: w.avatar || w.photoUrl || w.photo_url || null,
    verified: !!w.verified,
    available: w.available === undefined ? true : !!w.available,
    price_min: Number(priceMin) || 300,
    price_max: Number(priceMax) || 800,
    price_unit: priceUnit,
    area,
    city,
    priceRange: { min: Number(priceMin) || 300, max: Number(priceMax) || 800, unit: priceUnit },
    location: {
      lat: w.location?.lat ?? w.lat ?? 17.3850,
      lng: w.location?.lng ?? w.lng ?? 78.4867,
      area,
      city,
    },
    idProofType: w.idProofType ?? w.id_proof_type ?? '',
    idProofNumber: w.idProofNumber ?? w.id_proof_number ?? '',
    idProofFile: w.idProofFile ?? w.id_proof_file ?? null,
    distance: typeof w.distance === 'number' ? w.distance : Math.round(Math.random() * 10 * 10) / 10,
    portfolio: Array.isArray(w.portfolio) ? w.portfolio : [],
    createdAt: w.createdAt || w.created_at || new Date().toISOString(),
  };
}

function normalizeApplication(a) {
  if (!a) return null;
  const priceMin = a.priceRange?.min ?? a.price_min ?? 300;
  const priceMax = a.priceRange?.max ?? a.price_max ?? 800;
  const priceUnit = a.priceRange?.unit ?? a.price_unit ?? 'per hour';
  return {
    ...a,
    skills: safeParseArray(a.skills, []),
    languages: safeParseArray(a.languages, ['English']),
    photoUrl: a.photoUrl || a.photo_url || null,
    idProofType: a.idProofType || a.id_proof_type || '',
    idProofNumber: a.idProofNumber || a.id_proof_number || '',
    idProofFile: a.idProofFile || a.id_proof_file || null,
    rejectionReason: a.rejectionReason || a.rejection_reason || '',
    priceRange: { min: Number(priceMin) || 300, max: Number(priceMax) || 800, unit: priceUnit },
    area: a.area || '',
    city: a.city || 'Hyderabad',
    experience: Number(a.experience) || 0,
    status: a.status || 'pending',
    submittedAt: a.submittedAt || a.created_at || new Date().toISOString(),
  };
}

function readStorageJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeStorageJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

export function AppProvider({ children }) {
  const [language, setLanguage] = useState('en');
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  // Load cached workers from localStorage so list persists on page refresh
  const [workers, setWorkers] = useState(() => {
    const cached = readStorageJSON(WORKERS_CACHE_KEY, []);
    return Array.isArray(cached) ? cached.map(normalizeWorker).filter(Boolean) : [];
  });
  // Load cached worker applications from localStorage so pending verifications persist on refresh
  const [workerApplications, setWorkerApplications] = useState(() => {
    const cached = readStorageJSON(APPS_CACHE_KEY, []);
    return Array.isArray(cached) ? cached.map(normalizeApplication).filter(Boolean) : [];
  });

  // ─── localStorage helpers ────────────────────────────────────────────────
  const saveWorkersCache = useCallback((list) => {
    writeStorageJSON(WORKERS_CACHE_KEY, list);
  }, []);

  const saveApplicationsCache = useCallback((list) => {
    writeStorageJSON(APPS_CACHE_KEY, list);
  }, []);

  const getDeletedWorkerIds = useCallback(() => {
    const ids = readStorageJSON(DELETED_WORKERS_KEY, []);
    return Array.isArray(ids) ? ids : [];
  }, []);

  const markWorkerDeleted = useCallback((workerId) => {
    const ids = getDeletedWorkerIds();
    if (!ids.includes(workerId)) {
      writeStorageJSON(DELETED_WORKERS_KEY, [...ids, workerId]);
    }
  }, [getDeletedWorkerIds]);

  const clearWorkerDeleted = useCallback((workerId) => {
    const ids = getDeletedWorkerIds();
    if (ids.includes(workerId)) {
      writeStorageJSON(DELETED_WORKERS_KEY, ids.filter(id => id !== workerId));
    }
  }, [getDeletedWorkerIds]);

  // Merge server workers with cached local workers so refresh never wipes out
  // unsynced workers, pending verification edits, or data lost on Render DB reset.
  const mergeWorkers = useCallback((serverList, localList) => {
    const deletedIds = new Set(getDeletedWorkerIds().map(String));
    const serverById = new Map();
    serverList.forEach(raw => {
      const w = normalizeWorker(raw);
      if (w && !deletedIds.has(String(w.id))) {
        serverById.set(String(w.id), w);
      }
    });

    const localById = new Map();
    localList.forEach(raw => {
      const w = normalizeWorker(raw);
      if (w && !deletedIds.has(String(w.id))) {
        localById.set(String(w.id), w);
      }
    });

    const merged = new Map();

    // Add server records first, preserving local edits that failed to sync
    serverById.forEach((srv, id) => {
      const loc = localById.get(id);
      if (loc && loc._pendingUpdate) {
        merged.set(id, { ...srv, ...loc });
      } else if (loc && !srv.avatar && loc.avatar) {
        merged.set(id, { ...srv, avatar: loc.avatar });
      } else {
        merged.set(id, { ...srv, _localOnly: false, _pendingUpdate: false });
      }
    });

    // Keep local-only workers (saved while backend was offline or DB reset)
    localById.forEach((loc, id) => {
      if (!merged.has(id)) {
        merged.set(id, loc);
      }
    });

    return Array.from(merged.values());
  }, [getDeletedWorkerIds]);

  // Fetch workers from backend.
  // Admin fetches /admin/workers (includes unverified workers).
  // Public users fetch /workers (only admin-verified workers).
  const refreshWorkers = useCallback((forceRole) => {
    const role = forceRole || user?.role;
    import('../services/api').then(async ({ workersAPI, adminAPI, authAPI }) => {
      try {
        let data;
        if (role === 'admin' && authAPI.isLoggedIn()) {
          try {
            data = await adminAPI.listWorkers();
          } catch (_) {
            data = await workersAPI.list();
          }
        } else {
          data = await workersAPI.list();
        }
        if (data && Array.isArray(data.workers)) {
          setWorkers(prev => {
            const cached = readStorageJSON(WORKERS_CACHE_KEY, []);
            const baseLocal = prev.length > 0 ? prev : (Array.isArray(cached) ? cached : []);
            const updated = mergeWorkers(data.workers, baseLocal);
            saveWorkersCache(updated);
            return updated;
          });
        }
      } catch (_) {
        // Network error or server sleeping — keep cached data intact
      }
    });
  }, [user?.role, mergeWorkers, saveWorkersCache]);

  // Merge server applications with local applications so pending items never vanish
  const mergeApplications = useCallback((serverApps, localApps) => {
    const byId = new Map();
    const byEmailPending = new Set();

    serverApps.forEach(raw => {
      const a = normalizeApplication(raw);
      if (a) {
        byId.set(String(a.id), { ...a, _localOnly: false });
        if (a.email) byEmailPending.add(`${a.email.toLowerCase()}::${a.status}`);
      }
    });

    localApps.forEach(raw => {
      const a = normalizeApplication(raw);
      if (!a) return;
      const key = String(a.id);
      if (!byId.has(key)) {
        // Avoid duplicating an app already synced to server with same email
        if (a.email && byEmailPending.has(`${a.email.toLowerCase()}::${a.status}`)) return;
        byId.set(key, a);
      } else {
        const srv = byId.get(key);
        // Preserve locally processed status (approved/rejected) if backend update failed
        if (a._pendingStatus) {
          byId.set(key, { ...srv, status: a.status, rejectionReason: a.rejectionReason, _pendingStatus: true });
        } else {
          byId.set(key, {
            ...srv,
            photoUrl: srv.photoUrl || a.photoUrl,
            idProofFile: srv.idProofFile || a.idProofFile,
          });
        }
      }
    });

    return Array.from(byId.values());
  }, []);

  // Fetch applications from backend (admin only)
  const refreshApplications = useCallback(() => {
    import('../services/api').then(({ adminAPI, authAPI }) => {
      if (!authAPI.isLoggedIn()) return;
      adminAPI.listApplications().then((data) => {
        if (data && Array.isArray(data.applications)) {
          setWorkerApplications(prev => {
            const cached = readStorageJSON(APPS_CACHE_KEY, []);
            const baseLocal = prev.length > 0 ? prev : (Array.isArray(cached) ? cached : []);
            const updated = mergeApplications(data.applications, baseLocal);
            saveApplicationsCache(updated);
            return updated;
          });
        }
      }).catch(err => {
        console.error('Failed to fetch applications:', err);
      });
    });
  }, [mergeApplications, saveApplicationsCache]);

  useEffect(() => {
    refreshWorkers();
  }, [refreshWorkers]);

  const t = useCallback((key) => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS['en']?.[key] || key;
  }, [language]);

  const login = useCallback((userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    try {
      localStorage.setItem('kaamwala_user', JSON.stringify(userData));
    } catch (_) {}
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
    import('../services/googleAuth').then(({ disableGoogleAutoSelect }) => disableGoogleAutoSelect());
    import('../services/api').then(({ authAPI }) => authAPI.logout());
  }, []);

  useEffect(() => {
    import('../services/api').then(({ authAPI }) => {
      const storedUser = authAPI.getUser();
      if (storedUser && (authAPI.isLoggedIn() || storedUser.role === 'admin')) {
        setUser(storedUser);
        setIsAuthenticated(true);
      }
    });
  }, []);

  // Load applications when admin is authenticated
  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      refreshApplications();
    }
  }, [isAuthenticated, user?.role, refreshApplications]);

  useEffect(() => {
    if (isAuthenticated) {
      import('../services/api').then(({ bookingsAPI }) => {
        bookingsAPI.list().then(data => {
          if (data && data.bookings) {
            setBookings(data.bookings);
          }
        }).catch(err => console.error('Failed to load bookings:', err));
      });
    } else {
      setBookings([]);
    }
  }, [isAuthenticated]);

  const addBooking = useCallback((booking) => {
    import('../services/api').then(({ bookingsAPI }) => {
      bookingsAPI.create(booking).then(data => {
        if (data.booking) {
          setBookings(prev => [...prev, data.booking]);
        }
      }).catch(err => {
        console.error('Failed to create booking', err);
        setBookings(prev => [...prev, { ...booking, id: Date.now(), status: 'pending', createdAt: new Date() }]);
      });
    });
  }, []);

  // Admin: Add a new worker — always saves to localStorage regardless of server state.
  // New workers default to UNVERIFIED until explicitly verified by admin.
  const addWorker = useCallback(async (workerData) => {
    if (user?.role !== 'admin') {
      console.error('Only admin can add workers');
      return null;
    }

    const isVerified = workerData.verified === true;
    const localWorker = normalizeWorker({
      ...workerData,
      id: Date.now(),
      rating: 0,
      reviews: 0,
      completedJobs: 0,
      verified: isVerified,
      available: true,
      portfolio: [],
      createdAt: new Date().toISOString(),
      _localOnly: true,
    });

    clearWorkerDeleted(localWorker.id);

    // Save to state + cache immediately so refresh never loses it
    setWorkers(prev => {
      const updated = [...prev, localWorker];
      saveWorkersCache(updated);
      return updated;
    });

    // Also save to backend in the background
    try {
      const { adminAPI } = await import('../services/api');
      const data = await adminAPI.addWorker({
        name: localWorker.name,
        phone: localWorker.phone,
        email: localWorker.email,
        category: localWorker.category,
        skills: localWorker.skills,
        experience: localWorker.experience,
        bio: localWorker.bio,
        price_min: localWorker.priceRange.min,
        price_max: localWorker.priceRange.max,
        price_unit: localWorker.priceRange.unit,
        area: localWorker.location.area,
        city: localWorker.location.city,
        languages: localWorker.languages,
        avatar: localWorker.avatar,
        verified: isVerified,
        id_proof_type: localWorker.idProofType || null,
        id_proof_number: localWorker.idProofNumber || null,
        id_proof_file: localWorker.idProofFile || null,
      });

      if (data?.worker) {
        const synced = normalizeWorker({ ...localWorker, ...data.worker, verified: data.worker.verified ?? isVerified, _localOnly: false, _pendingUpdate: false });
        setWorkers(prev => {
          const updated = prev.map(w => w.id === localWorker.id ? synced : w);
          saveWorkersCache(updated);
          return updated;
        });
        // Ensure verification status matches admin's choice even if older server hardcoded verified=1
        if (Boolean(data.worker.verified) !== isVerified) {
          try {
            await adminAPI.updateWorker(data.worker.id, { verified: isVerified });
            setWorkers(prev => {
              const updated = prev.map(w => w.id === data.worker.id ? { ...w, verified: isVerified, _pendingUpdate: false } : w);
              saveWorkersCache(updated);
              return updated;
            });
          } catch (_) {
            setWorkers(prev => {
              const updated = prev.map(w => w.id === data.worker.id ? { ...w, verified: isVerified, _pendingUpdate: true } : w);
              saveWorkersCache(updated);
              return updated;
            });
          }
        }
        return synced;
      }
    } catch (err) {
      console.warn('Backend save failed — worker saved to localStorage only:', err.message);
    }
    return localWorker;
  }, [user?.role, clearWorkerDeleted, saveWorkersCache]);

  // Admin: Update existing worker — always saves to localStorage
  const updateWorker = useCallback(async (workerId, updates) => {
    if (user?.role !== 'admin') {
      console.error('Only admin can update or verify workers');
      return;
    }

    let mergedLocal = null;
    // Apply locally first so UI feels instant
    setWorkers(prev => {
      const updated = prev.map(w => {
        if (w.id !== workerId) return w;
        mergedLocal = normalizeWorker({ ...w, ...updates, _pendingUpdate: true });
        return mergedLocal;
      });
      saveWorkersCache(updated);
      return updated;
    });

    // Sync to backend
    try {
      const { adminAPI } = await import('../services/api');
      const payload = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.phone !== undefined) payload.phone = updates.phone;
      if (updates.email !== undefined) payload.email = updates.email;
      if (updates.category !== undefined) payload.category = updates.category;
      if (updates.skills !== undefined) payload.skills = updates.skills;
      if (updates.experience !== undefined) payload.experience = updates.experience;
      if (updates.bio !== undefined) payload.bio = updates.bio;
      if (updates.available !== undefined) payload.available = updates.available;
      if (updates.verified !== undefined) payload.verified = updates.verified;
      if (updates.avatar !== undefined) payload.avatar = updates.avatar;
      if (updates.languages !== undefined) payload.languages = updates.languages;
      if (updates.priceRange?.min !== undefined) payload.price_min = updates.priceRange.min;
      if (updates.priceRange?.max !== undefined) payload.price_max = updates.priceRange.max;
      if (updates.priceRange?.unit !== undefined) payload.price_unit = updates.priceRange.unit;
      if (updates.location?.area !== undefined) payload.area = updates.location.area;
      if (updates.location?.city !== undefined) payload.city = updates.location.city;
      if (updates.idProofType !== undefined) payload.id_proof_type = updates.idProofType;
      if (updates.idProofNumber !== undefined) payload.id_proof_number = updates.idProofNumber;

      await adminAPI.updateWorker(workerId, payload);
      setWorkers(prev => {
        const updated = prev.map(w => w.id === workerId ? { ...w, _pendingUpdate: false, _localOnly: false } : w);
        saveWorkersCache(updated);
        return updated;
      });
    } catch (err) {
      console.warn('Backend update failed — saved to localStorage only:', err.message);
    }
  }, [user?.role, saveWorkersCache]);

  // Admin: Delete worker — always saves to localStorage
  const deleteWorker = useCallback(async (workerId) => {
    if (user?.role !== 'admin') {
      console.error('Only admin can delete workers');
      return;
    }

    markWorkerDeleted(workerId);
    // Remove locally first
    setWorkers(prev => {
      const updated = prev.filter(w => w.id !== workerId);
      saveWorkersCache(updated);
      return updated;
    });
    // Try backend in background
    try {
      const { adminAPI } = await import('../services/api');
      await adminAPI.deleteWorker(workerId);
    } catch (err) {
      console.warn('Backend delete failed — removed from localStorage only:', err.message);
    }
  }, [user?.role, markWorkerDeleted, saveWorkersCache]);

  // Worker: Submit registration application (persisted to backend DB + localStorage backup)
  const submitWorkerApplication = useCallback(async (applicationData) => {
    const baseApp = normalizeApplication({
      ...applicationData,
      id: Date.now(),
      status: 'pending',
      submittedAt: new Date().toISOString(),
    });

    try {
      const { workersAPI } = await import('../services/api');
      const data = await workersAPI.apply({
        name: baseApp.name,
        email: baseApp.email,
        phone: baseApp.phone,
        password: applicationData.password || 'default_pass_123',
        category: baseApp.category,
        skills: baseApp.skills,
        experience: baseApp.experience,
        bio: baseApp.bio,
        price_min: baseApp.priceRange.min,
        price_max: baseApp.priceRange.max,
        price_unit: baseApp.priceRange.unit,
        area: baseApp.area,
        city: baseApp.city,
        languages: baseApp.languages,
        photo_url: baseApp.photoUrl,
        id_proof_type: baseApp.idProofType,
        id_proof_number: baseApp.idProofNumber,
        id_proof_file: baseApp.idProofFile,
      });
      const syncedApp = normalizeApplication({
        ...baseApp,
        id: data.applicationId || baseApp.id,
        status: 'pending',
        _localOnly: false,
      });
      setWorkerApplications(prev => {
        const updated = [...prev, syncedApp];
        saveApplicationsCache(updated);
        return updated;
      });
      return syncedApp;
    } catch (err) {
      console.error('Failed to submit application via API — saved locally:', err);
      const localApp = { ...baseApp, _localOnly: true };
      setWorkerApplications(prev => {
        const updated = [...prev, localApp];
        saveApplicationsCache(updated);
        return updated;
      });
      return localApp;
    }
  }, [saveApplicationsCache]);

  // Admin: Approve & verify worker application (persisted to backend DB + localStorage)
  const approveWorkerApplication = useCallback(async (appId) => {
    if (user?.role !== 'admin') {
      console.error('Only admin can verify and approve worker applications');
      return;
    }

    const app = workerApplications.find(a => a.id === appId);
    if (!app) return;

    const createLocalVerifiedWorker = (serverWorker) => {
      const worker = normalizeWorker(serverWorker || {
        id: Date.now() + 1,
        name: app.name,
        phone: app.phone,
        email: app.email,
        category: app.category,
        skills: app.skills || [],
        experience: app.experience || 0,
        rating: 0,
        reviews: 0,
        priceRange: app.priceRange || { min: 300, max: 800, unit: 'per hour' },
        location: { lat: 17.3850, lng: 78.4867, area: app.area || '', city: app.city || 'Hyderabad' },
        available: true,
        verified: true,
        avatar: app.photoUrl || null,
        idProofType: app.idProofType || '',
        idProofNumber: app.idProofNumber || '',
        idProofFile: app.idProofFile || null,
        completedJobs: 0,
        portfolio: [],
        languages: app.languages || ['English'],
        bio: app.bio || '',
        createdAt: new Date().toISOString(),
        _localOnly: !serverWorker,
      });

      setWorkers(wPrev => {
        const exists = wPrev.some(w => String(w.id) === String(worker.id));
        const updated = exists
          ? wPrev.map(w => String(w.id) === String(worker.id) ? worker : w)
          : [...wPrev, worker];
        saveWorkersCache(updated);
        return updated;
      });
    };

    try {
      const { adminAPI } = await import('../services/api');
      let serverWorker = null;
      if (!app._localOnly) {
        const data = await adminAPI.approveApplication(appId);
        serverWorker = data?.worker || null;
      } else {
        // Application existed locally only — add verified worker directly to backend if reachable
        const data = await adminAPI.addWorker({
          name: app.name,
          phone: app.phone,
          email: app.email,
          category: app.category,
          skills: app.skills || [],
          experience: app.experience || 0,
          bio: app.bio || '',
          price_min: app.priceRange?.min || 300,
          price_max: app.priceRange?.max || 800,
          price_unit: app.priceRange?.unit || 'per hour',
          area: app.area || '',
          city: app.city || 'Hyderabad',
          languages: app.languages || ['English'],
          avatar: app.photoUrl || null,
          verified: true,
          id_proof_type: app.idProofType || null,
          id_proof_number: app.idProofNumber || null,
          id_proof_file: app.idProofFile || null,
        });
        serverWorker = data?.worker || null;
      }

      setWorkerApplications(prev => {
        const updated = prev.map(a => a.id === appId ? { ...a, status: 'approved', _pendingStatus: false } : a);
        saveApplicationsCache(updated);
        return updated;
      });
      createLocalVerifiedWorker(serverWorker);
      refreshWorkers('admin');
      refreshApplications();
    } catch (err) {
      console.error('Failed to approve application via API — saved locally:', err);
      setWorkerApplications(prev => {
        const updated = prev.map(a => a.id === appId ? { ...a, status: 'approved', _pendingStatus: true } : a);
        saveApplicationsCache(updated);
        return updated;
      });
      createLocalVerifiedWorker(null);
    }
  }, [user?.role, workerApplications, saveWorkersCache, saveApplicationsCache, refreshWorkers, refreshApplications]);

  // Admin: Reject worker application (persisted to backend DB + localStorage)
  const rejectWorkerApplication = useCallback(async (appId, reason) => {
    if (user?.role !== 'admin') {
      console.error('Only admin can reject worker applications');
      return;
    }

    setWorkerApplications(prev => {
      const updated = prev.map(a => a.id === appId ? { ...a, status: 'rejected', rejectionReason: reason, _pendingStatus: true } : a);
      saveApplicationsCache(updated);
      return updated;
    });

    try {
      const { adminAPI } = await import('../services/api');
      await adminAPI.rejectApplication(appId, reason);
      setWorkerApplications(prev => {
        const updated = prev.map(a => a.id === appId ? { ...a, status: 'rejected', rejectionReason: reason, _pendingStatus: false } : a);
        saveApplicationsCache(updated);
        return updated;
      });
      refreshApplications();
    } catch (err) {
      console.error('Failed to reject application via API — saved locally:', err);
    }
  }, [user?.role, saveApplicationsCache, refreshApplications]);

  const value = {
    language,
    setLanguage,
    user,
    isAuthenticated,
    login,
    logout,
    t,
    workers,
    categories: CATEGORIES,
    languages: LANGUAGES,
    bookings,
    addBooking,
    chatMessages,
    setChatMessages,
    addWorker,
    updateWorker,
    deleteWorker,
    workerApplications,
    submitWorkerApplication,
    approveWorkerApplication,
    rejectWorkerApplication,
    refreshWorkers,
    refreshApplications,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
