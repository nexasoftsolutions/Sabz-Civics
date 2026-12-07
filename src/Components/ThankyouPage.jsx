// import { Home, CheckCircle2, Copy, Check, Trees, Download, Share2 } from 'lucide-react';
// import { Link, useLocation } from 'react-router';
// import { useRouteId } from '../hooks/useRouteId';
// import { useQuery } from '@tanstack/react-query';
// import { supabase } from '../lib/supaBaseClient';
// import { useRef, useState } from 'react';
// import { toBlob } from 'html-to-image';

// const formatCertificateDate = (value) => {
//   if (!value) return 'Unavailable';

//   const parsedDate = new Date(value);
//   if (Number.isNaN(parsedDate.getTime())) return String(value);

//   return parsedDate.toLocaleDateString('en-GB', {
//     day: 'numeric',
//     month: 'short',
//     year: 'numeric',
//   });
// };

// export default function ThankYouPage() {

//   const location = useLocation();
//   const routeId = useRouteId();
//   const stateData = location.state || {};
//   const certificateRef = useRef(null);
//   const requestedOrderId = new URLSearchParams(location.search).get('order');
//   const [isDownloading, setIsDownloading] = useState(false);
//   const [isSharing, setIsSharing] = useState(false);
//   const [actionError, setActionError] = useState('');
//   const [copied, setCopied] = useState(false);
//   const hasRouteOrder = Boolean(stateData.orderId || stateData.dbRecord);

//   const orderQuery = useQuery({
//     queryKey: ['certificate-order', requestedOrderId],
//     enabled: Boolean(requestedOrderId && !hasRouteOrder),
//     retry: false,
//     gcTime: 0,
//     queryFn: async () => {
//       if (!requestedOrderId) {
//         throw new Error('A saved order ID is required to load this certificate.');
//       }

//       const {
//         data: { user },
//         error: userError,
//       } = await supabase.auth.getUser();

//       if (userError) throw userError;
//       if (!user) throw new Error('Sign in to view this certificate.');

//       const { data, error } = await supabase
//         .from('orders')
//         .select(
//           'id, order_code, full_name, plant_in_name, occasion, union_council, trees, created_at',
//         )
//         .eq('id', requestedOrderId)
//         .eq('user_id', user.id)
//         .maybeSingle();

//       if (error) throw error;
//       if (!data) {
//         throw new Error('This order was not found or you do not have access to it.');
//       }

//       return data;
//     },
//   });

//   const certificateOrder = stateData.dbRecord || orderQuery.data;
//   const orderLoading = orderQuery.isFetching;
//   const orderLoadError = orderQuery.error?.message || '';
//   const orderId =
//     stateData.orderId ||
//     certificateOrder?.order_code ||
//     certificateOrder?.id ||
//     'Unavailable';
//   const fullName =
//     stateData.fullName || certificateOrder?.full_name || 'Unavailable';
//   const plantInName =
//     stateData.plantInName || certificateOrder?.plant_in_name || 'Not specified';
//   const unionCouncil =
//     stateData.unionCouncil || certificateOrder?.union_council || 'Unavailable';
//   const occasion =
//     stateData.occasion || certificateOrder?.occasion || 'Not specified';
//   const date =
//     stateData.date || formatCertificateDate(certificateOrder?.created_at);
//   const selectedTrees =
//     Array.isArray(stateData.selectedTrees) && stateData.selectedTrees.length
//       ? stateData.selectedTrees
//       : Array.isArray(certificateOrder?.trees)
//         ? certificateOrder.trees
//         : [];
//   const treesSummary =
//     selectedTrees
//       .map((tree) => `${Number(tree.qty) || 0}× ${tree.name || 'Tree'}`)
//       .join(', ') || 'Unavailable';
//   const safeOrderCode =
//     orderId === 'Unavailable' ? 'certificate' : orderId.replace(/[^\w-]/g, '-');
//   const certificateReady = orderId !== 'Unavailable' && !orderLoading;

//   const handleCopyOrderId = () => {
//     if (orderId === 'Unavailable') return;
//     if (navigator.clipboard && navigator.clipboard.writeText) {
//       navigator.clipboard.writeText(orderId).catch((error) => {
//         console.error('Unable to copy order ID:', error);
//       });
//     }
//     setCopied(true);
//     window.setTimeout(() => setCopied(false), 1800);
//   };

//   const createCertificateBlob = async () => {
//     if (!certificateRef.current) {
//       throw new Error('The certificate is not ready to export.');
//     }

//     const blob = await toBlob(certificateRef.current, {
//       cacheBust: true,
//       pixelRatio: 2,
//       backgroundColor: '#ffffff',
//     });

//     if (!blob) throw new Error('The certificate image could not be generated.');
//     return blob;
//   };

//   const downloadCertificateBlob = (blob) => {
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement('a');
//     link.href = url;
//     link.download = `Sabz-Civic-Certificate-${safeOrderCode}.png`;
//     document.body.appendChild(link);
//     link.click();
//     link.remove();
//     window.setTimeout(() => URL.revokeObjectURL(url), 1000);
//   };

//   const handleDownloadCertificate = async () => {
//     setIsDownloading(true);
//     setActionError('');

//     try {
//       const blob = await createCertificateBlob();
//       downloadCertificateBlob(blob);
//     } catch (error) {
//       console.error('Unable to download certificate:', error);
//       setActionError('Could not generate the certificate. Please try again.');
//     } finally {
//       setIsDownloading(false);
//     }
//   };

//   const handleShareWhatsApp = async () => {
//     setIsSharing(true);
//     setActionError('');

//     const shareMessage = [
//       '*Certificate of Plantation — Sabz Civic*',
//       '',
//       `Planted in the name of: *${plantInName}*`,
//       `Pledged by: ${fullName} (${occasion})`,
//       `Trees: ${treesSummary}`,
//       `Union Council: ${unionCouncil}`,
//       `Order ID: ${orderId}`,
//       `Date: ${date}`,
//       '',
//       `Learn more: ${window.location.origin}`,
//     ].join('\n');
//     const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
//     let whatsappWindow = null;

//     try {
//       const fileShareSupported =
//         typeof File !== 'undefined' &&
//         typeof navigator.share === 'function' &&
//         typeof navigator.canShare === 'function' &&
//         navigator.canShare({
//           files: [new File([], 'certificate.png', { type: 'image/png' })],
//         });
//       if (!fileShareSupported) {
//         whatsappWindow = window.open('about:blank', '_blank');
//       }

//       const blob = await createCertificateBlob();
//       const file = fileShareSupported
//         ? new File([blob], `Sabz-Civic-${safeOrderCode}.png`, {
//             type: 'image/png',
//           })
//         : null;

//       if (file && navigator.canShare({ files: [file] })) {
//         try {
//           await navigator.share({
//             files: [file],
//             title: 'Sabz Civic Plantation Certificate',
//             text: shareMessage,
//           });
//         } catch (error) {
//           if (error.name === 'AbortError') return;
//           throw error;
//         }
//         return;
//       }

//       downloadCertificateBlob(blob);
//       if (whatsappWindow && !whatsappWindow.closed) {
//         whatsappWindow.location.href = whatsappUrl;
//       } else {
//         window.location.assign(whatsappUrl);
//       }
//     } catch (error) {
//       if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
//       console.error('Unable to share certificate:', error);
//       setActionError(
//         'Could not open WhatsApp sharing. Download the certificate and try again.',
//       );
//     } finally {
//       setIsSharing(false);
//     }
//   };

//   return (
//     <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
//       <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
//         <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-col gap-2.5">
//           <div className="flex items-center justify-between gap-3">
//             <Link
//               to={`/dashboard/${routeId}`}
//               aria-label="Back to dashboard"
//               className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container transition-colors duration-150"
//             >
//               <Home className="w-5 h-5" aria-hidden="true" />
//             </Link>

//             <span className="font-label text-xs sm:text-sm font-semibold text-primary tabular-nums">
//               Step 4 of 4: Complete
//             </span>

//             <span className="w-10" aria-hidden="true" />
//           </div>

//           <div
//             className="w-full h-1.5 rounded-full bg-surface-container-low overflow-hidden"
//             role="progressbar"
//             aria-valuenow={100}
//             aria-valuemin={0}
//             aria-valuemax={100}
//             aria-label="Step 4 of 4: Complete"
//           >
//             <div className="h-full w-full rounded-full bg-primary" />
//           </div>
//         </div>
//       </header>

//       <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-8 sm:gap-10">
//         <section className="rounded-2xl bg-primary-container text-on-primary-container p-6 sm:p-8 lg:p-10 flex flex-col items-center text-center gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
//           <span className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md">
//             <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
//           </span>

//           <div className="flex flex-col gap-2">
//             <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
//               Thank You! Your Tree is Pledged
//             </h1>
//             <p className="font-body text-sm sm:text-base text-on-primary-container text-pretty max-w-prose">
//               An email confirmation has been sent. Quote your Order ID anytime
//               for plantation updates.
//             </p>
//           </div>

//           <button
//             type="button"
//             onClick={handleCopyOrderId}
//             disabled={orderId === 'Unavailable'}
//             className="inline-flex items-center gap-2 hover:cursor-pointer px-4 py-2.5 rounded-full bg-surface-lowest text-primary border border-outline-variant hover:bg-surface-container-low transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary shadow-xs"
//           >
//             <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums">
//               {orderId}
//             </span>
//             {copied ? (
//               <Check className="w-4 h-4 text-primary" aria-hidden="true" />
//             ) : (
//               <Copy className="w-4 h-4" aria-hidden="true" />
//             )}
//             <span className="font-label text-xs font-semibold">
//               {copied ? 'Copied!' : 'Copy'}
//             </span>
//           </button>
//         </section>

//         <article
//           ref={certificateRef}
//           aria-label="Digital Certificate of Plantation"
//           className="bg-surface-lowest rounded-2xl p-4 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-outline-variant/60"
//         >
//           <div className="rounded-xl border-2 border-primary p-2 sm:p-3">
//             <div className="rounded-lg border border-outline-variant bg-surface p-6 sm:p-8 lg:p-10 flex flex-col gap-6 sm:gap-8 text-center">
//               <header className="flex flex-col items-center gap-3">
//                 <div className="flex items-center gap-2.5">
//                   <span className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-xs">
//                     <Trees className="w-5 h-5" aria-hidden="true" />
//                   </span>
//                   <span className="font-headline text-lg sm:text-xl font-bold text-primary">
//                     Sabz Civic
//                   </span>
//                 </div>

//                 <span className="px-4 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-xs font-bold uppercase tracking-wider">
//                   Certificate of Plantation
//                 </span>
//               </header>

//               <div className="flex flex-col gap-2 py-4 border-y border-outline-variant">
//                 <p className="font-label text-xs sm:text-sm text-on-surface-variant font-medium">
//                   Planted in the name of
//                 </p>
//                 <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
//                   {plantInName}
//                 </h2>
//                 <p className="font-body text-sm sm:text-base text-on-surface-variant">
//                   Pledged by{' '}
//                   <span className="font-semibold text-on-surface">
//                     {fullName}
//                   </span>{' '}
//                   • {occasion}
//                 </p>
//               </div>

//               <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left bg-surface-lowest/60 p-4 sm:p-5 rounded-xl border border-outline-variant/50">
//                 <div className="flex flex-col gap-1">
//                   <dt className="font-label text-xs text-on-surface-variant">
//                     Trees &amp; Quantity
//                   </dt>
//                   <dd className="font-title text-base font-bold text-on-surface tabular-nums">
//                     {treesSummary}
//                   </dd>
//                 </div>
//                 <div className="flex flex-col gap-1">
//                   <dt className="font-label text-xs text-on-surface-variant">
//                     Union Council
//                   </dt>
//                   <dd className="font-title text-base font-bold text-on-surface">
//                     {unionCouncil}
//                   </dd>
//                 </div>
//                 <div className="flex flex-col gap-1">
//                   <dt className="font-label text-xs text-on-surface-variant">
//                     Order ID
//                   </dt>
//                   <dd className="font-mono text-xs sm:text-sm font-semibold text-primary tabular-nums">
//                     {orderId}
//                   </dd>
//                 </div>
//                 <div className="flex flex-col gap-1">
//                   <dt className="font-label text-xs text-on-surface-variant">
//                     Date
//                   </dt>
//                   <dd className="font-title text-base font-bold text-on-surface tabular-nums">
//                     {date}
//                   </dd>
//                 </div>
//               </dl>

//               <footer className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
//                 <div className="flex items-center gap-3 text-left">
//                   <span
//                     aria-hidden="true"
//                     className="w-11 h-11 rounded-full border-2 border-primary/20 bg-primary-container text-primary flex items-center justify-center font-label text-sm font-bold shrink-0 shadow-xs"
//                   >
//                     TM
//                   </span>
//                   <div className="flex flex-col">
//                     <span className="font-label text-sm font-bold text-on-surface">
//                       Tariq Mehmood
//                     </span>
//                     <span className="font-label text-xs text-on-surface-variant">
//                       Campaign Convenor
//                     </span>
//                   </div>
//                 </div>

//                 <svg
//                   className="w-28 h-9 text-primary shrink-0"
//                   viewBox="0 0 120 40"
//                   fill="none"
//                   aria-label="Campaign Convenor Signature"
//                 >
//                   <path
//                     d="M8 28 C18 10, 26 32, 36 18 C42 10, 48 28, 58 20 C68 12, 76 26, 92 16 C98 12, 106 20, 114 14"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                   />
//                   <path
//                     d="M12 33 L108 31"
//                     stroke="currentColor"
//                     strokeWidth="1"
//                     strokeLinecap="round"
//                     opacity="0.4"
//                   />
//                 </svg>
//               </footer>
//             </div>
//           </div>
//         </article>

//         <section className="flex flex-col sm:flex-row gap-3 sm:gap-4">
//           <button
//             type="button"
//             onClick={handleDownloadCertificate}
//             disabled={!certificateReady || isDownloading || isSharing}
//             className="flex-1 inline-flex items-center justify-center gap-2 hover:cursor-pointer min-h-12.5 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-sm sm:text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary shadow-sm"
//           >
//             <Download className="w-5 h-5" aria-hidden="true" />
//             <span>
//               {isDownloading ? 'Generating certificate...' : 'Download Certificate (PNG)'}
//             </span>
//           </button>

//           <button
//             type="button"
//             onClick={handleShareWhatsApp}
//             disabled={!certificateReady || isDownloading || isSharing}
//             className="flex-1 inline-flex items-center justify-center gap-2 min-h-12.5 hover:cursor-pointer px-6 py-3 rounded-xl bg-primary-hover text-on-primary-hover font-label text-sm sm:text-base font-semibold hover:bg-primary active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary shadow-sm"
//           >
//             <Share2 className="w-5 h-5" aria-hidden="true" />
//             <span>{isSharing ? 'Preparing WhatsApp...' : 'Share on WhatsApp'}</span>
//           </button>
//         </section>
//         {orderLoading && (
//           <p role="status" className="text-center text-sm text-on-surface-variant">
//             Loading your saved certificate...
//           </p>
//         )}
//         {orderLoadError && (
//           <p role="alert" className="text-center text-sm text-red-700">
//             {orderLoadError}
//           </p>
//         )}
//         {actionError && (
//           <p role="alert" className="text-center text-sm text-red-700">
//             {actionError}
//           </p>
//         )}
//         <p className="text-center text-xs text-on-surface-variant">
//           On phones, choose WhatsApp from the share sheet to send the certificate
//           image. On other browsers, the image downloads and WhatsApp opens with
//           the details so you can attach the downloaded certificate.
//         </p>

//         <div className="pt-2">
//           <Link
//             to={`/dashboard/${routeId}`}
//             className="w-full inline-flex items-center hover:cursor-pointer justify-center gap-2 min-h-12 px-6 py-3 rounded-xl bg-surface-lowest border border-outline-variant text-primary hover:bg-primary-container font-label text-sm sm:text-base font-semibold transition-colors duration-150"
//           >
//             <span>View My Trees</span>
//           </Link>
//         </div>
//       </main>
//     </div>
//   );
// }
import { Home, CheckCircle2, Copy, Check, Trees, Download, Share2, Loader2 } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { useRouteId } from '../hooks/useRouteId';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supaBaseClient';
import { useEffect, useRef, useState } from 'react';
import { toBlob } from 'html-to-image';

const formatCertificateDate = (value) => {
  if (!value) return 'Unavailable';

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return String(value);

  return parsedDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

// After SafePay redirects back, the webhook marks the order "Paid" within a
// few seconds. Keep checking for this long before showing a "not confirmed" notice.
const PAYMENT_CONFIRM_WINDOW_MS = 60_000;
const COMPLETED_STATUSES = ['Paid', 'Confirmed'];

export default function ThankYouPage() {

  const location = useLocation();
  const routeId = useRouteId();
  const stateData = location.state || {};
  const certificateRef = useRef(null);
  const requestedOrderId = new URLSearchParams(location.search).get('order');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [actionError, setActionError] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmWindowOpen, setConfirmWindowOpen] = useState(true);
  const hasRouteOrder = Boolean(stateData.orderId || stateData.dbRecord);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setConfirmWindowOpen(false),
      PAYMENT_CONFIRM_WINDOW_MS,
    );
    return () => window.clearTimeout(timer);
  }, []);

  const orderQuery = useQuery({
    queryKey: ['certificate-order', requestedOrderId],
    enabled: Boolean(requestedOrderId && !hasRouteOrder),
    retry: false,
    gcTime: 0,
    // Keep checking while the payment is still being confirmed.
    refetchInterval: (query) =>
      query.state.data?.status === 'Pending Payment' && confirmWindowOpen
        ? 3000
        : false,
    queryFn: async () => {
      if (!requestedOrderId) {
        throw new Error('A saved order ID is required to load this certificate.');
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Sign in to view this certificate.');

      const { data, error } = await supabase
        .from('orders')
        .select(
          'id, order_code, status, full_name, plant_in_name, occasion, union_council, trees, created_at',
        )
        .eq('id', requestedOrderId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        throw new Error('This order was not found or you do not have access to it.');
      }

      return data;
    },
  });

  const certificateOrder = stateData.dbRecord || orderQuery.data;
  // isLoading (first load only) so the page does not flash on every refresh.
  const orderLoading = orderQuery.isLoading;
  const orderLoadError = orderQuery.error?.message || '';
  const orderStatus = certificateOrder?.status || '';
  const isPendingPayment = orderStatus === 'Pending Payment';
  // Orders without a status field (free orders passed in route state) count as done.
  const isOrderCompleted =
    !orderStatus || COMPLETED_STATUSES.includes(orderStatus);
  const orderId =
    stateData.orderId ||
    certificateOrder?.order_code ||
    certificateOrder?.id ||
    'Unavailable';
  const fullName =
    stateData.fullName || certificateOrder?.full_name || 'Unavailable';
  const plantInName =
    stateData.plantInName || certificateOrder?.plant_in_name || 'Not specified';
  const unionCouncil =
    stateData.unionCouncil || certificateOrder?.union_council || 'Unavailable';
  const occasion =
    stateData.occasion || certificateOrder?.occasion || 'Not specified';
  const date =
    stateData.date || formatCertificateDate(certificateOrder?.created_at);
  const selectedTrees =
    Array.isArray(stateData.selectedTrees) && stateData.selectedTrees.length
      ? stateData.selectedTrees
      : Array.isArray(certificateOrder?.trees)
        ? certificateOrder.trees
        : [];
  const treesSummary =
    selectedTrees
      .map((tree) => `${Number(tree.qty) || 0}× ${tree.name || 'Tree'}`)
      .join(', ') || 'Unavailable';
  const safeOrderCode =
    orderId === 'Unavailable'
      ? 'certificate'
      : String(orderId).replace(/[^\w-]/g, '-');
  const certificateReady =
    orderId !== 'Unavailable' && !orderLoading && isOrderCompleted;

  // What to show instead of the certificate when it is not available yet.
  let statusPanel = null;
  if (!requestedOrderId && !hasRouteOrder) {
    statusPanel = {
      title: 'No order selected',
      text: 'Open an order from your dashboard to view its certificate.',
      busy: false,
    };
  } else if (orderLoading) {
    statusPanel = {
      title: 'Loading your order...',
      text: 'Please wait a moment.',
      busy: true,
    };
  } else if (orderLoadError) {
    statusPanel = {
      title: 'Could not open this order',
      text: orderLoadError,
      busy: false,
    };
  } else if (isPendingPayment && confirmWindowOpen) {
    statusPanel = {
      title: 'Confirming your payment...',
      text: 'SafePay is confirming your payment. This page updates automatically, so please do not close it.',
      busy: true,
    };
  } else if (isPendingPayment) {
    statusPanel = {
      title: 'Payment not confirmed yet',
      text: 'We have not received confirmation from SafePay. If money was deducted, your order will appear on your dashboard shortly.',
      busy: false,
    };
  } else if (!isOrderCompleted) {
    statusPanel = {
      title: 'This order is not completed',
      text: 'A certificate is only available for completed orders.',
      busy: false,
    };
  }

  const handleCopyOrderId = () => {
    if (orderId === 'Unavailable') return;
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;

    navigator.clipboard
      .writeText(String(orderId))
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch((error) => {
        console.error('Unable to copy order ID:', error);
      });
  };

  const createCertificateBlob = async () => {
    if (!certificateRef.current) {
      throw new Error('The certificate is not ready to export.');
    }

    const blob = await toBlob(certificateRef.current, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
    });

    if (!blob) throw new Error('The certificate image could not be generated.');
    return blob;
  };

  const downloadCertificateBlob = (blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Sabz-Civic-Certificate-${safeOrderCode}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadCertificate = async () => {
    setIsDownloading(true);
    setActionError('');

    try {
      const blob = await createCertificateBlob();
      downloadCertificateBlob(blob);
    } catch (error) {
      console.error('Unable to download certificate:', error);
      setActionError('Could not generate the certificate. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShareWhatsApp = async () => {
    setIsSharing(true);
    setActionError('');

    const shareMessage = [
      '*Certificate of Plantation — Sabz Civic*',
      '',
      `Planted in the name of: *${plantInName}*`,
      `Pledged by: ${fullName} (${occasion})`,
      `Trees: ${treesSummary}`,
      `Union Council: ${unionCouncil}`,
      `Order ID: ${orderId}`,
      `Date: ${date}`,
      '',
      `Learn more: ${window.location.origin}`,
    ].join('\n');
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
    let whatsappWindow = null;

    try {
      const fileShareSupported =
        typeof File !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({
          files: [new File([], 'certificate.png', { type: 'image/png' })],
        });
      if (!fileShareSupported) {
        whatsappWindow = window.open('about:blank', '_blank');
      }

      const blob = await createCertificateBlob();
      const file = fileShareSupported
        ? new File([blob], `Sabz-Civic-${safeOrderCode}.png`, {
            type: 'image/png',
          })
        : null;

      if (file && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'Sabz Civic Plantation Certificate',
            text: shareMessage,
          });
        } catch (error) {
          if (error.name === 'AbortError') return;
          throw error;
        }
        return;
      }

      downloadCertificateBlob(blob);
      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.location.assign(whatsappUrl);
      }
    } catch (error) {
      if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
      console.error('Unable to share certificate:', error);
      setActionError(
        'Could not open WhatsApp sharing. Download the certificate and try again.',
      );
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/dashboard/${routeId}`}
              aria-label="Back to dashboard"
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

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-8 sm:gap-10">
        {statusPanel ? (
          <section
            role={statusPanel.busy ? 'status' : 'alert'}
            className="rounded-2xl bg-surface-lowest border border-outline-variant p-6 sm:p-8 flex flex-col items-center text-center gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
          >
            {statusPanel.busy && (
              <Loader2
                className="w-8 h-8 text-primary animate-spin"
                aria-hidden="true"
              />
            )}
            <h1 className="font-headline text-xl sm:text-2xl font-bold text-primary text-balance">
              {statusPanel.title}
            </h1>
            <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-prose">
              {statusPanel.text}
            </p>
            {!statusPanel.busy && (
              <Link
                to={`/dashboard/${routeId}`}
                className="inline-flex items-center justify-center min-h-11 px-6 rounded-xl bg-primary text-on-primary font-label text-sm font-semibold hover:bg-primary-hover transition-colors duration-150"
              >
                Go to my dashboard
              </Link>
            )}
          </section>
        ) : (
          <>
            <section className="rounded-2xl bg-primary-container text-on-primary-container p-6 sm:p-8 lg:p-10 flex flex-col items-center text-center gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
              <span className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </span>

              <div className="flex flex-col gap-2">
                <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
                  Thank You! Your Tree is Pledged
                </h1>
                <p className="font-body text-sm sm:text-base text-on-primary-container text-pretty max-w-prose">
                  Keep your Order ID safe and quote it anytime for plantation
                  updates.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyOrderId}
                disabled={orderId === 'Unavailable'}
                className="inline-flex items-center gap-2 hover:cursor-pointer px-4 py-2.5 rounded-full bg-surface-lowest text-primary border border-outline-variant hover:bg-surface-container-low transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary shadow-xs"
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

            <article
              ref={certificateRef}
              aria-label="Digital Certificate of Plantation"
              className="bg-surface-lowest rounded-2xl p-4 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-outline-variant/60"
            >
              <div className="rounded-xl border-2 border-primary p-2 sm:p-3">
                <div className="rounded-lg border border-outline-variant bg-surface p-6 sm:p-8 lg:p-10 flex flex-col gap-6 sm:gap-8 text-center">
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

                  <div className="flex flex-col gap-2 py-4 border-y border-outline-variant">
                    <p className="font-label text-xs sm:text-sm text-on-surface-variant font-medium">
                      Planted in the name of
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
                      {plantInName}
                    </h2>
                    <p className="font-body text-sm sm:text-base text-on-surface-variant">
                      Pledged by{' '}
                      <span className="font-semibold text-on-surface">
                        {fullName}
                      </span>{' '}
                      • {occasion}
                    </p>
                  </div>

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

                  <footer className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-left">
                      <span
                        aria-hidden="true"
                        className="w-11 h-11 rounded-full border-2 border-primary/20 bg-primary-container text-primary flex items-center justify-center font-label text-sm font-bold shrink-0 shadow-xs"
                      >
                        TM
                      </span>
                      <div className="flex flex-col">
                        <span className="font-label text-sm font-bold text-on-surface">
                          Tariq Mehmood
                        </span>
                        <span className="font-label text-xs text-on-surface-variant">
                          Campaign Convenor
                        </span>
                      </div>
                    </div>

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

            <section className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button
                type="button"
                onClick={handleDownloadCertificate}
                disabled={!certificateReady || isDownloading || isSharing}
                className="flex-1 inline-flex items-center justify-center gap-2 hover:cursor-pointer min-h-12.5 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-sm sm:text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download className="w-5 h-5" aria-hidden="true" />
                <span>
                  {isDownloading ? 'Generating certificate...' : 'Download Certificate (PNG)'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShareWhatsApp}
                disabled={!certificateReady || isDownloading || isSharing}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-12.5 hover:cursor-pointer px-6 py-3 rounded-xl bg-primary-hover text-on-primary-hover font-label text-sm sm:text-base font-semibold hover:bg-primary active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Share2 className="w-5 h-5" aria-hidden="true" />
                <span>{isSharing ? 'Preparing WhatsApp...' : 'Share on WhatsApp'}</span>
              </button>
            </section>
            {actionError && (
              <p role="alert" className="text-center text-sm text-red-700">
                {actionError}
              </p>
            )}
            <p className="text-center text-xs text-on-surface-variant">
              On phones, choose WhatsApp from the share sheet to send the certificate
              image. On other browsers, the image downloads and WhatsApp opens with
              the details so you can attach the downloaded certificate.
            </p>

            <div className="pt-2">
              <Link
                to={`/dashboard/${routeId}`}
                className="w-full inline-flex items-center hover:cursor-pointer justify-center gap-2 min-h-12 px-6 py-3 rounded-xl bg-surface-lowest border border-outline-variant text-primary hover:bg-primary-container font-label text-sm sm:text-base font-semibold transition-colors duration-150"
              >
                <span>View My Trees</span>
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}