import { Trees, User, Sun, BadgeCheck, MapPin, Sprout, Award, Plus, Minus, ArrowRight, ArrowLeft, Menu, X } from 'lucide-react';
import { supabase  } from '../lib/supaBaseClient';
import { useRouteId } from '../hooks/useRouteId';
import { useState, useEffect, useRef } from 'react';
import Footer from '../Components/Footer';
import { Link } from 'react-router';

const TRANSLATIONS = {
  en: {
    brandName: 'Sabz Civic',
    myTreesLink: 'My Trees',
    loginLink: 'Log In',
    seasonBadge: 'Monsoon Drive 2026',
    heroTitle: 'Plant a Tree, Grow Our Future',
    heroSubtitle:
      'Pledge a native sapling in your Union Council in under two minutes and receive a verified digital certificate to share on WhatsApp.',
    donateCta: 'Donate a Tree',
    volunteerCta: 'Volunteer',
    treesForAreaCta: 'Trees for My Area',
    howCta: 'How It Works',
    counterBadge: 'Live Impact Counter',
    treesPlantedLabel: 'Trees Planted',
    leaderBadge: 'Leadership Message',
    leaderName: 'Tariq Mehmood',
    leaderRole: 'Campaign Convenor, Sabz Civic',
    leaderQuote:
      '"Every sapling pledged on this platform is planted by our local Union Council teams. Join your neighbours today and help bring shade and cleaner air back to our streets."',
    howTitle: 'How It Works',
    howSubtitle: 'Three simple steps from pledge to verified plantation.',
    step1Title: '1. Choose Your Area',
    step1Desc: 'Select your Tehsil and Union Council so saplings reach your neighbourhood.',
    step2Title: '2. Pick a Tree',
    step2Desc: 'Choose free native shade trees or sponsor fruit-bearing saplings.',
    step3Title: '3. Get Your Certificate',
    step3Desc: 'Download your personalized certificate and share it on WhatsApp.',
    faqHeading: 'Frequently Asked Questions',
    faqSubtitle: 'Everything you need to know about tree pledges and local tracking.',
    faqs: [
      {
        q: 'Are trees free or paid?',
        a: 'Native shade saplings like Neem and Shisham are free to pledge through our civic sponsor pool, while fruit-bearing trees like Grafted Mango carry a small PKR 250 nursery contribution.',
      },
      {
        q: 'How is plantation tracked in my area?',
        a: 'Every confirmed order receives a unique Order ID (e.g. TREE-2026-00451) grouped by Union Council so our local planting partner assigns saplings directly to your selected neighbourhood.',
      },
      {
        q: "Can I plant a tree in someone's name?",
        a: "Yes. During the pledge step you can enter a loved one's name and occasion, and their name will appear on your downloadable digital certificate.",
      },
      {
        q: 'When do I receive my digital certificate?',
        a: 'Immediately on the thank-you screen after confirming your tree, with one-tap download and WhatsApp sharing plus an email copy.',
      },
    ],
    footerTagline: 'Verified civic plantation across local Union Councils.',
    footerDonate: 'Donate a Tree',
    footerLogin: 'Log In',
    footerCopy:
      '© 2026 Sabz Civic • Verified by Local Union Council Nurseries',
  },
  ur: {
    brandName: 'سبز سِوک',
    myTreesLink: 'میرے درخت',
    loginLink: 'لاگ ان',
    seasonBadge: 'مون سون مہم 2026',
    heroTitle: 'درخت لگائیں، مستقبل سنواریں',
    heroSubtitle:
      'دو منٹ سے کم وقت میں اپنی یونین کونسل میں مقامی پودا بک کریں اور واٹس ایپ پر شیئر کرنے کے لیے تصدیق شدہ ڈیجیٹل سرٹیفکیٹ حاصل کریں۔',
    donateCta: 'درخت عطیہ کریں',
    treesForAreaCta: 'میرے علاقے کے لیے درخت',
    howCta: 'طریقہ کار',
    counterBadge: 'لائیو امپیکٹ کاؤنٹر',
    treesPlantedLabel: 'درخت لگائے جا چکے',
    leaderBadge: 'قیادت کا پیغام',
    leaderName: 'طارق محمود',
    volunteerCta: 'وولونٹیر',
    leaderRole: 'مہم کنوینر، سبز سِوک',
    leaderQuote:
      '”اس پلیٹ فارم پر بک کیا گیا ہر پودا ہماری مقامی یونین کونسل ٹیمیں لگاتی ہیں۔ آج ہی اپنے پڑوسیوں کے ساتھ شامل ہوں اور گلیوں میں سایہ اور صاف ہوا واپس لائیں۔“',
    howTitle: 'یہ کیسے کام کرتا ہے',
    howSubtitle: 'پودا بک کرنے سے لے کر ڈیجیٹل سرٹیفکیٹ تک تین آسان مراحل۔',
    step1Title: '1. اپنا علاقہ چنیں',
    step1Desc: 'اپنی تحصیل اور یونین کونسل منتخب کریں تاکہ پودے آپ کے علاقے میں لگیں۔',
    step2Title: '2. درخت منتخب کریں',
    step2Desc: 'مفت مقامی سایہ دار پودے یا پھل دار درختوں کا انتخاب کریں۔',
    step3Title: '3. ڈیجیٹل سرٹیفکیٹ لیں',
    step3Desc: 'اپنا تصدیق شدہ سرٹیفکیٹ ڈاؤن لوڈ کریں اور واٹس ایپ پر شیئر کریں۔',
    faqHeading: 'اکثر پوچھے گئے سوالات',
    faqSubtitle: 'درختوں کے عطیہ اور مقامی شجرکاری سے متعلق اہم معلومات۔',
    faqs: [
      {
        q: 'کیا درخت مفت ہیں یا ان کی قیمت ہے؟',
        a: 'نیم اور شیشم جیسے مقامی سایہ دار پودے مفت ہیں، جبکہ قلمی آم جیسے پھل دار پودوں کے لیے 250 روپے نرسری تعاون رکھا گیا ہے۔',
      },
      {
        q: 'میرے علاقے میں شجرکاری کی نگرانی کیسے ہوتی ہے؟',
        a: 'ہر آرڈر کو ایک منفرد آرڈر نمبر ملتا ہے اور یونین کونسل کے حساب سے مقامی ٹیم کو پودے فراہم کیے جاتے ہیں۔',
      },
      {
        q: 'کیا میں کسی عزیز کے نام پر درخت لگا سکتا ہوں؟',
        a: 'جی ہاں، تفصیلات کے مرحلے میں آپ اپنے عزیز کا نام اور موقع لکھ سکتے ہیں جو سرٹیفکیٹ پر شائع ہوگا۔',
      },
      {
        q: 'مجھے ڈیجیٹل سرٹیفکیٹ کب ملے گا؟',
        a: 'درخت کی تصدیق کے فوراً بعد شکریہ اسکرین پر، جہاں سے آپ اسے ڈاؤن لوڈ اور واٹس ایپ پر شیئر کر سکتے ہیں۔',
      },
    ],
    footerTagline: 'مقامی یونین کونسلز میں تصدیق شدہ شجرکاری مہم۔',
    footerDonate: 'درخت عطیہ کریں',
    footerLogin: 'لاگ ان کریں',
    footerCopy:
      '© 2026 سبز سِوک شجرکاری مہم • مقامی یونین کونسل نرسریوں سے تصدیق شدہ',
  },
};

export default function HomePage() {  
  const [donatedTreeCount, setDonatedTreeCount] = useState(null);
  const [treeCountError, setTreeCountError] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [ucCount, setUcCount] = useState(0);
  const [lang, setLang] = useState('en');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuTriggerRef = useRef(null);
  const mobileMenuCloseRef = useRef(null);
  const mobileNavigationRef = useRef(null);
  const id = useRouteId();

  const t = TRANSLATIONS[lang];
  const isUrdu = lang === 'ur';

  useEffect(() => {
    const previousLang = document.documentElement.lang;
    const previousDir = document.documentElement.dir;

    document.documentElement.lang = lang;
    document.documentElement.dir = isUrdu ? 'rtl' : 'ltr';

    return () => {
      document.documentElement.lang = previousLang;
      document.documentElement.dir = previousDir;
    };
  }, [lang, isUrdu]);

  useEffect(() => {
    let isMounted = true;

    async function fetchImpactStats() {
      const [treeCountResult, ucResult] = await Promise.all([
        supabase.rpc('get_public_donated_tree_count'),
        supabase
          .from('union_councils')
          .select('*', { count: 'exact', head: true })
          .eq('province', 'Punjab'),
      ]);

      if (!isMounted) return;

      if (treeCountResult.error) {
        console.error(
          'Error fetching donated tree total:',
          treeCountResult.error.message,
        );
        setTreeCountError('Tree total is temporarily unavailable.');
      } else {
        const total = Number(treeCountResult.data);
        if (!Number.isSafeInteger(total) || total < 0) {
          console.error('Supabase returned an invalid donated tree total.');
          setTreeCountError('Tree total is temporarily unavailable.');
        } else {
          setDonatedTreeCount(total);
          setTreeCountError('');
        }
      }

      if (ucResult.error) {
        console.error('Error fetching union councils:', ucResult.error.message);
      } else {
        setUcCount(ucResult.count || 0);
      }
    }

    void fetchImpactStats();
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleFaq = (index) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mobileMenuCloseRef.current?.focus();

    const handleMenuKeydown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
        return;
      }

      if (event.key !== 'Tab') return;

      const focusableItems = mobileNavigationRef.current?.querySelectorAll(
        'a[href], button:not([disabled])',
      );
      if (!focusableItems?.length) return;

      const firstItem = focusableItems[0];
      const lastItem = focusableItems[focusableItems.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };

    window.addEventListener('keydown', handleMenuKeydown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleMenuKeydown);
      if (mobileMenuTriggerRef.current?.isConnected) {
        mobileMenuTriggerRef.current.focus();
      }
    };
  }, [isMobileMenuOpen]);

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`min-h-screen flex flex-col bg-surface text-on-surface antialiased ${
        isUrdu ? 'font-urdu' : ''
      }`}
    >
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-primary rounded-md shrink-0"
          >
            <span className="w-9 h-9 md:w-10 md:h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Trees className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
            </span>
            <span className="font-headline text-base md:text-lg font-bold text-primary leading-none">
              {t.brandName}
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-5 2xl:gap-8"
          >
            <Link
              to={`/donate-tree/${id}`}
              className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
            > 
              {t.treesForAreaCta}
            </Link>
            <a
              href="#how-it-works"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              {t.howTitle}
            </a>
            <a
              href="#faq"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              {t.faqHeading}
            </a>
            <Link
              to="/volunteer"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors"
            >
              {t.volunteerCta}
            </Link>
          </nav>

          <div className="hidden xl:flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label="Language toggle"
              className="inline-flex items-center p-1 rounded-full bg-surface-container-low border border-outline-variant"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-2.5 sm:px-3 py-1 rounded-full font-label text-xs font-semibold transition-colors duration-150 ${
                  lang === 'en'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('ur')}
                aria-pressed={lang === 'ur'}
                className={`px-2.5 sm:px-3 py-1 rounded-full font-label text-xs font-semibold transition-colors duration-150 ${
                  lang === 'ur'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                اردو
              </button>
            </div>

            <Link
              to={`/auth/login/${id}`}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 min-h-10 rounded-full bg-primary-container text-on-primary-container hover:bg-outline-variant font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>{t.myTreesLink}</span>
            </Link>

            <Link
              to={`/auth/login/${id}`}
              className="hidden lg:inline-flex items-center gap-2 px-5 min-h-10.5 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-sm font-semibold transition-colors duration-150 shadow-sm"
            >
              <Trees className="w-4 h-4" aria-hidden="true" />
              <span>{t.donateCta}</span>
            </Link>
          </div>

          <button
            ref={mobileMenuTriggerRef}
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            className="xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 z-50">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-black/40"
          />
          <aside
            ref={mobileNavigationRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={`absolute inset-y-0 ${
              isUrdu ? 'right-0' : 'left-0'
            } flex w-[min(88vw,22rem)] flex-col overflow-y-auto bg-surface-lowest p-5 shadow-2xl`}
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-5">
              <Link
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-md"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary">
                  <Trees className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-headline text-base font-bold text-primary">
                  {t.brandName}
                </span>
              </Link>
              <button
                ref={mobileMenuCloseRef}
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile primary navigation"
              className="flex flex-col gap-1 py-5"
            >
              <Link
                to={`/donate-tree/${id}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-xl px-4 py-3 font-label text-sm font-medium text-on-surface hover:bg-primary-container hover:text-primary"
              >
                {t.treesForAreaCta}
              </Link>
              <a
                href="#how-it-works"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-xl px-4 py-3 font-label text-sm font-medium text-on-surface hover:bg-primary-container hover:text-primary"
              >
                {t.howTitle}
              </a>
              <a
                href="#faq"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-xl px-4 py-3 font-label text-sm font-medium text-on-surface hover:bg-primary-container hover:text-primary"
              >
                {t.faqHeading}
              </a>
              <Link
                to="/volunteer"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-xl px-4 py-3 font-label text-sm font-medium text-on-surface hover:bg-primary-container hover:text-primary"
              >
                {t.volunteerCta}
              </Link>
            </nav>

            <div className="mt-auto flex flex-col gap-4 border-t border-outline-variant pt-5">
              <div
                role="group"
                aria-label="Language toggle"
                className="inline-flex w-fit items-center p-1 rounded-full bg-surface-container-low border border-outline-variant"
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`px-3 py-1.5 rounded-full font-label text-xs font-semibold transition-colors duration-150 ${
                    lang === 'en'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('ur')}
                  aria-pressed={lang === 'ur'}
                  className={`px-3 py-1.5 rounded-full font-label text-xs font-semibold transition-colors duration-150 ${
                    lang === 'ur'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  اردو
                </button>
              </div>
              <Link
                to={`/auth/login/${id}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary-container px-4 font-label text-sm font-semibold text-on-primary-container hover:bg-outline-variant"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span>{t.myTreesLink}</span>
              </Link>
              <Link
                to={`/auth/login/${id}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-label text-sm font-semibold text-on-primary hover:bg-primary-hover"
              >
                <Trees className="h-4 w-4" aria-hidden="true" />
                <span>{t.donateCta}</span>
              </Link>
            </div>
          </aside>
        </div>
      )}

      <main
        id="top"
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-14 flex flex-col gap-10 sm:gap-14 lg:gap-20"
      >
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-6 order-2 lg:order-1">
            <div className="bg-surface-lowest rounded-2xl p-6 sm:p-8 lg:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.05)] flex flex-col gap-5">
              <div>
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-semibold"
                >
                  <Sun className="w-4 h-4" aria-hidden="true" />
                  <span>{t.seasonBadge}</span>
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <h1 className="font-display text-3xl sm:text-4xl xl:text-[44px] xl:leading-13 font-extrabold tracking-tight text-primary text-balance">
                  {t.heroTitle}
                </h1>
                <p className="font-body text-sm sm:text-base lg:text-lg text-on-surface-variant text-pretty max-w-prose">
                  {t.heroSubtitle}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to={`/auth/login/${id}`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-12 px-7 py-3 rounded-xl bg-primary text-on-primary font-label text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.05)]"
                >
                  <Trees className="w-5 h-5" aria-hidden="true" />
                  <span>{t.donateCta}</span>
                  {isUrdu ? (
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                </Link>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center min-h-12 px-6 py-3 rounded-xl border border-outline-variant bg-surface-lowest hover:bg-surface-container-low text-primary font-label text-sm sm:text-base font-semibold transition-colors"
                >
                  {t.howCta}
                </a>
              </div>
            </div>

            <article className="w-full bg-primary-container text-on-primary-container rounded-2xl p-6 sm:p-7 flex flex-col gap-4">
              <header className="flex items-center justify-between gap-2">
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-lowest text-primary font-label text-xs font-semibold"
                >
                  <BadgeCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{t.counterBadge}</span>
                </span>
                <span className="font-label text-xs sm:text-sm font-semibold text-on-primary-container tabular-nums">
                  {ucCount} Union Councils
                </span>
              </header>

              <div className="flex items-baseline justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <p className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums text-primary leading-none">
                    {donatedTreeCount === null
                      ? '—'
                      : `${donatedTreeCount.toLocaleString()}+`}
                  </p>
                  <p className="font-title text-sm sm:text-base font-semibold text-on-primary-container">
                    {t.treesPlantedLabel}
                  </p>
                  {treeCountError && (
                    <p role="status" className="font-label text-xs text-on-primary-container">
                      {treeCountError}
                    </p>
                  )}
                </div>
              </div>

            </article>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative h-56 sm:h-72 lg:h-full min-h-60 w-full rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.05)] bg-primary-container">
              <img
                src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80"
                alt="Lush green tree foliage in morning sunlight"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-on-surface/40 via-transparent to-transparent" />
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch scroll-mt-24"
        >
          <article className="lg:col-span-5 bg-surface-lowest text-on-surface-lowest rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)] flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-4">
              <span className="self-start px-3 py-1 rounded-full bg-primary-container text-primary font-label text-xs font-semibold">
                {t.leaderBadge}
              </span>

              <blockquote className="font-body text-sm sm:text-base lg:text-[17px] leading-relaxed text-on-surface text-pretty">
                {t.leaderQuote}
              </blockquote>
            </div>

            <footer className="flex items-center gap-3.5 pt-3 border-t border-outline-variant">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80"
                alt={t.leaderName}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-primary-container shrink-0"
              />
              <div className="flex flex-col gap-0.5">
                <h2 className="font-title text-base sm:text-lg font-bold text-on-surface">
                  {t.leaderName}
                </h2>
                <p className="font-label text-xs sm:text-sm font-medium text-primary">
                  {t.leaderRole}
                </p>
              </div>
            </footer>
          </article>

          <div className="lg:col-span-7 bg-surface-lowest rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.05)] flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-xl sm:text-2xl font-bold text-primary">
                {t.howTitle}
              </h2>
              <p className="font-body text-sm text-on-surface-variant">
                {t.howSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              <div className="p-4 sm:p-5 rounded-xl bg-surface-container-low border border-outline-variant/60 flex sm:flex-col items-start gap-3.5">
                <span className="w-11 h-11 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-sm sm:text-base font-bold text-on-surface">
                    {t.step1Title}
                  </h3>
                  <p className="font-body text-xs sm:text-sm text-on-surface-variant">
                    {t.step1Desc}
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-surface-container-low border border-outline-variant/60 flex sm:flex-col items-start gap-3.5">
                <span className="w-11 h-11 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                  <Sprout className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-sm sm:text-base font-bold text-on-surface">
                    {t.step2Title}
                  </h3>
                  <p className="font-body text-xs sm:text-sm text-on-surface-variant">
                    {t.step2Desc}
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-surface-container-low border border-outline-variant/60 flex sm:flex-col items-start gap-3.5">
                <span className="w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-sm sm:text-base font-bold text-on-surface">
                    {t.step3Title}
                  </h3>
                  <p className="font-body text-xs sm:text-sm text-on-surface-variant">
                    {t.step3Desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="faq"
          className="w-full max-w-4xl mx-auto flex flex-col gap-5 sm:gap-6 scroll-mt-24"
        >
          <div className="flex flex-col gap-1 sm:text-center">
            <h2 className="font-headline text-xl sm:text-2xl lg:text-3xl font-bold text-primary">
              {t.faqHeading}
            </h2>
            <p className="font-body text-sm sm:text-base text-on-surface-variant">
              {t.faqSubtitle}
            </p>
          </div>

          <div className="bg-surface-lowest rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] divide-y divide-outline-variant overflow-hidden">
            {t.faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={index} className="faq-item">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(index)}
                    className={`w-full px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-4 hover:bg-surface-container-low transition-colors duration-150 ${
                      isUrdu ? 'text-right' : 'text-left'
                    }`}
                  >
                    <span className="font-title text-base sm:text-lg font-semibold text-on-surface">
                      {faq.q}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-primary-container/70 text-primary flex items-center justify-center shrink-0">
                      {isOpen ? (
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-8 pb-5 sm:pb-6">
                      <p className="font-body text-sm sm:text-base text-on-surface-variant leading-relaxed text-pretty">
                        {faq.a}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}