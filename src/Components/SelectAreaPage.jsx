import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Trees,
  MapPin,
  Sprout,
  ShieldCheck,
} from 'lucide-react';
import Footer from './Footer';

const TEHSIL_DATA = [
  {
    id: 'lahore-city',
    label: 'Lahore City',
    unionCouncils: [
      { name: 'UC-14 Gulberg III', count: 418 },
      { name: 'UC-18 Shadman', count: 295 },
      { name: 'UC-22 Ichhra', count: 512 },
    ],
  },
  {
    id: 'model-town',
    label: 'Model Town',
    unionCouncils: [
      { name: 'UC-85 Model Town', count: 634 },
      { name: 'UC-88 Garden Town', count: 389 },
      { name: 'UC-91 Faisal Town', count: 274 },
    ],
  },
  {
    id: 'cantt',
    label: 'Lahore Cantt',
    unionCouncils: [
      { name: 'UC-51 Cavalry Ground', count: 460 },
      { name: 'UC-54 Defence Phase 1', count: 521 },
    ],
  },
  {
    id: 'shalimar',
    label: 'Shalimar',
    unionCouncils: [
      { name: 'UC-32 Baghbanpura', count: 348 },
      { name: 'UC-36 Mughalpura', count: 287 },
    ],
  },
];

export default function SelectAreaPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedTehsilId, setSelectedTehsilId] = useState('lahore-city');
  const [selectedUcName, setSelectedUcName] = useState('UC-14 Gulberg III');

  const currentTehsil = useMemo(() => {
    return (
      TEHSIL_DATA.find((t) => t.id === selectedTehsilId) || TEHSIL_DATA[0]
    );
  }, [selectedTehsilId]);

  const currentUc = useMemo(() => {
    return (
      currentTehsil.unionCouncils.find((uc) => uc.name === selectedUcName) ||
      currentTehsil.unionCouncils[0]
    );
  }, [currentTehsil, selectedUcName]);

  const handleTehsilChange = (e) => {
    const newTehsilId = e.target.value;
    setSelectedTehsilId(newTehsilId);

    const tehsilObj = TEHSIL_DATA.find((t) => t.id === newTehsilId);
    if (tehsilObj && tehsilObj.unionCouncils.length > 0) {
      setSelectedUcName(tehsilObj.unionCouncils[0].name);
    }
  };

  const handleNext = () => {
    navigate('/donate/tree', {
      state: {
        ...location.state,
        tehsil: currentTehsil.label,
        unionCouncil: currentUc.name,
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      {/* Responsive Task Flow Header + Progress Bar */}
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/login"
              aria-label="Back to previous step"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container transition-colors duration-150"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </Link>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-primary font-headline text-sm font-bold">
                <Trees className="w-4 h-4" aria-hidden="true" />
                <span>Sabz Civic</span>
              </span>
              <span className="hidden sm:inline text-outline-variant">•</span>
              <span className="font-label text-xs sm:text-sm font-semibold text-primary tabular-nums">
                Step 2 of 4: Area
              </span>
            </div>

            <span className="w-10" aria-hidden="true" />
          </div>

          {/* Sleek Green Progress Bar (25% for Step 1 of 4) */}
          <div
            className="w-full h-1.5 rounded-full bg-surface-container-low overflow-hidden"
            role="progressbar"
            aria-valuenow={25}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Step 1 of 4: Area"
          >
            <div className="h-full w-1/4 rounded-full bg-primary transition-all duration-300" />
          </div>
        </div>
      </header>

      {/* Main Responsive Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 lg:pt-12 pb-32 sm:pb-16 flex flex-col gap-6 sm:gap-8">
        {/* Page Heading */}
        <section className="flex flex-col gap-2">
          <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
            Where should we plant?
          </h1>
          <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-2xl">
            Choose your Tehsil and Union Council so our local nursery partner
            plants your tree in your neighbourhood.
          </p>
        </section>

        {/* Area Selection Layout: Single Card on Mobile/Tablet -> Split Grid on Laptop/Desktop */}
        <section className="bg-surface-lowest rounded-2xl p-6 sm:p-8 lg:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/60 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Dropdown Selectors (Left 7 Cols on Desktop) */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-5">
            {/* Select Tehsil */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="tehsil-select"
                className="font-label text-xs sm:text-sm font-semibold text-on-surface"
              >
                Select Tehsil
              </label>
              <select
                id="tehsil-select"
                value={selectedTehsilId}
                onChange={handleTehsilChange}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-base focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              >
                {TEHSIL_DATA.map((tehsil) => (
                  <option key={tehsil.id} value={tehsil.id}>
                    {tehsil.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Select Union Council */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="uc-select"
                className="font-label text-xs sm:text-sm font-semibold text-on-surface"
              >
                Select Union Council
              </label>
              <select
                id="uc-select"
                value={selectedUcName}
                onChange={(e) => setSelectedUcName(e.target.value)}
                className="w-full min-h-[52px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-base focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              >
                {currentTehsil.unionCouncils.map((uc) => (
                  <option key={uc.name} value={uc.name}>
                    {uc.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Desktop/Tablet Inline CTA Button */}
            <div className="hidden sm:block md:col-span-2 lg:col-span-1 pt-2">
              <Link
                to={`/select-details`}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
              >
                <span>Next: Your Details</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Soft Mint Live Union Council Stats Card (Right 5 Cols on Desktop) */}
          <aside className="lg:col-span-5 flex flex-col gap-4">
            <div
              className="rounded-xl bg-primary-container text-on-primary-container p-5 sm:p-6 flex items-start gap-3.5"
              role="status"
            >
              <span className="w-11 h-11 rounded-full bg-surface-lowest text-primary flex items-center justify-center shrink-0 shadow-xs">
                <Trees className="w-5 h-5" aria-hidden="true" />
              </span>

              <div className="flex flex-col gap-1">
                <p className="font-title text-base sm:text-lg font-bold text-primary tabular-nums">
                  {currentUc.count.toLocaleString('en-US')} trees already pledged
                </p>
                <p className="font-body text-sm text-on-primary-container text-pretty">
                  in <span className="font-semibold">{currentUc.name}</span> ({currentTehsil.label}) this season.
                </p>
              </div>
            </div>

            {/* Additional Trust Context for Tablet/Desktop */}
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/60 p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary font-label text-xs font-bold uppercase tracking-wider">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Local Nursery Allocation</span>
              </div>
              <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                Your pledge is automatically grouped under{' '}
                <span className="font-semibold text-on-surface">
                  {currentUc.name}
                </span>{' '}
                so local plantation volunteers receive the exact sapling count
                for your area.
              </p>
              <div className="flex items-center gap-4 pt-1 text-xs font-label font-medium text-on-surface-variant">
                <span className="inline-flex items-center gap-1">
                  <Sprout className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  Native Species
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  Verified UC Team
                </span>
              </div>
            </div>
          </aside>
        </section>
      </main>

      {/* Sticky Bottom CTA Bar (Mobile Only — Desktop/Tablet uses inline card button) */}
      <footer className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant">
        <div className="px-4 py-3">
          <Link
            to={`/select-details`}
            onClick={handleNext}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
          >
            <span>Next: Your Details</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </footer>
      <Footer/>
    </div>
  );
}