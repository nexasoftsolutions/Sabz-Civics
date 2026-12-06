// import { ArrowLeft, Lock, CreditCard, Smartphone, ShieldCheck, Trees } from "lucide-react";
// import { useAuthSession } from "../hooks/useAuthSession";
// import { useMutation } from "@tanstack/react-query";
// import { Link, useLocation } from "react-router";
// import { createOrder } from "../lib/createOrder";
// import { supabase } from "../lib/supaBaseClient";
// import { useRouteId } from "../hooks/useRouteId";
// import { useEffect, useState } from "react";
// import { useSelector } from "react-redux";
// import { useForm } from "react-hook-form";
// import Footer from "./Footer";

// export default function PaymentPage() {

//   const routeId = useRouteId();
//   const location = useLocation();
//   const cartItems = useSelector((state) => state.cart.items);
//   const { user, loading: isAuthLoading } = useAuthSession();

//   const stateData = location.state || {};
//   const selectedArea = stateData.unionCouncil || "";
//   const sourceTrees =
//     Array.isArray(stateData.selectedTrees) && stateData.selectedTrees.length > 0
//       ? stateData.selectedTrees
//       : cartItems;
//   const selectedTrees = sourceTrees.map((tree) => ({
//     ...tree,
//     qty: Number(tree.qty) || 0,
//     price: Number(tree.price) || 0,
//   }));
//   const stateTotalPrice = Number(stateData.totalPrice);
//   const totalPrice =
//     stateData.totalPrice !== undefined &&
//     stateData.totalPrice !== null &&
//     Number.isFinite(stateTotalPrice)
//       ? stateTotalPrice
//       : selectedTrees.reduce((total, tree) => total + tree.qty * tree.price, 0);
//   const hasOrderData =
//     Boolean(selectedArea) &&
//     selectedTrees.some((tree) => tree.qty > 0) &&
//     Number.isFinite(totalPrice) &&
//     totalPrice > 0;

//   const [method, setMethod] = useState("easypaisa");
//   const {
//     register,
//     handleSubmit,
//     setValue,
//     trigger,
//     formState: { errors, isValid },
//   } = useForm({
//     mode: "onChange",
//     defaultValues: { walletPhone: stateData.phone || "" },
//   });

//   useEffect(() => {
//     void trigger("walletPhone");
//   }, [method, trigger]);

//   const checkoutMutation = useMutation({
//     mutationFn: async ({ walletPhone: submittedPhone }) => {
//       if (!hasOrderData) {
//         throw new Error(
//           "Your tree or area selection is missing. Return to the cart and choose an area.",
//         );
//       }
//       if (!user) throw new Error("Sign in before starting checkout.");

//       const {
//         data: { session },
//         error: sessionError,
//       } = await supabase.auth.getSession();
//       if (sessionError) throw sessionError;
//       if (!session?.access_token) {
//         throw new Error(
//           "Your sign-in session has expired. Sign in again to continue.",
//         );
//       }

//       const paymentOrderCode = `TREE-${new Date().getFullYear()}-${crypto.randomUUID()}`;
//       const orderPayload = {
//         ...stateData,
//         orderId: paymentOrderCode,
//         fullName: stateData.fullName || user.user_metadata?.full_name || "",
//         phone: method === "card" ? stateData.phone || "" : submittedPhone,
//         unionCouncil: selectedArea,
//         selectedTrees,
//         totalPrice,
//         paymentMethod: method,
//         status: "Pending Payment",
//       };
//       const { data: order, error: orderError } =
//         await createOrder(orderPayload);
//       if (orderError) throw orderError;
//       if (!order?.id) throw new Error("The pending order could not be saved.");

//       const response = await fetch("/api/create-payment", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${session.access_token}`,
//         },
//         body: JSON.stringify({
//           orderId: order.id,
//           amount: totalPrice,
//           method,
//           phone: method === "card" ? undefined : submittedPhone,
//           email: user.email,
//           routeId,
//         }),
//       });
//       let result;
//       try {
//         result = await response.json();
//       } catch {
//         throw new Error("The payment service returned an invalid response.");
//       }
//       if (!response.ok) {
//         throw new Error(result.error || "Could not start SafePay checkout.");
//       }
//       if (typeof result.checkoutUrl !== "string") {
//         throw new Error("SafePay did not return a checkout URL.");
//       }

//       const checkoutUrl = new URL(result.checkoutUrl);
//       if (
//         checkoutUrl.protocol !== "https:" ||
//         checkoutUrl.hostname !== "sandbox.api.getsafepay.com"
//       ) {
//         throw new Error("SafePay returned an invalid checkout URL.");
//       }

//       return checkoutUrl.href;
//     },
//     onSuccess: (checkoutUrl) => {
//       window.location.assign(checkoutUrl);
//     },
//   });

//   return (
//     <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
//       <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-col gap-2.5">
//           <div className="flex items-center justify-between gap-3">
//             <Link
//               to={`/select-details/${routeId}`}
//               aria-label="Back to your details"
//               className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface-container hover:bg-primary-container transition-colors duration-150"
//             >
//               <ArrowLeft className="w-5 h-5" aria-hidden="true" />
//             </Link>

//             <div className="flex items-center gap-2">
//               <span className="hidden sm:inline-flex items-center gap-1.5 text-primary font-headline text-sm font-bold">
//                 <Trees className="w-4 h-4" aria-hidden="true" />
//                 <span>Sabz Civic</span>
//               </span>
//               <span className="hidden sm:inline text-outline-variant">•</span>
//               <span className="font-label text-xs sm:text-sm font-semibold text-primary tabular-nums">
//                 Step 4 of 4: Payment
//               </span>
//             </div>

//             <span className="w-10" aria-hidden="true" />
//           </div>

//           <div
//             className="w-full h-1.5 rounded-full bg-surface-container-low overflow-hidden"
//             role="progressbar"
//             aria-valuenow={90}
//             aria-valuemin={0}
//             aria-valuemax={100}
//             aria-label="Step 4 of 4: Payment"
//           >
//             <div className="h-full w-[90%] rounded-full bg-primary transition-all duration-300" />
//           </div>
//         </div>
//       </header>

//       <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 lg:pt-12 pb-32 sm:pb-16 flex flex-col gap-6 sm:gap-8">
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
//           <aside className="lg:col-span-5 bg-primary-container text-on-primary-container rounded-2xl p-6 sm:p-7 flex flex-col gap-5 border border-primary/20 lg:sticky lg:top-28">
//             <div className="flex items-center justify-between gap-2">
//               <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-lowest text-primary font-label text-xs font-semibold shadow-xs">
//                 <Trees className="w-4 h-4" aria-hidden="true" />
//                 <span>Order Summary</span>
//               </span>
//               <span className="font-label text-xs font-semibold text-primary tabular-nums">
//                 {selectedArea || "No area selected"}
//               </span>
//             </div>

//             <div className="flex flex-col gap-2.5 pt-1">
//               {selectedTrees.map((item, idx) => (
//                 <div
//                   key={idx}
//                   className="flex items-center justify-between gap-2 bg-surface-lowest/70 px-3.5 py-2.5 rounded-xl text-sm"
//                 >
//                   <span className="font-body font-medium text-on-surface">
//                     {item.qty}× {item.name} {item.price === 0 ? "(Free)" : ""}
//                   </span>
//                   <span className="font-label font-semibold text-primary tabular-nums">
//                     {item.price === 0 ? "FREE" : `PKR ${item.price * item.qty}`}
//                   </span>
//                 </div>
//               ))}
//             </div>

//             <div className="pt-4 border-t border-primary/20 flex items-center justify-between">
//               <span className="font-title text-base font-bold text-on-surface">
//                 Total Due
//               </span>
//               <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
//                 PKR {totalPrice.toLocaleString("en-US")}
//               </span>
//             </div>

//             <div className="flex items-center gap-2 pt-1 font-body text-xs text-on-primary-container">
//               <ShieldCheck
//                 className="w-4 h-4 text-primary shrink-0"
//                 aria-hidden="true"
//               />
//               <span>Payment confirmed by gateway before order processing.</span>
//             </div>
//           </aside>

//           <div className="lg:col-span-7 bg-surface-lowest rounded-2xl p-6 sm:p-8 lg:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/60 flex flex-col gap-6">
//             <div className="flex flex-col gap-1.5">
//               <h1 className="font-headline text-xl sm:text-2xl font-bold text-on-surface">
//                 Payment method
//               </h1>
//               <p className="font-body text-sm text-on-surface-variant">
//                 Complete checkout securely on SafePay to finish your donation.
//               </p>
//             </div>

//             <div
//               role="tablist"
//               aria-label="Payment methods"
//               className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-surface-container-low border border-outline-variant"
//             >
//               <button
//                 type="button"
//                 role="tab"
//                 aria-selected={method === "card"}
//                 onClick={() => {
//                   setMethod("card");
//                   checkoutMutation.reset();
//                 }}
//                 className={`min-h-10.5 cursor-pointer px-3 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors duration-150 inline-flex items-center justify-center gap-1.5 ${
//                   method === "card"
//                     ? "bg-primary text-on-primary shadow-xs"
//                     : "text-on-surface-variant hover:text-primary"
//                 }`}
//               >
//                 <CreditCard className="w-4 h-4" aria-hidden="true" />
//                 <span>Card</span>
//               </button>

//               <button
//                 type="button"
//                 role="tab"
//                 aria-selected={method === "jazzcash"}
//                 onClick={() => {
//                   setMethod("jazzcash");
//                   checkoutMutation.reset();
//                 }}
//                 className={`min-h-10.5 cursor-pointer px-3 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors duration-150 inline-flex items-center justify-center gap-1.5 ${
//                   method === "jazzcash"
//                     ? "bg-primary text-on-primary shadow-xs"
//                     : "text-on-surface-variant hover:text-primary"
//                 }`}
//               >
//                 <Smartphone className="w-4 h-4" aria-hidden="true" />
//                 <span>JazzCash</span>
//               </button>

//               <button
//                 type="button"
//                 role="tab"
//                 aria-selected={method === "easypaisa"}
//                 onClick={() => {
//                   setMethod("easypaisa");
//                   checkoutMutation.reset();
//                 }}
//                 className={`min-h-10.5 cursor-pointer px-3 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors duration-150 inline-flex items-center justify-center gap-1.5 ${
//                   method === "easypaisa"
//                     ? "bg-primary text-on-primary shadow-xs"
//                     : "text-on-surface-variant hover:text-primary"
//                 }`}
//               >
//                 <Smartphone className="w-4 h-4" aria-hidden="true" />
//                 <span>Easypaisa</span>
//               </button>
//             </div>

//             <form
//               id="payment-form"
//               onSubmit={handleSubmit((values) =>
//                 checkoutMutation.mutate(values),
//               )}
//               className="flex flex-col gap-6"
//             >
//               {!hasOrderData && (
//                 <p role="alert" className="text-sm text-red-700">
//                   Your order selection is missing. Return to the cart, choose
//                   trees and an area, then continue.
//                 </p>
//               )}
//               {checkoutMutation.error && (
//                 <p role="alert" className="text-sm text-red-700">
//                   {checkoutMutation.error.message}
//                 </p>
//               )}

//               {method === "card" ? (
//                 <div className="rounded-xl bg-surface-container-low p-4">
//                   <p className="font-label text-sm font-semibold text-on-surface">
//                     Card details are entered securely on SafePay.
//                   </p>
//                   <p className="mt-1 font-body text-sm text-on-surface-variant">
//                     Your card number and security code are never collected or
//                     stored by this site.
//                   </p>
//                 </div>
//               ) : (
//                 <div className="flex flex-col gap-1.5">
//                   <label
//                     htmlFor="wallet-phone"
//                     className="font-label text-xs sm:text-sm font-semibold text-on-surface"
//                   >
//                     {method === "jazzcash" ? "JazzCash" : "Easypaisa"} Account
//                     Number
//                   </label>
//                   <input
//                     id="wallet-phone"
//                     type="tel"
//                     inputMode="numeric"
//                     autoComplete="tel"
//                     maxLength={11}
//                     aria-invalid={Boolean(errors.walletPhone)}
//                     aria-describedby={
//                       errors.walletPhone ? "wallet-phone-error" : undefined
//                     }
//                     {...register("walletPhone", {
//                       validate: (value) =>
//                         method === "card" ||
//                         /^03\d{9}$/.test(value) ||
//                         "Enter a valid 11-digit mobile number, such as 03001234567.",
//                     })}
//                     onChange={(event) => {
//                       checkoutMutation.reset();
//                       setValue(
//                         "walletPhone",
//                         event.target.value.replace(/\D/g, "").slice(0, 11),
//                         {
//                           shouldDirty: true,
//                           shouldTouch: true,
//                           shouldValidate: true,
//                         },
//                       );
//                     }}
//                     placeholder="03001234567"
//                     className="w-full min-h-12 px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-mono text-sm tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
//                   />
//                   {errors.walletPhone && (
//                     <p
//                       id="wallet-phone-error"
//                       role="alert"
//                       className="text-xs text-red-700"
//                     >
//                       {errors.walletPhone.message}
//                     </p>
//                   )}
//                   <p className="font-label text-xs text-on-surface-variant">
//                     Enter the mobile number registered to your wallet.
//                   </p>
//                 </div>
//               )}

//               {!isAuthLoading && !user && (
//                 <p role="alert" className="text-sm text-red-700">
//                   Sign in to continue to payment.
//                 </p>
//               )}

//               <div className="pt-3 border-t border-outline-variant flex items-center justify-center gap-2 text-on-surface-variant">
//                 <Lock
//                   className="w-4 h-4 text-primary shrink-0"
//                   aria-hidden="true"
//                 />
//                 <span className="font-label text-xs">
//                   Secure payment handled by SafePay.
//                 </span>
//               </div>

//               <div className="hidden sm:block pt-1">
//                 <button
//                   type="submit"
//                   disabled={
//                     !hasOrderData ||
//                     !user ||
//                     isAuthLoading ||
//                     checkoutMutation.isPending ||
//                     !isValid
//                   }
//                   className="w-full inline-flex cursor-pointer items-center justify-center gap-2 min-h-13 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                   <Lock className="w-4 h-4" aria-hidden="true" />
//                   <span className="tabular-nums">
//                     {checkoutMutation.isPending
//                       ? "Starting checkout..."
//                       : `Continue to SafePay - PKR ${totalPrice.toLocaleString("en-US")}`}
//                   </span>
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       </main>

//       <footer className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant">
//         <div className="px-4 py-3">
//           <button
//             type="submit"
//             form="payment-form"
//             disabled={
//               !hasOrderData ||
//               !user ||
//               isAuthLoading ||
//               checkoutMutation.isPending ||
//               !isValid
//             }
//             className="w-full inline-flex cursor-pointer items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
//           >
//             <Lock className="w-4 h-4" aria-hidden="true" />
//             <span className="tabular-nums">
//               {checkoutMutation.isPending
//                 ? "Starting checkout..."
//                 : `Continue to SafePay - PKR ${totalPrice.toLocaleString("en-US")}`}
//             </span>
//           </button>
//         </div>
//       </footer>
//       <Footer />
//     </div>
//   );
// }
import { ArrowLeft, Lock, CreditCard, Smartphone, ShieldCheck, Trees } from "lucide-react";
import { useAuthSession } from "../hooks/useAuthSession";
import { useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "react-router";
import { createOrder } from "../lib/createOrder";
import { supabase } from "../lib/supaBaseClient";
import { useRouteId } from "../hooks/useRouteId";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import Footer from "./Footer";

// Set VITE_SAFEPAY_CHECKOUT_HOST in production (for example the live SafePay
// checkout host from SafePay's docs). Without it, only the sandbox host is allowed.
const CHECKOUT_HOST =
  import.meta.env.VITE_SAFEPAY_CHECKOUT_HOST || "sandbox.api.getsafepay.com";

export default function PaymentPage() {
  const routeId = useRouteId();
  const location = useLocation();
  const cartItems = useSelector((state) => state.cart.items);
  const { user, loading: isAuthLoading } = useAuthSession();

  // Remembers the pending order so retries do not create duplicate orders.
  const pendingOrderRef = useRef(null);

  const stateData = location.state || {};
  const selectedArea = stateData.unionCouncil || "";
  const sourceTrees =
    Array.isArray(stateData.selectedTrees) && stateData.selectedTrees.length > 0
      ? stateData.selectedTrees
      : cartItems;
  const selectedTrees = sourceTrees.map((tree) => ({
    ...tree,
    qty: Number(tree.qty) || 0,
    price: Number(tree.price) || 0,
  }));
  const stateTotalPrice = Number(stateData.totalPrice);
  // Display value only. The server must recompute the real total from your
  // database prices and must never trust this number.
  const totalPrice =
    stateData.totalPrice !== undefined &&
    stateData.totalPrice !== null &&
    Number.isFinite(stateTotalPrice)
      ? stateTotalPrice
      : selectedTrees.reduce((total, tree) => total + tree.qty * tree.price, 0);
  const hasOrderData =
    Boolean(selectedArea) &&
    selectedTrees.some((tree) => tree.qty > 0) &&
    Number.isFinite(totalPrice) &&
    totalPrice > 0;

  const [method, setMethod] = useState("easypaisa");
  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors, isValid },
  } = useForm({
    mode: "onChange",
    defaultValues: { walletPhone: stateData.phone || "" },
  });

  useEffect(() => {
    void trigger("walletPhone");
  }, [method, trigger]);

  const checkoutMutation = useMutation({
    mutationFn: async ({ walletPhone: submittedPhone }) => {
      if (!hasOrderData) {
        throw new Error(
          "Your tree or area selection is missing. Return to the cart and choose an area.",
        );
      }
      if (!user) throw new Error("Sign in before starting checkout.");

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session?.access_token) {
        throw new Error(
          "Your sign-in session has expired. Sign in again to continue.",
        );
      }

      const orderPhone = method === "card" ? stateData.phone || "" : submittedPhone;

      // Same selection + method + phone => reuse the existing pending order.
      const signature = JSON.stringify({
        user: user.id,
        area: selectedArea,
        trees: selectedTrees.map((t) => [t.id ?? t.name, t.qty, t.price]),
        totalPrice,
        method,
        phone: orderPhone,
      });

      let orderId;
      if (pendingOrderRef.current?.signature === signature) {
        orderId = pendingOrderRef.current.orderId;
      } else {
        const paymentOrderCode = `TREE-${new Date().getFullYear()}-${crypto.randomUUID()}`;
        const orderPayload = {
          ...stateData,
          orderId: paymentOrderCode,
          fullName: stateData.fullName || user.user_metadata?.full_name || "",
          phone: orderPhone,
          unionCouncil: selectedArea,
          selectedTrees,
          totalPrice,
          paymentMethod: method,
          status: "Pending Payment",
        };
        const { data: order, error: orderError } =
          await createOrder(orderPayload);
        if (orderError) throw orderError;
        if (!order?.id) throw new Error("The pending order could not be saved.");

        orderId = order.id;
        pendingOrderRef.current = { signature, orderId };
      }

      const response = await fetch("/api/create-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          orderId,
          amount: totalPrice,
          method,
          routeId,
        }),
      });

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The payment service returned an invalid response.");
      }
      if (!response.ok) {
        // If the order amount changed or the order is no longer payable,
        // drop the cached order so the next attempt starts fresh.
        if (response.status === 404 || response.status === 409) {
          pendingOrderRef.current = null;
        }
        throw new Error(result.error || "Could not start SafePay checkout.");
      }
      if (typeof result.checkoutUrl !== "string") {
        throw new Error("SafePay did not return a checkout URL.");
      }

      let checkoutUrl;
      try {
        checkoutUrl = new URL(result.checkoutUrl);
      } catch {
        throw new Error("SafePay returned an invalid checkout URL.");
      }
      if (
        checkoutUrl.protocol !== "https:" ||
        checkoutUrl.hostname !== CHECKOUT_HOST
      ) {
        throw new Error("SafePay returned an invalid checkout URL.");
      }

      return checkoutUrl.href;
    },
    onSuccess: (checkoutUrl) => {
      window.location.assign(checkoutUrl);
    },
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/select-details/${routeId}`}
              aria-label="Back to your details"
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
                Step 4 of 4: Payment
              </span>
            </div>

            <span className="w-10" aria-hidden="true" />
          </div>

          <div
            className="w-full h-1.5 rounded-full bg-surface-container-low overflow-hidden"
            role="progressbar"
            aria-valuenow={90}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Step 4 of 4: Payment"
          >
            <div className="h-full w-[90%] rounded-full bg-primary transition-all duration-300" />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 lg:pt-12 pb-32 sm:pb-16 flex flex-col gap-6 sm:gap-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <aside className="lg:col-span-5 bg-primary-container text-on-primary-container rounded-2xl p-6 sm:p-7 flex flex-col gap-5 border border-primary/20 lg:sticky lg:top-28">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-lowest text-primary font-label text-xs font-semibold shadow-xs">
                <Trees className="w-4 h-4" aria-hidden="true" />
                <span>Order Summary</span>
              </span>
              <span className="font-label text-xs font-semibold text-primary tabular-nums">
                {selectedArea || "No area selected"}
              </span>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              {selectedTrees.map((item, idx) => (
                <div
                  key={item.id ?? item.name ?? idx}
                  className="flex items-center justify-between gap-2 bg-surface-lowest/70 px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <span className="font-body font-medium text-on-surface">
                    {item.qty}× {item.name} {item.price === 0 ? "(Free)" : ""}
                  </span>
                  <span className="font-label font-semibold text-primary tabular-nums">
                    {item.price === 0
                      ? "FREE"
                      : `PKR ${(item.price * item.qty).toLocaleString("en-US")}`}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-primary/20 flex items-center justify-between">
              <span className="font-title text-base font-bold text-on-surface">
                Total Due
              </span>
              <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
                PKR {totalPrice.toLocaleString("en-US")}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1 font-body text-xs text-on-primary-container">
              <ShieldCheck
                className="w-4 h-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>Your order is processed after the gateway confirms payment.</span>
            </div>
          </aside>

          <div className="lg:col-span-7 bg-surface-lowest rounded-2xl p-6 sm:p-8 lg:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/60 flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-xl sm:text-2xl font-bold text-on-surface">
                Payment method
              </h1>
              <p className="font-body text-sm text-on-surface-variant">
                Complete checkout securely on SafePay to finish your donation.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Payment methods"
              className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-surface-container-low border border-outline-variant"
            >
              {[
                { id: "card", label: "Card", Icon: CreditCard },
                { id: "jazzcash", label: "JazzCash", Icon: Smartphone },
                { id: "easypaisa", label: "Easypaisa", Icon: Smartphone },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={method === id}
                  onClick={() => {
                    setMethod(id);
                    checkoutMutation.reset();
                  }}
                  className={`min-h-10.5 cursor-pointer px-3 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors duration-150 inline-flex items-center justify-center gap-1.5 ${
                    method === id
                      ? "bg-primary text-on-primary shadow-xs"
                      : "text-on-surface-variant hover:text-primary"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <form
              id="payment-form"
              onSubmit={handleSubmit((values) =>
                checkoutMutation.mutate(values),
              )}
              className="flex flex-col gap-6"
            >
              {!hasOrderData && (
                <p role="alert" className="text-sm text-red-700">
                  Your order selection is missing. Return to the cart, choose
                  trees and an area, then continue.
                </p>
              )}
              {checkoutMutation.error && (
                <p role="alert" className="text-sm text-red-700">
                  {checkoutMutation.error.message}
                </p>
              )}

              {method === "card" ? (
                <div className="rounded-xl bg-surface-container-low p-4">
                  <p className="font-label text-sm font-semibold text-on-surface">
                    Card details are entered securely on SafePay.
                  </p>
                  <p className="mt-1 font-body text-sm text-on-surface-variant">
                    Your card number and security code are never collected or
                    stored by this site.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="wallet-phone"
                    className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                  >
                    {method === "jazzcash" ? "JazzCash" : "Easypaisa"} Account
                    Number
                  </label>
                  <input
                    id="wallet-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={11}
                    aria-invalid={Boolean(errors.walletPhone)}
                    aria-describedby={
                      errors.walletPhone ? "wallet-phone-error" : undefined
                    }
                    {...register("walletPhone", {
                      validate: (value) =>
                        method === "card" ||
                        /^03\d{9}$/.test(value) ||
                        "Enter a valid 11-digit mobile number, such as 03001234567.",
                    })}
                    onChange={(event) => {
                      checkoutMutation.reset();
                      setValue(
                        "walletPhone",
                        event.target.value.replace(/\D/g, "").slice(0, 11),
                        {
                          shouldDirty: true,
                          shouldTouch: true,
                          shouldValidate: true,
                        },
                      );
                    }}
                    placeholder="03001234567"
                    className="w-full min-h-12 px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-mono text-sm tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                  {errors.walletPhone && (
                    <p
                      id="wallet-phone-error"
                      role="alert"
                      className="text-xs text-red-700"
                    >
                      {errors.walletPhone.message}
                    </p>
                  )}
                  <p className="font-label text-xs text-on-surface-variant">
                    Enter the mobile number registered to your wallet.
                  </p>
                </div>
              )}

              {!isAuthLoading && !user && (
                <p role="alert" className="text-sm text-red-700">
                  Sign in to continue to payment.
                </p>
              )}

              <div className="pt-3 border-t border-outline-variant flex items-center justify-center gap-2 text-on-surface-variant">
                <Lock
                  className="w-4 h-4 text-primary shrink-0"
                  aria-hidden="true"
                />
                <span className="font-label text-xs">
                  Secure payment handled by SafePay.
                </span>
              </div>

              <div className="hidden sm:block pt-1">
                <button
                  type="submit"
                  disabled={
                    !hasOrderData ||
                    !user ||
                    isAuthLoading ||
                    checkoutMutation.isPending ||
                    !isValid
                  }
                  className="w-full inline-flex cursor-pointer items-center justify-center gap-2 min-h-13 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span className="tabular-nums">
                    {checkoutMutation.isPending
                      ? "Starting checkout..."
                      : `Continue to SafePay - PKR ${totalPrice.toLocaleString("en-US")}`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <footer className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant">
        <div className="px-4 py-3">
          <button
            type="submit"
            form="payment-form"
            disabled={
              !hasOrderData ||
              !user ||
              isAuthLoading ||
              checkoutMutation.isPending ||
              !isValid
            }
            className="w-full inline-flex cursor-pointer items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">
              {checkoutMutation.isPending
                ? "Starting checkout..."
                : `Continue to SafePay - PKR ${totalPrice.toLocaleString("en-US")}`}
            </span>
          </button>
        </div>
      </footer>
      <Footer />
    </div>
  );
}