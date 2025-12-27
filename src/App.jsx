// src/App.jsx
import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, CheckCircle, ShieldCheck, Layout, Users, Palette, 
  LogOut, Zap, Layers, BarChart3, Award, Target, TrendingUp, 
  Trash2, Save
} from 'lucide-react';

// ========================================================
// 🔑 CONFIG: SET TO true ONLY when you have Firebase ready
// ========================================================
const USE_FIREBASE = false; // ← Set to false for demo / no API key

// Firebase only imported if needed (tree-shaking safe)
let auth = null, db = null, appId = 'agency-builder-pro';

if (USE_FIREBASE) {
  const { initializeApp } = require('firebase/app');
  const { 
    getFirestore, collection, doc, setDoc, onSnapshot, 
    addDoc, deleteDoc 
  } = require('firebase/firestore');
  const { 
    getAuth, signInAnonymously, onAuthStateChanged 
  } = require('firebase/auth');

  // 🔑 REPLACE WITH YOUR FIREBASE CONFIG IF USE_FIREBASE=true
  const firebaseConfig = {
    apiKey: "AIzaSyC...",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef1234567890"
  };

  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

// --- STYLES ---
const STYLES = {
  glass: "backdrop-blur-md bg-white/10 border border-white/20",
  card: "bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden",
  input: "w-full p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:ring-2 focus:ring-blue-500 outline-none transition-all",
  buttonPrimary: "px-5 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-full font-semibold hover:opacity-90 transition-all flex items-center justify-center gap-2 text-sm",
  buttonSecondary: "px-5 py-2.5 bg-transparent border border-zinc-300 dark:border-zinc-700 rounded-full font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 text-sm",
  adminTab: (active) => `flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${active ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`
};

// --- ICON MAP ---
const ICON_MAP = { Zap, Layers, BarChart3, Users, CheckCircle, Award, Target, TrendingUp };

const IconRenderer = ({ name, className, size = 24 }) => {
  const IconComponent = ICON_MAP[name] || Zap;
  return <IconComponent className={className} size={size} />;
};

// --- DEFAULTS ---
const DEFAULT_BRANDING = {
  agencyName: "LUMINA DIGITAL",
  agencyType: "Growth & Automation",
  heroTitle: "We scale brands through precision automation.",
  heroSubtitle: "High-performance marketing and workflow automation for modern enterprises. We turn complexity into conversion.",
};

const DEFAULT_SERVICES = [
  { id: '1', title: 'Marketing Automation', desc: 'Scale your reach without increasing headcount.', icon: 'Zap' },
  { id: '2', title: 'UX/UI Design', desc: 'Interfaces built for conversion and brand loyalty.', icon: 'Layers' },
  { id: '3', title: 'Growth Strategy', desc: 'Data-driven roadmaps to dominate your industry.', icon: 'BarChart3' }
];

const DEFAULT_CASE_STUDIES = [
  { id: 'c1', title: 'Fintech Revolution', client: 'NeoBank', metric: '+340% User Growth', category: 'Automation' },
  { id: 'c2', title: 'E-commerce Scale', client: 'LuxGoods', metric: '2.4x ROAS Increase', category: 'Growth' },
  { id: 'c3', title: 'SaaS Efficiency', client: 'CloudFlow', metric: '-40% Churn Rate', category: 'Strategy' }
];

export default function App() {
  const [user, setUser] = useState(USE_FIREBASE ? null : { uid: 'demo-user' });
  const [view, setView] = useState('home');
  const [adminTab, setAdminTab] = useState('dashboard');
  const [loading, setLoading] = useState(USE_FIREBASE);
  const [connectionError, setConnectionError] = useState(false);
  
  const [branding, setBranding] = useState(DEFAULT_BRANDING);
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [leads, setLeads] = useState([]);
  const [caseStudies, setCaseStudies] = useState(DEFAULT_CASE_STUDIES);

  // Firebase setup (only if enabled)
  useEffect(() => {
    if (!USE_FIREBASE) return;

    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.error("Auth error:", err);
        setConnectionError(true);
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });

    return () => unsubscribe();
  }, []);

  // Firestore listeners (only if enabled)
  useEffect(() => {
    if (!USE_FIREBASE || !user) return;

    const brandingRef = doc(db, 'artifacts', appId, 'public', 'data', 'branding', 'settings');
    const servicesCol = collection(db, 'artifacts', appId, 'public', 'data', 'services');
    const leadsCol = collection(db, 'artifacts', appId, 'public', 'data', 'leads');
    const casesCol = collection(db, 'artifacts', appId, 'public', 'data', 'casestudies');

    const unsubBranding = onSnapshot(brandingRef, snap => {
      setBranding(snap.exists() ? snap.data() : DEFAULT_BRANDING);
    }, console.warn);

    const unsubServices = onSnapshot(servicesCol, snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setServices(data.length ? data : DEFAULT_SERVICES);
    }, console.warn);

    const unsubLeads = onSnapshot(leadsCol, snap => {
      setLeads(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, console.warn);

    const unsubCases = onSnapshot(casesCol, snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setCaseStudies(data.length ? data : DEFAULT_CASE_STUDIES);
    }, console.warn);

    setLoading(false);
    return () => { unsubBranding(); unsubServices(); unsubLeads(); unsubCases(); };
  }, [user]);

  const submitLead = async (formData) => {
    if (!USE_FIREBASE) {
      alert('✅ Demo mode: Lead received! (Not saved permanently)');
      return true;
    }

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'leads'), {
        ...formData,
        timestamp: Date.now(),
        status: 'new'
      });
      return true;
    } catch (e) {
      console.error("Lead failed:", e);
      return false;
    }
  };

  const updateBranding = async (newData) => {
    if (!USE_FIREBASE) {
      setBranding(newData);
      alert('🎨 Demo mode: Branding updated locally!');
      return;
    }

    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'branding', 'settings'), newData);
    } catch (e) {
      console.error("Branding update failed:", e);
    }
  };

  const deleteLead = async (id) => {
    if (!USE_FIREBASE) {
      setLeads(leads.filter(l => l.id !== id));
      alert('🗑️ Demo mode: Lead deleted locally!');
      return;
    }
    if (window.confirm('Delete this lead?')) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leads', id));
    }
  };

  if (connectionError) 
    return <div className="h-screen flex items-center justify-center bg-zinc-950 text-white">Connection Error. Please check Firebase config.</div>;

  if (loading) 
    return <div className="h-screen flex items-center justify-center bg-zinc-950 text-white uppercase tracking-widest font-mono text-xs">Loading...</div>;

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 selection:bg-blue-500 selection:text-white antialiased">
      {view === 'home' ? (
        <AgencyFrontend 
          branding={branding} 
          services={services} 
          caseStudies={caseStudies} 
          onSubmitLead={submitLead} 
          onGoAdmin={() => setView('admin')}
        />
      ) : (
        <AdminDashboard 
          branding={branding}
          services={services}
          leads={leads}
          caseStudies={caseStudies}
          onUpdateBranding={updateBranding}
          onExit={() => setView('home')}
          activeTab={adminTab}
          setActiveTab={setAdminTab}
          onDeleteLead={deleteLead}
        />
      )}
    </div>
  );
}

// ================== FRONTEND ==================
function AgencyFrontend({ branding, services, caseStudies, onSubmitLead, onGoAdmin }) {
  const [formSent, setFormSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleForm = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const data = new FormData(e.target);
    const success = await onSubmitLead({
      name: data.get('name'),
      email: data.get('email'),
      message: data.get('message')
    });
    setSubmitting(false);
    if (success) {
      setFormSent(true);
      e.target.reset();
    }
  };

  const scroll = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col scroll-smooth">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 p-4 md:p-6 backdrop-blur-xl bg-white/70 dark:bg-zinc-950/70 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="text-lg md:text-xl font-black tracking-tighter flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center text-white text-xs">L</div>
            {branding.agencyName}
          </div>
          <div className="hidden md:flex gap-8 font-bold text-[10px] uppercase tracking-[0.2em] text-zinc-500">
            <button onClick={() => scroll('services')} className="hover:text-blue-500 transition-colors">Services</button>
            <button onClick={() => scroll('work')} className="hover:text-blue-500 transition-colors">Work</button>
            <button onClick={() => scroll('about')} className="hover:text-blue-500 transition-colors">Story</button>
            <button onClick={onGoAdmin} className="text-zinc-300 hover:text-blue-600"><ShieldCheck size={16}/></button>
          </div>
          <button onClick={() => scroll('book')} className={STYLES.buttonPrimary}>Book Call</button>
        </div>
      </nav>

      {/* Hero */}
      <header className="pt-40 md:pt-48 pb-20 md:pb-32 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black tracking-[0.2em] uppercase mb-8 inline-block">
            {branding.agencyType}
          </span>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight mb-8 leading-[1.05] max-w-4xl mx-auto">
            {branding.heroTitle}
          </h1>
          <p className="text-base md:text-lg text-zinc-500 max-w-xl mx-auto mb-12 leading-relaxed">
            {branding.heroSubtitle}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button onClick={() => scroll('book')} className={STYLES.buttonPrimary + " !px-8 !py-3.5 !text-sm"}>Get Started <ArrowRight size={16}/></button>
            <button onClick={() => scroll('services')} className={STYLES.buttonSecondary + " !px-8 !py-3.5 !text-sm"}>Our Services</button>
          </div>
        </div>
      </header>

      {/* Services */}
      <section id="services" className="py-24 md:py-32 bg-zinc-50 dark:bg-zinc-900/40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16 md:mb-20">
            <h2 className="text-3xl md:text-4xl font-black mb-3">Core Expertise</h2>
            <p className="text-zinc-500 text-sm md:text-base">Engineered for velocity and predictable scale.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {services.map(s => (
              <div key={s.id} className={STYLES.card + " p-8 md:p-10 hover:border-blue-500 transition-all hover:-translate-y-1 group"}>
                <div className="w-12 h-12 bg-blue-600/10 text-blue-600 rounded-xl flex items-center justify-center mb-8 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <IconRenderer name={s.icon} size={24} />
                </div>
                <h3 className="text-lg md:text-xl font-bold mb-3">{s.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Case Studies */}
      <section id="work" className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-end mb-16 md:mb-20">
            <div>
              <h2 className="text-3xl md:text-4xl font-black mb-3">Selected Work</h2>
              <p className="text-zinc-500 text-sm md:text-base">Results that define industry standards.</p>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {caseStudies.map(item => (
              <div key={item.id} className="relative group overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-900 aspect-[5/6]">
                <div className="absolute inset-0 p-8 flex flex-col justify-end bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent">
                  <span className="text-blue-400 text-[10px] font-black uppercase tracking-widest mb-2">{item.category}</span>
                  <h3 className="text-xl md:text-2xl font-black text-white mb-2">{item.title}</h3>
                  <p className="text-zinc-400 text-sm font-bold mb-4 opacity-80">{item.client}</p>
                  <div className="pt-4 border-t border-white/10">
                    <div className="text-xl md:text-2xl font-black text-white">{item.metric}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24 md:py-32 bg-zinc-950 text-white">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 md:gap-20 items-center">
          <div>
            <span className="text-blue-500 font-black uppercase tracking-[0.2em] text-[10px] mb-6 inline-block">The Story</span>
            <h2 className="text-4xl md:text-5xl font-black mb-8 leading-tight">We optimize for growth.</h2>
            <p className="text-base md:text-lg text-zinc-400 leading-relaxed mb-8">
              Founded on the principle that digital experiences should be frictionless. Every line of code and every pixel serves a specific commercial purpose.
            </p>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <div className="text-3xl font-black mb-1">120+</div>
                <div className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Global Clients</div>
              </div>
              <div>
                <div className="text-3xl font-black mb-1">10YR</div>
                <div className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest">Market Tenure</div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6">
            <div className="p-6 md:p-8 bg-zinc-900 rounded-2xl border border-zinc-800 flex gap-6 items-start">
              <div className="p-3 bg-blue-600 rounded-xl"><Target size={24}/></div>
              <div>
                <h4 className="text-lg font-bold mb-1">Our Mission</h4>
                <p className="text-zinc-400 text-sm leading-relaxed">Democratizing enterprise-grade automation for the world's most ambitious teams.</p>
              </div>
            </div>
            <div className="p-6 md:p-8 bg-zinc-900 rounded-2xl border border-zinc-800 flex gap-6 items-start">
              <div className="p-3 bg-zinc-800 rounded-xl"><Award size={24}/></div>
              <div>
                <h4 className="text-lg font-bold mb-1">The Standard</h4>
                <p className="text-zinc-400 text-sm leading-relaxed">Setting the blueprint for how modern brands engage, convert, and retain.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="book" className="py-24 md:py-32">
        <div className="max-w-4xl mx-auto px-6">
          <div className={STYLES.card + " grid md:grid-cols-2 shadow-2xl"}>
            <div className="p-10 md:p-12 bg-blue-600 text-white flex flex-col justify-between">
              <div>
                <h2 className="text-3xl md:text-4xl font-black mb-4 leading-tight">Secure your audit.</h2>
                <p className="text-base text-blue-100 mb-10">Let's find the high-impact gaps in your funnel.</p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 font-bold uppercase text-[10px] tracking-widest">
                  <CheckCircle size={16}/> 30min Strategy Call
                </div>
                <div className="flex items-center gap-3 font-bold uppercase text-[10px] tracking-widest">
                  <CheckCircle size={16}/> Performance Roadmap
                </div>
              </div>
            </div>
            <div className="p-10 md:p-12 bg-white dark:bg-zinc-900">
              {formSent ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle size={32}/>
                  </div>
                  <h3 className="text-2xl font-black mb-2">Confirmed!</h3>
                  <p className="text-zinc-500 text-sm mb-8 leading-relaxed">Check your inbox for the invitation.</p>
                  <button onClick={() => setFormSent(false)} className="text-blue-500 font-bold uppercase tracking-widest text-[10px]">New Inquiry</button>
                </div>
              ) : (
                <form onSubmit={handleForm} className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest mb-2 opacity-50">Full Name</label>
                    <input name="name" required className={STYLES.input + " !text-sm"} placeholder="E.g. Elon Musk" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest mb-2 opacity-50">Email Address</label>
                    <input name="email" type="email" required className={STYLES.input + " !text-sm"} placeholder="elon@spacex.com" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest mb-2 opacity-50">Brief Note</label>
                    <textarea name="message" rows="3" required className={STYLES.input + " !text-sm"} placeholder="What are your goals?"></textarea>
                  </div>
                  <button disabled={submitting} className={STYLES.buttonPrimary + " w-full !py-3.5 !text-sm"}>
                    {submitting ? 'Sending...' : 'Schedule Now'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-zinc-950 text-white py-20 px-6 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="max-w-sm">
            <div className="text-xl font-black tracking-tighter mb-6">{branding.agencyName}</div>
            <p className="text-zinc-500 text-sm leading-relaxed">
              High-performance digital systems for the next generation of industry leaders.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
            <div>
              <h4 className="font-black text-[10px] uppercase tracking-widest mb-6 text-zinc-400">Links</h4>
              <ul className="space-y-3 font-bold text-xs">
                <li><button onClick={() => scroll('services')} className="hover:text-blue-500">Services</button></li>
                <li><button onClick={() => scroll('work')} className="hover:text-blue-500">Selected Work</button></li>
                <li><button onClick={() => scroll('about')} className="hover:text-blue-500">Our Story</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-black text-[10px] uppercase tracking-widest mb-6 text-zinc-400">Connect</h4>
              <ul className="space-y-3 font-bold text-xs">
                <li><a href="#" className="hover:text-blue-500">LinkedIn</a></li>
                <li><a href="#" className="hover:text-blue-500">X / Twitter</a></li>
              </ul>
            </div>
            <div className="col-span-2 md:col-span-1">
              <h4 className="font-black text-[10px] uppercase tracking-widest mb-6 text-zinc-400">Newsletter</h4>
              <div className="flex gap-2">
                <input placeholder="Email" className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 w-full outline-none focus:ring-1 focus:ring-blue-500 text-xs" />
                <button className="bg-blue-600 p-2.5 rounded-lg"><ArrowRight size={16}/></button>
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-zinc-900 flex flex-col md:flex-row justify-between text-zinc-600 text-[10px] font-bold uppercase tracking-widest gap-4">
          <div>© {new Date().getFullYear()} {branding.agencyName}</div>
          <div className="flex gap-8">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ================== ADMIN ==================
function AdminDashboard({ branding, services, leads, caseStudies, onUpdateBranding, onExit, activeTab, setActiveTab, onDeleteLead }) {
  const [editBrand, setEditBrand] = useState(branding);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => setEditBrand(branding), [branding]);

  const handleBrandSave = () => {
    setIsSaving(true);
    onUpdateBranding(editBrand);
    setTimeout(() => setIsSaving(false), 300);
  };

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 p-8 flex flex-col gap-2 bg-white dark:bg-zinc-900/50">
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="p-2 bg-blue-600 rounded-lg text-white shadow-lg shadow-blue-500/20"><ShieldCheck size={20}/></div>
          <span className="font-black text-sm tracking-tight">AGENCY OS</span>
        </div>
        <button onClick={() => setActiveTab('dashboard')} className={STYLES.adminTab(activeTab === 'dashboard')}><Layout size={16}/> Overview</button>
        <button onClick={() => setActiveTab('leads')} className={STYLES.adminTab(activeTab === 'leads')}><Users size={16}/> Leads ({leads.length})</button>
        <button onClick={() => setActiveTab('branding')} className={STYLES.adminTab(activeTab === 'branding')}><Palette size={16}/> Brand</button>
        <div className="mt-auto pt-6 border-t border-zinc-200 dark:border-zinc-800">
          <button onClick={onExit} className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest">
            <LogOut size={16}/> Exit
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-12">
        <div className="max-w-4xl mx-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-10">
              <h1 className="text-3xl font-black tracking-tight">Dashboard</h1>
              <div className="grid grid-cols-3 gap-6">
                <DashboardStat label="Total Leads" val={leads.length} iconName="Users" color="text-blue-500" />
                <DashboardStat label="Conv. Rate" val="12.4%" iconName="Zap" color="text-yellow-500" />
                <DashboardStat label="Work Items" val={caseStudies.length} iconName="Award" color="text-green-500" />
              </div>
              <div className={STYLES.card}>
                <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                  <h3 className="font-black uppercase text-[10px] tracking-widest text-zinc-400">Recent Activity</h3>
                </div>
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {leads.slice(0, 5).map(l => (
                    <div key={l.id} className="p-5 flex justify-between items-center text-sm">
                      <div>
                        <p className="font-bold">{l.name}</p>
                        <p className="text-xs text-zinc-500">{l.email}</p>
                      </div>
                      <div className="text-[10px] font-mono text-zinc-300 uppercase">{new Date(l.timestamp).toDateString()}</div>
                    </div>
                  ))}
                  {leads.length === 0 && <div className="p-10 text-center text-zinc-400 text-sm italic">Queue is empty.</div>}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'branding' && (
            <div className="space-y-10">
              <div className="flex justify-between items-center">
                <h1 className="text-3xl font-black tracking-tight">Identity</h1>
                <button onClick={handleBrandSave} disabled={isSaving} className={STYLES.buttonPrimary}>
                  {isSaving ? 'Saving...' : <><Save size={16}/> Save</>}
                </button>
              </div>
              <div className="grid grid-cols-1 gap-6">
                <div className={STYLES.card + " p-8 space-y-6"}>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-zinc-400 border-b border-zinc-100 dark:border-zinc-800 pb-4">Core Branding</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] font-black uppercase mb-2 block opacity-50">Agency Name</label>
                      <input value={editBrand.agencyName} onChange={e => setEditBrand({...editBrand, agencyName: e.target.value})} className={STYLES.input + " !text-sm"} />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase mb-2 block opacity-50">Value Prop</label>
                      <input value={editBrand.agencyType} onChange={e => setEditBrand({...editBrand, agencyType: e.target.value})} className={STYLES.input + " !text-sm"} />
                    </div>
                  </div>
                </div>
                <div className={STYLES.card + " p-8 space-y-6"}>
                  <h3 className="font-black text-[10px] uppercase tracking-widest text-zinc-400 border-b border-zinc-100 dark:border-zinc-800 pb-4">Hero Typography</h3>
                  <div>
                    <label className="text-[10px] font-black uppercase mb-2 block opacity-50">Headline</label>
                    <input value={editBrand.heroTitle} onChange={e => setEditBrand({...editBrand, heroTitle: e.target.value})} className={STYLES.input + " !text-sm"} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase mb-2 block opacity-50">Supporting Text</label>
                    <textarea value={editBrand.heroSubtitle} rows="3" onChange={e => setEditBrand({...editBrand, heroSubtitle: e.target.value})} className={STYLES.input + " !text-sm"} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'leads' && (
            <div className="space-y-10">
              <h1 className="text-3xl font-black tracking-tight">Inbound Pipeline</h1>
              <div className={STYLES.card}>
                <table className="w-full text-left">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/50">
                    <tr>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Prospect</th>
                      <th className="p-6 text-[10px] font-black uppercase tracking-widest text-zinc-400">Message</th>
                      <th className="p-6 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {leads.map(l => (
                      <tr key={l.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                        <td className="p-6">
                          <div className="font-bold text-sm">{l.name}</div>
                          <div className="text-[10px] text-zinc-400 uppercase tracking-wider">{l.email}</div>
                        </td>
                        <td className="p-6 text-sm text-zinc-500 max-w-sm truncate">{l.message}</td>
                        <td className="p-6 text-right">
                          <button onClick={() => onDeleteLead(l.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={16}/></button>
                        </td>
                      </tr>
                    ))}
                    {leads.length === 0 && <tr><td colSpan="3" className="p-20 text-center text-zinc-400 text-sm italic">Queue is empty.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function DashboardStat({ label, val, iconName, color }) {
  return (
    <div className={STYLES.card + " p-8 flex justify-between items-center"}>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">{label}</p>
        <p className="text-2xl font-black">{val}</p>
      </div>
      <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 rounded-xl flex items-center justify-center">
        <IconRenderer name={iconName} className={color} size={24} />
      </div>
    </div>
  );
}