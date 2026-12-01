import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  Trees,
  User,
  Sun,
  BadgeCheck,
  MapPin,
  Sprout,
  Award,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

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
    howCta: 'How It Works',
    counterBadge: 'Live Impact Counter',
    ucCountText: '42 Union Councils',
    treesPlantedLabel: 'Trees Planted',
    goalText: '62% of 20k goal',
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
    howCta: 'طریقہ کار',
    counterBadge: 'لائیو امپیکٹ کاؤنٹر',
    ucCountText: '42 یونین کونسلز',
    treesPlantedLabel: 'درخت لگائے جا چکے',
    goalText: '20 ہزار ہدف کا 62%',
    leaderBadge: 'قیادت کا پیغام',
    leaderName: 'طارق محمود',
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
  const navigate = useNavigate();
  const [lang, setLang] = useState('en');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [treeCount, setTreeCount] = useState(11900);

  const t = TRANSLATIONS[lang];
  const isUrdu = lang === 'ur';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isUrdu ? 'rtl' : 'ltr';
  }, [lang, isUrdu]);

  useEffect(() => {
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setTreeCount(12450);
      return;
    }

    const target = 12450;
    const start = 11900;
    const duration = 700;
    const startTime = performance.now();
    let animationFrameId;

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setTreeCount(Math.round(start + (target - start) * eased));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const toggleFaq = (index) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`min-h-screen flex flex-col bg-surface text-on-surface antialiased ${
        isUrdu ? 'font-urdu' : ''
      }`}
    >
      {/* Responsive Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-md shrink-0"
          >
            <span className="w-9 h-9 md:w-10 md:h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
              <Trees className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
            </span>
            <span className="font-headline text-base md:text-lg font-bold text-primary leading-none">
              {t.brandName}
            </span>
          </Link>

          {/* Desktop Center Quick Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8"
          >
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
          </nav>

          {/* Right Controls: EN | اردو Toggle, My Trees & Desktop CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
              to={`/auth/login`}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 min-h-[40px] rounded-full bg-primary-container text-on-primary-container hover:bg-outline-variant font-label text-xs sm:text-sm font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>{t.myTreesLink}</span>
            </Link>

            <Link
              to={`/auth/login`}
              className="hidden lg:inline-flex items-center gap-2 px-5 min-h-[42px] rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-sm font-semibold transition-colors duration-150 shadow-sm"
            >
              <Trees className="w-4 h-4" aria-hidden="true" />
              <span>{t.donateCta}</span>
            </Link>
          </div>
        </div>
      </header>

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
                <h1 className="font-display text-3xl sm:text-4xl xl:text-[44px] xl:leading-[52px] font-extrabold tracking-tight text-primary text-balance">
                  {t.heroTitle}
                </h1>
                <p className="font-body text-sm sm:text-base lg:text-lg text-on-surface-variant text-pretty max-w-prose">
                  {t.heroSubtitle}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to={`/auth/login`}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-primary text-on-primary font-label text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.05)]"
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
                  className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl border border-outline-variant bg-surface-lowest hover:bg-surface-container-low text-primary font-label text-sm sm:text-base font-semibold transition-colors"
                >
                  {t.howCta}
                </a>
              </div>
            </div>

            {/* Live Impact Counter Card */}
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
                  {t.ucCountText}
                </span>
              </header>

              <div className="flex items-baseline justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <p className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums text-primary leading-none">
                    {treeCount.toLocaleString('en-US')}+
                  </p>
                  <p className="font-title text-sm sm:text-base font-semibold text-on-primary-container">
                    {t.treesPlantedLabel}
                  </p>
                </div>
                <span className="font-label text-xs sm:text-sm font-semibold text-on-primary-container tabular-nums">
                  {t.goalText}
                </span>
              </div>

              <div
                className="w-full h-2.5 rounded-full bg-surface-lowest overflow-hidden"
                role="progressbar"
                aria-valuenow={62}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="62% of 20,000 trees goal"
              >
                <div className="h-full w-[62%] rounded-full bg-primary transition-all duration-500" />
              </div>
            </article>
          </div>

          {/* Right Column: Hero Visual Banner */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative h-56 sm:h-72 lg:h-full min-h-[240px] w-full rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.05)] bg-primary-container">
              <img
                src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80"
                alt="Lush green tree foliage in morning sunlight"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-on-surface/40 via-transparent to-transparent" />
            </div>
          </div>
        </section>

        {/* 2. CAMPAIGN LEADER + HOW IT WORKS (Side-by-side on Desktop) */}
        <section
          id="how-it-works"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch scroll-mt-24"
        >
          {/* Campaign Leader Card (5 Columns on Desktop) */}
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

          {/* How It Works 3-Step Grid (7 Columns on Desktop) */}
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
              {/* Step 1 */}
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

              {/* Step 2 */}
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

              {/* Step 3 */}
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

        {/* 3. FAQ ACCORDION SECTION (Centered readable width on Desktop) */}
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

      {/* Responsive Footer (Stacked on Mobile -> Horizontal Bar on Tablet/Desktop) */}
      <footer className="border-t border-outline-variant bg-surface-lowest mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-start">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
                <Trees className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-headline text-base font-bold text-primary">
                {t.brandName}
              </span>
            </div>
            <span className="hidden sm:inline text-outline-variant">•</span>
            <p className="font-body text-xs sm:text-sm text-on-surface-variant">
              {t.footerTagline}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-6"
          >
            <Link
              to="/donate/area"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors duration-150"
            >
              {t.footerDonate}
            </Link>
            <Link
              to="/my-trees"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors duration-150"
            >
              {t.myTreesLink}
            </Link>
            <Link
              to="/login"
              className="font-label text-sm font-medium text-on-surface-variant hover:text-primary transition-colors duration-150"
            >
              {t.footerLogin}
            </Link>
          </nav>

          <p className="font-body text-xs text-on-surface-variant">
            {t.footerCopy}
          </p>
        </div>
      </footer>
    </div>
  );
}