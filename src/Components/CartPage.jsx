import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Minus,
  MapPin,
  Trees,
} from 'lucide-react';
import Footer from './Footer';

const TREE_SPECIES = [
  {
    id: 'neem',
    name: 'Neem',
    benefit: 'Fast-growing shade & air purifier',
    price: 0,
    image:
      'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=600&q=80',
    alt: 'Neem tree sapling',
  },
  {
    id: 'shisham',
    name: 'Shisham',
    benefit: 'Hardy native canopy for parks & roads',
    price: 0,
    image:
      'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=600&q=80',
    alt: 'Shisham tree sapling',
  },
  {
    id: 'mango',
    name: 'Mango',
    benefit: 'Fruit-bearing tree for schools & courtyards',
    price: 300,
    image:
      'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80',
    alt: 'Mango tree sapling',
  },
];

export default function CartPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Pull selected area from previous route state if available
  const selectedArea = location.state?.unionCouncil || 'UC-14 Gulberg III';

  // Initial quantities matching your HTML defaults
  const [quantities, setQuantities] = useState({
    neem: 1,
    shisham: 0,
    mango: 1,
  });

  const adjustQty = (id, delta) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  };

  const { totalQty, totalPrice, selectedTrees } = useMemo(() => {
    return TREE_SPECIES.reduce(
      (acc, tree) => {
        const qty = quantities[tree.id] || 0;
        acc.totalQty += qty;
        acc.totalPrice += qty * tree.price;
        if (qty > 0) {
          acc.selectedTrees.push({ ...tree, qty });
        }
        return acc;
      },
      { totalQty: 0, totalPrice: 0, selectedTrees: [] }
    );
  }, [quantities]);

  const handleContinue = () => {
    if (totalQty === 0) return;
    navigate('/donate/details', {
      state: {
        ...location.state,
        unionCouncil: selectedArea,
        selectedTrees,
        totalQty,
        totalPrice,
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      {/* Task Flow Header + Sleek Green Progress Bar */}
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/donate-tree`}
              aria-label="Back to area selection"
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
                Step 1 of 4: Select Tree
              </span>
            </div>

            <span className="w-10" aria-hidden="true" />
          </div>

          {/* Progress Bar (50% for Step 2 of 4) */}
          <div
            className="w-full h-1.5 rounded-full bg-surface-container-low overflow-hidden"
            role="progressbar"
            aria-valuenow={25}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Step 1 of 4: Select Tree"
          >
            <div className="h-full w-1/2 rounded-full bg-primary transition-all duration-300" />
          </div>
        </div>
      </header>

      {/* Main Responsive Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-32 flex flex-col gap-6 sm:gap-8">
        {/* Heading & Selected Area Pill */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
              Choose your saplings
            </h1>
            <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-prose">
              Pick one or more native trees to be planted in your chosen
              neighbourhood.
            </p>
          </div>

          <div className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-primary-container text-on-primary-container font-label text-xs sm:text-sm font-semibold">
            <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>{selectedArea}</span>
          </div>
        </section>

        {/* Responsive Tree Selection Grid: 1 Col Mobile -> 2 Cols Tablet -> 3 Cols Laptop/Desktop */}
        <section
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
          aria-label="Available tree species"
        >
          {TREE_SPECIES.map((tree) => {
            const qty = quantities[tree.id] || 0;
            const isFree = tree.price === 0;
            const isSelected = qty > 0;

            return (
              <article
                key={tree.id}
                className={`bg-surface-lowest rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border transition-all flex flex-col justify-between gap-4 ${
                  isSelected
                    ? 'border-primary/60 ring-1 ring-primary/20'
                    : 'border-outline-variant/60'
                }`}
              >
                {/* Top Card Content: Horizontal on Mobile, Vertical Showcase on Desktop */}
                <div className="grid grid-cols-[88px_1fr] lg:grid-cols-1 gap-3.5 sm:gap-4 items-center lg:items-stretch">
                  <div className="relative w-[88px] h-[88px] lg:w-full lg:h-44 rounded-xl overflow-hidden bg-surface-container-low shrink-0">
                    <img
                      src={tree.image}
                      alt={tree.alt}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`hidden lg:inline-flex absolute top-3 right-3 px-3 py-1 rounded-full font-label text-xs font-bold tabular-nums shadow-sm ${
                        isFree
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-secondary-container text-on-secondary-container'
                      }`}
                    >
                      {isFree
                        ? 'FREE'
                        : `PKR ${tree.price.toLocaleString('en-US')}`}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-title text-base sm:text-lg font-bold text-on-surface">
                        {tree.name}
                      </h2>
                      <span
                        className={`lg:hidden px-2.5 py-0.5 rounded-full font-label text-xs font-bold tabular-nums shrink-0 ${
                          isFree
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {isFree
                          ? 'FREE'
                          : `PKR ${tree.price.toLocaleString('en-US')}`}
                      </span>
                    </div>

                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                      {tree.benefit}
                    </p>
                  </div>
                </div>

                {/* Bottom Quantity Stepper */}
                <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                  <span className="font-label text-xs sm:text-sm font-semibold text-on-surface-variant">
                    Quantity
                  </span>

                  <div className="inline-flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => adjustQty(tree.id, -1)}
                      disabled={qty === 0}
                      aria-label={`Decrease ${tree.name} quantity`}
                      className="w-9 h-9 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container disabled:opacity-40 flex items-center justify-center transition-colors duration-150"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <span className="min-w-[28px] text-center font-title text-base font-bold text-on-surface tabular-nums">
                      {qty}
                    </span>

                    <button
                      type="button"
                      onClick={() => adjustQty(tree.id, 1)}
                      aria-label={`Increase ${tree.name} quantity`}
                      className="w-9 h-9 rounded-full bg-primary-container text-primary hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors duration-150"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {/* Sticky Responsive Bottom Summary Bar */}
      <footer className="fixed bottom-0 inset-x-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant shadow-[0_-4px_20px_rgba(0,0,0,0.04)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
            <span className="font-title text-base sm:text-lg font-bold text-on-surface tabular-nums">
              {totalQty === 1 ? '1 tree selected' : `${totalQty} trees selected`}
            </span>
            <span className="font-label text-xs sm:text-sm font-bold text-primary tabular-nums">
              {totalPrice === 0
                ? 'Total: FREE'
                : `Total: PKR ${totalPrice.toLocaleString('en-US')}`}
            </span>
          </div>

          <Link
            to={`/select-area`}
            onClick={handleContinue}
            disabled={totalQty === 0}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 sm:px-8 py-3 rounded-xl bg-primary text-on-primary font-label text-sm sm:text-[15px] font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
          >
            <span>Continue</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </footer>
      <Footer/>
    </div>
  );
}