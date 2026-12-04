import React, { useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  Home,
  CheckCircle2,
  Copy,
  Check,
  Trees,
  Download,
  Share2,
} from 'lucide-react';
import { useRouteId } from '../hooks/useRouteId';

export default function ThankYouPage() {
  const location = useLocation();
  const routeId = useRouteId();
  const stateData = location.state || {};

  const orderId = stateData.orderId || stateData.dbRecord?.id || 'Unavailable';
  const fullName = stateData.fullName || 'Unavailable';
  const plantInName = stateData.plantInName || 'Not specified';
  const unionCouncil = stateData.unionCouncil || 'Unavailable';
  const occasion = stateData.occasion || 'Not specified';
  const date = stateData.date || 'Unavailable';
  const selectedTrees = Array.isArray(stateData.selectedTrees)
    ? stateData.selectedTrees
    : [];

  const treesSummary = selectedTrees
    .map((t) => `${t.qty}× ${t.name}`)
    .join(', ') || 'Unavailable';

  const [copied, setCopied] = useState(false);
  const [downloadText, setDownloadText] = useState(
    'Download Certificate (PDF/Image)'
  );
  const [whatsappText, setWhatsappText] = useState('Share on WhatsApp');

  const handleCopyOrderId = () => {
    if (orderId === 'Unavailable') return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(orderId).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFeedback = (setter, tempText) => {
    setter(tempText);
    setTimeout(() => {
      setter(
        setter === setDownloadText
          ? 'Download Certificate (PDF/Image)'
          : 'Share on WhatsApp'
      );
    }, 1800);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      {/* Top Completion Header & Progress Bar */}
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/dashboard/${routeId}`}
              aria-label="Back to homepage"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container transition-colors duration-150"
            >
              <Home className="w-5 h-5" aria-hidden="true" />
            </Link>

            <span className="font-label text-xs sm:text-sm font-semibold text-primary tabular-nums">
              Step 4 of 4: Complete
            </span>

            <span className="w-10" aria-hidden="true" />
          </div>

          <div
            className="w-full h-1.5 rounded-full bg-surface-container-low overflow-hidden"
            role="progressbar"
            aria-valuenow={100}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Step 4 of 4: Complete"
          >
            <div className="h-full w-full rounded-full bg-primary" />
          </div>
        </div>
      </header>

      {/* Main Responsive Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-8 sm:gap-10">
        {/* Top Confirmation Banner */}
        <section className="rounded-2xl bg-primary-container text-on-primary-container p-6 sm:p-8 lg:p-10 flex flex-col items-center text-center gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
          <span className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md">
            <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
          </span>

          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
              Thank You! Your Tree is Pledged
            </h1>
            <p className="font-body text-sm sm:text-base text-on-primary-container text-pretty max-w-prose">
              An email confirmation has been sent. Quote your Order ID anytime
              for plantation updates.
            </p>
          </div>

          {/* Copyable Order ID Pill */}
          <button
            type="button"
            onClick={handleCopyOrderId}
            disabled={orderId === 'Unavailable'}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-lowest text-primary border border-outline-variant hover:bg-surface-container-low transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary shadow-xs"
          >
            <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums">
              {orderId}
            </span>
            {copied ? (
              <Check className="w-4 h-4 text-primary" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="font-label text-xs font-semibold">
              {copied ? 'Copied!' : 'Copy'}
            </span>
          </button>
        </section>

        {/* Certificate Preview Card */}
        <article
          aria-label="Digital Certificate of Plantation"
          className="bg-surface-lowest rounded-2xl p-4 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-outline-variant/60"
        >
          {/* Outer Botanical Border */}
          <div className="rounded-xl border-2 border-primary p-2 sm:p-3">
            {/* Inner Botanical Frame */}
            <div className="rounded-lg border border-outline-variant bg-surface p-6 sm:p-8 lg:p-10 flex flex-col gap-6 sm:gap-8 text-center">
              {/* Certificate Header */}
              <header className="flex flex-col items-center gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-xs">
                    <Trees className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-headline text-lg sm:text-xl font-bold text-primary">
                    Sabz Civic
                  </span>
                </div>

                <span className="px-4 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-bold uppercase tracking-wider">
                  Certificate of Plantation
                </span>
              </header>

              {/* Recipient Dedication */}
              <div className="flex flex-col gap-2 py-4 border-y border-outline-variant">
                <p className="font-label text-xs sm:text-sm text-on-surface-variant font-medium">
                  Planted in the name of
                </p>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
                  {plantInName}
                </h2>
                <p className="font-body text-sm sm:text-base text-on-surface-variant">
                  Pledged by{' <span className="font-semibold text-on-surface">'}
                  {fullName}
                  {'</span>'} • {occasion}
                </p>
              </div>

              {/* Plantation Metadata Grid */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left bg-surface-lowest/60 p-4 sm:p-5 rounded-xl border border-outline-variant/50">
                <div className="flex flex-col gap-1">
                  <dt className="font-label text-xs text-on-surface-variant">
                    Trees &amp; Quantity
                  </dt>
                  <dd className="font-title text-base font-bold text-on-surface tabular-nums">
                    {treesSummary}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="font-label text-xs text-on-surface-variant">
                    Union Council
                  </dt>
                  <dd className="font-title text-base font-bold text-on-surface">
                    {unionCouncil}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="font-label text-xs text-on-surface-variant">
                    Order ID
                  </dt>
                  <dd className="font-mono text-xs sm:text-sm font-semibold text-primary tabular-nums">
                    {orderId}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="font-label text-xs text-on-surface-variant">
                    Date
                  </dt>
                  <dd className="font-title text-base font-bold text-on-surface tabular-nums">
                    {date}
                  </dd>
                </div>
              </dl>

              {/* Leader Photo & Signature Footer */}
              <footer className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-left">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                    alt="Tariq Mehmood"
                    className="w-11 h-11 rounded-full object-cover border-2 border-primary/20 shrink-0 shadow-xs"
                  />
                  <div className="flex flex-col">
                    <span className="font-label text-sm font-bold text-on-surface">
                      Tariq Mehmood
                    </span>
                    <span className="font-label text-xs text-on-surface-variant">
                      Campaign Convenor
                    </span>
                  </div>
                </div>

                {/* Stylized Signature Mark */}
                <svg
                  className="w-28 h-9 text-primary shrink-0"
                  viewBox="0 0 120 40"
                  fill="none"
                  aria-label="Campaign Convenor Signature"
                >
                  <path
                    d="M8 28 C18 10, 26 32, 36 18 C42 10, 48 28, 58 20 C68 12, 76 26, 92 16 C98 12, 106 20, 114 14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 33 L108 31"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="round"
                    opacity="0.4"
                  />
                </svg>
              </footer>
            </div>
          </div>
        </article>

        {/* Action Buttons */}
        <section className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => handleFeedback(setDownloadText, 'Certificate Ready!')}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-sm sm:text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary shadow-sm"
          >
            <Download className="w-5 h-5" aria-hidden="true" />
            <span>{downloadText}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleFeedback(setWhatsappText, 'Opening WhatsApp Share...')
            }
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-xl bg-primary-hover text-on-primary-hover font-label text-sm sm:text-base font-semibold hover:bg-primary active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary shadow-sm"
          >
            <Share2 className="w-5 h-5" aria-hidden="true" />
            <span>{whatsappText}</span>
          </button>
        </section>

        {/* Secondary Navigation to Dashboard */}
        <div className="pt-2">
          <Link
            to={`/dashboard/${routeId}`}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-surface-lowest border border-outline-variant text-primary hover:bg-primary-container font-label text-sm sm:text-base font-semibold transition-colors duration-150"
          >
            {/* <Forest className="w-5 h-5" aria-hidden="true" /> */}
            <span>View My Trees</span>
          </Link>
        </div>
      </main>
    </div>
  );
}