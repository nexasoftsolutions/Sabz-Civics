import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Trees,
  User,
  Phone,
  Heart,
  Calendar,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export default function SelectDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Pull forwarded state from previous step (SelectTree / SelectArea)
  const stateData = location.state || {};
  const selectedArea = stateData.unionCouncil || 'UC-14 Gulberg III';
  const selectedTrees = stateData.selectedTrees || [
    { name: 'Neem', qty: 1, price: 0 },
    { name: 'Mango', qty: 1, price: 300 },
  ];
  const totalPrice = stateData.totalPrice ?? 300;
  const isFreeOrder = totalPrice === 0;

  // Form state
  const [formData, setFormData] = useState({
    fullName: 'Ayesha Khan',
    phone: '',
    plantInName: '',
    occasion: 'sadaqah',
    message: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const orderPayload = {
      ...stateData,
      ...formData,
      orderId: 'TREE-2026-' + Math.floor(10000 + Math.random() * 90000),
      date: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    if (isFreeOrder) {
      // Free trees skip payment and go straight to thank-you[cite: 1]
      navigate('/thank-you', { state: orderPayload });
    } else {
      // Paid trees go to payment gateway[cite: 1]
      navigate('/donate/payment', { state: orderPayload });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      {/* Task Flow Header + Progress Bar */}
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/donate/tree"
              aria-label="Back to tree selection"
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
                Step 3 of 4: Details
              </span>
            </div>

            <span className="w-10" aria-hidden="true" />
          </div>

          {/* Progress Bar (75% for Step 3 of 4) */}
          <div
            className="w-full h-1.5 rounded-full bg-surface-container-low overflow-hidden"
            role="progressbar"
            aria-valuenow={75}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Step 3 of 4: Details"
          >
            <div className="h-full w-3/4 rounded-full bg-primary transition-all duration-300" />
          </div>
        </div>
      </header>

      {/* Main Responsive Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 lg:pt-12 pb-32 sm:pb-16 flex flex-col gap-6 sm:gap-8">
        {/* Heading */}
        <section className="flex flex-col gap-2">
          <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
            Your details
          </h1>
          <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-2xl">
            We&#39;ll send your digital certificate and order ID to your WhatsApp
            and email[cite: 1].
          </p>
        </section>

        {/* Responsive Layout: Single Form on Mobile -> Split Grid on Laptop/Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Order Summary Card (Desktop Only) */}
          <aside className="hidden lg:flex lg:col-span-5 bg-primary-container text-on-primary-container rounded-2xl p-6 sm:p-7 flex-col gap-5 border border-primary/20 sticky top-28">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-lowest text-primary font-label text-xs font-semibold shadow-xs">
                <Trees className="w-4 h-4" aria-hidden="true" />
                <span>Pledge Summary</span>
              </span>
              <span className="font-label text-xs font-semibold text-primary tabular-nums">
                {selectedArea}
              </span>
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <h2 className="font-title text-sm font-bold uppercase tracking-wider text-primary">
                Selected Saplings
              </h2>
              <ul className="flex flex-col gap-2.5">
                {selectedTrees.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2 bg-surface-lowest/70 px-3.5 py-2.5 rounded-xl text-sm"
                  >
                    <span className="font-body font-medium text-on-surface">
                      {item.qty}× {item.name}
                    </span>
                    <span className="font-label font-semibold text-primary tabular-nums">
                      {item.price === 0
                        ? 'FREE'
                        : `PKR ${item.price * item.qty}`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-primary/20 flex items-center justify-between">
              <span className="font-title text-base font-bold text-on-surface">
                Total Contribution
              </span>
              <span className="font-display text-lg font-extrabold text-primary tabular-nums">
                {totalPrice === 0
                  ? 'FREE'
                  : `PKR ${totalPrice.toLocaleString('en-US')}`}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1 font-body text-xs text-on-primary-container">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>Verified local Union Council plantation drive.</span>
            </div>
          </aside>

          {/* Right Column: Clean White Card Form */}
          <div className="lg:col-span-7 bg-surface-lowest rounded-2xl p-6 sm:p-8 lg:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/60">
            <form
              id="details-form"
              onSubmit={handleSubmit}
              className="flex flex-col gap-5 sm:gap-6"
            >
              {/* Full Name */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="full-name"
                    className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                  >
                    Full Name
                  </label>
                  <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-medium">
                    Auto-filled
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    <User className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <input
                    id="full-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
              </div>

              {/* Phone Number (WhatsApp) */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="phone-whatsapp"
                  className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                >
                  Phone Number (WhatsApp)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <input
                    id="phone-whatsapp"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+92 300 1234567"
                    className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
              </div>

              {/* Plant in the name of */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="plant-in-name"
                  className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                >
                  Plant in the name of
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    <Heart className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <input
                    id="plant-in-name"
                    name="plantInName"
                    type="text"
                    value={formData.plantInName}
                    onChange={handleChange}
                    placeholder="e.g., Haji Abdul Sattar"
                    className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
                <p className="font-label text-xs text-on-surface-variant">
                  e.g., In memory of a loved one, or for your child[cite: 1]
                </p>
              </div>

              {/* Occasion Dropdown */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="occasion-select"
                  className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                >
                  Occasion
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <select
                    id="occasion-select"
                    name="occasion"
                    value={formData.occasion}
                    onChange={handleChange}
                    className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  >
                    <option value="">Select an occasion (optional)</option>
                    <option value="birthday">Birthday</option>
                    <option value="anniversary">Anniversary</option>
                    <option value="memorial">Memorial</option>
                    <option value="sadaqah">General Sadaqah / Charity</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              {/* Optional Personal Message */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="personal-message"
                  className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                >
                  Personal Message (optional)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-on-surface-variant">
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <textarea
                    id="personal-message"
                    name="message"
                    rows={3}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="May this tree bring shade and blessings to our neighbourhood."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
                  />
                </div>
              </div>

              {/* Desktop/Tablet Inline Submit Button */}
              <div className="hidden sm:block pt-2">
                <Link
                  to={`/process-payment`}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
                >
                  <span>
                    {isFreeOrder ? 'Complete Free Pledge' : 'Proceed to Payment'}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Sticky Bottom CTA Bar (Mobile Only — Desktop/Tablet uses inline button) */}
      <footer className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant">
        <div className="px-4 py-3">
          <Link
            to={`/process-payment`}
            form="details-form"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
          >
            <span>
              {isFreeOrder ? 'Complete Free Pledge' : 'Proceed to Payment'}
            </span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </footer>
    </div>
  );
}