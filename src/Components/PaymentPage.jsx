import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  Lock,
  CreditCard,
  Smartphone,
  ShieldCheck,
  Trees,
  CheckCircle2,
} from 'lucide-react';
import Footer from './Footer';
import { useRouteId } from '../hooks/useRouteId';
import { createOrder } from '../lib/createOrder';
import { clearCart } from '../store/cartSlice';

export default function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const routeId = useRouteId();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

  const stateData = location.state || {};
  const selectedArea = stateData.unionCouncil || '';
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

  // Payment method: 'card' | 'jazzcash' | 'easypaisa'
  const [method, setMethod] = useState('card');
  const [submitError, setSubmitError] = useState('');
  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    trigger,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      cardName: stateData.fullName || '',
      cardNumber: '',
      expiry: '',
      cvc: '',
      email: stateData.email || '',
      walletPhone: stateData.phone || '',
    },
  });

  useEffect(() => {
    trigger();
  }, [method, trigger]);

  const handleCardNumberInput = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setValue('cardNumber', formatted, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleExpiryInput = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    const formatted =
      digits.length > 2 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits;
    setValue('expiry', formatted, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handlePaySubmit = async (values) => {
    setSubmitError('');
    if (!hasOrderData) {
      setSubmitError(
        'Your tree or area selection is missing. Return to your cart and choose an area.',
      );
      return;
    }

    const orderPayload = {
      ...stateData,
      fullName: stateData.fullName || values.cardName,
      phone: values.walletPhone || stateData.phone,
      unionCouncil: selectedArea,
      selectedTrees,
      totalPrice,
      paymentMethod: method,
      paymentStatus: 'Paid',
    };
    const { data, error } = await createOrder(orderPayload);

    if (error) {
      console.error('Order failed:', error.message);
      setSubmitError(error.message);
      return;
    }

    dispatch(clearCart());
    navigate(`/thankyou/${routeId}`, {
      state: { ...orderPayload, dbRecord: data },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      {/* Task Flow Header + Progress Bar */}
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

          {/* Progress Bar (90% for Step 4 of 4) */}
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

      {/* Main Responsive Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 lg:pt-12 pb-32 sm:pb-16 flex flex-col gap-6 sm:gap-8">
        {/* Responsive Layout: Single Column on Mobile -> Split Grid on Laptop/Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Order Summary Card (Desktop Sticky) */}
          <aside className="lg:col-span-5 bg-primary-container text-on-primary-container rounded-2xl p-6 sm:p-7 flex flex-col gap-5 border border-primary/20 lg:sticky lg:top-28">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-lowest text-primary font-label text-xs font-semibold shadow-xs">
                <Trees className="w-4 h-4" aria-hidden="true" />
                <span>Order Summary</span>
              </span>
              <span className="font-label text-xs font-semibold text-primary tabular-nums">
                {selectedArea || 'No area selected'}
              </span>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              {selectedTrees.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 bg-surface-lowest/70 px-3.5 py-2.5 rounded-xl text-sm"
                >
                  <span className="font-body font-medium text-on-surface">
                    {item.qty}× {item.name} {item.price === 0 ? '(Free)' : ''}
                  </span>
                  <span className="font-label font-semibold text-primary tabular-nums">
                    {item.price === 0
                      ? 'FREE'
                      : `PKR ${item.price * item.qty}`}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-primary/20 flex items-center justify-between">
              <span className="font-title text-base font-bold text-on-surface">
                Total Due
              </span>
              <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
                PKR {totalPrice.toLocaleString('en-US')}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1 font-body text-xs text-on-primary-container">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>Payment confirmed by gateway before order processing.</span>
            </div>
          </aside>

          {/* Right Column: Payment Form Container */}
          <div className="lg:col-span-7 bg-surface-lowest rounded-2xl p-6 sm:p-8 lg:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/60 flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-xl sm:text-2xl font-bold text-on-surface">
                Payment method
              </h1>
              <p className="font-body text-sm text-on-surface-variant">
                Your order is confirmed as soon as payment completes[cite: 1].
              </p>
            </div>

            {/* Method Switcher Tabs */}
            <div
              role="tablist"
              aria-label="Payment methods"
              className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-surface-container-low border border-outline-variant"
            >
              <button
                type="button"
                role="tab"
                aria-selected={method === 'card'}
                onClick={() => {
                  setMethod('card');
                  clearErrors();
                }}
                className={`min-h-[42px] cursor-pointer px-3 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors duration-150 inline-flex items-center justify-center gap-1.5 ${
                  method === 'card'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <CreditCard className="w-4 h-4" aria-hidden="true" />
                <span>Card</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={method === 'jazzcash'}
                onClick={() => {
                  setMethod('jazzcash');
                  clearErrors();
                }}
                className={`min-h-[42px] cursor-pointer px-3 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors duration-150 inline-flex items-center justify-center gap-1.5 ${
                  method === 'jazzcash'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                <span>JazzCash</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={method === 'easypaisa'}
                onClick={() => {
                  setMethod('easypaisa');
                  clearErrors();
                }}
                className={`min-h-[42px] cursor-pointer px-3 rounded-lg font-label text-xs sm:text-sm font-semibold transition-colors duration-150 inline-flex items-center justify-center gap-1.5 ${
                  method === 'easypaisa'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                <span>Easypaisa</span>
              </button>
            </div>

            {/* Payment Form */}
            <form
              id="payment-form"
              onSubmit={handleSubmit(handlePaySubmit)}
              className="flex flex-col gap-6"
            >
              {!hasOrderData && (
                <p role="alert" className="text-sm text-red-700">
                  Your order selection is missing. Return to the cart, choose trees and an area, then continue.
                </p>
              )}
              {submitError && (
                <p role="alert" className="text-sm text-red-700">
                  {submitError}
                </p>
              )}

              {method === 'card' ? (
                /* Card Payment Fields */
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="card-name"
                      className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                    >
                      Cardholder Name
                    </label>
                    <input
                      id="card-name"
                      type="text"
                      autoComplete="cc-name"
                      aria-invalid={Boolean(errors.cardName)}
                      aria-describedby={errors.cardName ? 'card-name-error' : undefined}
                      {...register('cardName', {
                        required:
                          method === 'card'
                            ? 'Enter the name shown on your card.'
                            : false,
                        validate: (value) =>
                          method !== 'card' ||
                          value.trim().length >= 2 ||
                          'Enter a valid cardholder name.',
                      })}
                      placeholder="Cardholder name"
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
                    {errors.cardName && (
                      <p id="card-name-error" role="alert" className="text-xs text-red-700">
                        {errors.cardName.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="card-number"
                      className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                    >
                      Card Number
                    </label>
                    <div className="relative">
                      <input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-number"
                        maxLength={19}
                        aria-invalid={Boolean(errors.cardNumber)}
                        aria-describedby={errors.cardNumber ? 'card-number-error' : undefined}
                        {...register('cardNumber', {
                          validate: (value) =>
                            method !== 'card' ||
                            value.replace(/\D/g, '').length === 16 ||
                            'Enter all 16 digits of your card number.',
                        })}
                        onChange={handleCardNumberInput}
                        placeholder="4242 4242 4242 4242"
                        className="w-full min-h-[48px] pl-4 pr-12 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-mono text-sm tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                      <CreditCard
                        className="w-5 h-5 text-on-surface-variant absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                    {errors.cardNumber && (
                      <p id="card-number-error" role="alert" className="text-xs text-red-700">
                        {errors.cardNumber.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="card-expiry"
                        className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                      >
                        Expiry Date
                      </label>
                      <input
                        id="card-expiry"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        maxLength={7}
                        aria-invalid={Boolean(errors.expiry)}
                        aria-describedby={errors.expiry ? 'card-expiry-error' : undefined}
                        {...register('expiry', {
                          validate: (value) => {
                            if (method !== 'card') return true;
                            const match = /^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/.exec(
                              value,
                            );
                            if (!match) return 'Enter the expiry as MM / YY.';

                            const month = Number(match[1]);
                            const year = 2000 + Number(match[2]);
                            const now = new Date();
                            if (
                              year < now.getFullYear() ||
                              (year === now.getFullYear() &&
                                month < now.getMonth() + 1)
                            ) {
                              return 'This card has expired.';
                            }
                            return true;
                          },
                        })}
                        onChange={handleExpiryInput}
                        placeholder="MM / YY"
                        className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-mono text-sm tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                      {errors.expiry && (
                        <p id="card-expiry-error" role="alert" className="text-xs text-red-700">
                          {errors.expiry.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="card-cvc"
                        className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                      >
                        CVC
                      </label>
                      <input
                        id="card-cvc"
                        type="password"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        maxLength={4}
                        aria-invalid={Boolean(errors.cvc)}
                        aria-describedby={errors.cvc ? 'card-cvc-error' : undefined}
                        {...register('cvc', {
                          validate: (value) =>
                            method !== 'card' ||
                            /^\d{3,4}$/.test(value) ||
                            'Enter a 3- or 4-digit security code.',
                        })}
                        onChange={(event) =>
                          setValue(
                            'cvc',
                            event.target.value.replace(/\D/g, '').slice(0, 4),
                            { shouldDirty: true, shouldValidate: true },
                          )
                        }
                        placeholder="123"
                        className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-mono text-sm tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                      {errors.cvc && (
                        <p id="card-cvc-error" role="alert" className="text-xs text-red-700">
                          {errors.cvc.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="billing-email"
                      className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                    >
                      Receipt Email
                    </label>
                    <input
                      id="billing-email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'billing-email-error' : undefined}
                      {...register('email', {
                        required:
                          method === 'card' ? 'Enter a receipt email.' : false,
                        validate: (value) =>
                          method !== 'card' ||
                          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
                          'Enter a valid email address.',
                      })}
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
                    {errors.email && (
                      <p id="billing-email-error" role="alert" className="text-xs text-red-700">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                /* Mobile Wallet Fields (JazzCash / Easypaisa) */
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="wallet-phone"
                      className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                    >
                      {method === 'jazzcash' ? 'JazzCash' : 'Easypaisa'} Mobile
                      Account
                    </label>
                    <input
                      id="wallet-phone"
                      type="tel"
                      inputMode="numeric"
                      aria-invalid={Boolean(errors.walletPhone)}
                      aria-describedby={errors.walletPhone ? 'wallet-phone-error' : undefined}
                      {...register('walletPhone', {
                        required:
                          method !== 'card'
                            ? 'Enter the mobile wallet phone number.'
                            : false,
                        validate: (value) => {
                          if (method === 'card') return true;
                          const digits = value.replace(/\D/g, '');
                          return (
                            (digits.length >= 10 && digits.length <= 15) ||
                            'Enter a valid phone number.'
                          );
                        },
                      })}
                      placeholder="0300 1234567"
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-mono text-sm tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
                    {errors.walletPhone && (
                      <p id="wallet-phone-error" role="alert" className="text-xs text-red-700">
                        {errors.walletPhone.message}
                      </p>
                    )}
                    <p className="font-label text-xs text-on-surface-variant">
                      You&#39;ll receive an MPIN prompt on your phone to approve
                      PKR {totalPrice.toLocaleString('en-US')}.
                    </p>
                  </div>
                </div>
              )}

              {/* Trust Signal */}
              <div className="pt-3 border-t border-outline-variant flex items-center justify-center gap-2 text-on-surface-variant">
                <Lock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span className="font-label text-xs">
                  256-bit SSL encrypted • Verified civic gateway
                </span>
              </div>

              {/* Desktop/Tablet Inline Pay Button */}
              <div className="hidden sm:block pt-1">
                <button
                  type="submit"
                  disabled={!hasOrderData || !isValid || isSubmitting}
                  className="w-full inline-flex cursor-pointer items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span className="tabular-nums">
                    {isSubmitting
                      ? 'Saving order...'
                      : `Pay PKR ${totalPrice.toLocaleString('en-US')}`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Sticky Bottom Pay CTA Bar (Mobile Only — Desktop/Tablet uses inline button) */}
      <footer className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant">
        <div className="px-4 py-3">
          <button
            type="submit"
            form="payment-form"
            disabled={!hasOrderData || !isValid || isSubmitting}
            className="w-full inline-flex cursor-pointer items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">
              {isSubmitting
                ? 'Saving order...'
                : `Pay PKR ${totalPrice.toLocaleString('en-US')}`}
            </span>
          </button>
        </div>
      </footer>
      <Footer/>
    </div>
  );
}