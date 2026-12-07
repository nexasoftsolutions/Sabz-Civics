import { ArrowLeft, ArrowRight, Trees, User, Phone, Heart, Calendar, MessageSquare, ShieldCheck } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useRouteId } from "../hooks/useRouteId";
import { createOrder } from "../lib/createOrder";
import { clearCart } from "../store/cartSlice";
import { useForm } from "react-hook-form";
import { useState } from "react";

export default function SelectDetailsPage() {

  const routeId = useRouteId();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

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
    totalPrice >= 0;
  const isFreeOrder = hasOrderData && totalPrice === 0;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      fullName: stateData.fullName || "",
      phone: stateData.phone || "",
      plantInName: "",
      occasion: "sadaqah",
      message: "",
    },
  });
  const [submitError, setSubmitError] = useState("");

  const onSubmit = async (formData) => {
    setSubmitError("");

    if (!hasOrderData) {
      setSubmitError("Your tree or area selection is missing. Return to your cart and choose an area.");
      return;
    }

    const orderPayload = {
      ...stateData,
      ...formData,
      unionCouncil: selectedArea,
      selectedTrees,
      totalPrice,
      date: new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    };

    if (isFreeOrder) {
      const freeOrderPayload = {
        ...orderPayload,
        orderId: `TREE-${new Date().getFullYear()}-${crypto.randomUUID()}`,
      };

      const { data, error } = await createOrder(freeOrderPayload);

      if (error) {
        console.error("Free tree order failed:", error.message);
        setSubmitError(error.message);
        return;
      }

      dispatch(clearCart());
      navigate(`/thankyou/${routeId}`, {
        state: { ...freeOrderPayload, dbRecord: data },
      });
    } else {
      navigate(`/process-payment/${routeId}`, { state: orderPayload });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      <header className="sticky top-0 z-30 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/select-area/${routeId}`}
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

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 lg:pt-12 pb-32 sm:pb-16 flex flex-col gap-6 sm:gap-8">
        <section className="flex flex-col gap-2">
          <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary text-balance">
            Your details
          </h1>
          <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-2xl">
            We&#39;ll send your digital certificate and order ID to the email on your account.
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <aside className="hidden lg:flex lg:col-span-5 bg-primary-container text-on-primary-container rounded-2xl p-6 sm:p-7 flex-col gap-5 border border-primary/20 sticky top-28">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-lowest text-primary font-label text-xs font-semibold shadow-xs">
                <Trees className="w-4 h-4" aria-hidden="true" />
                <span>Pledge Summary</span>
              </span>
              <span className="font-label text-xs font-semibold text-primary tabular-nums">
                {selectedArea || "Select a planting area"}
              </span>
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <h2 className="font-title text-sm font-bold uppercase tracking-wider text-primary">
                Selected Saplings
              </h2>
              <ul className="flex flex-col gap-2.5">
                {selectedTrees.map((item, idx) => (
                  <li
                    key={item.id ?? item.name ?? idx}
                    className="flex items-center justify-between gap-2 bg-surface-lowest/70 px-3.5 py-2.5 rounded-xl text-sm"
                  >
                    <span className="font-body font-medium text-on-surface">
                      {item.qty}× {item.name}
                    </span>
                    <span className="font-label font-semibold text-primary tabular-nums">
                      {item.price === 0
                        ? "FREE"
                        : `PKR ${(item.price * item.qty).toLocaleString("en-US")}`}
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
                {!hasOrderData
                  ? "Choose trees and a planting area"
                  : totalPrice === 0
                    ? "FREE"
                    : `PKR ${totalPrice.toLocaleString("en-US")}`}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1 font-body text-xs text-on-primary-container">
              <ShieldCheck
                className="w-4 h-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>Verified local Union Council plantation drive.</span>
            </div>
          </aside>

          <div className="lg:col-span-7 bg-surface-lowest rounded-2xl p-6 sm:p-8 lg:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/60">
            <form
              id="details-form"
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-5 sm:gap-6"
            >
              {!hasOrderData && (
                <p role="alert" className="text-sm text-red-700">
                  Your order selection is missing. Return to the cart, choose trees and an area, then continue.
                </p>
              )}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="full-name"
                    className="font-label text-xs sm:text-sm font-semibold text-on-surface"
                  >
                    Full Name
                  </label>
                  <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-medium">
                    Required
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
                    placeholder="Your full name"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={
                      errors.fullName ? "full-name-error" : undefined
                    }
                    {...register("fullName", {
                      required: "Enter your full name.",
                      minLength: {
                        value: 2,
                        message: "Name must be at least 2 characters.",
                      },
                      validate: (value) =>
                        value.trim().length > 0 || "Enter a valid name.",
                    })}
                    className="w-full min-h-12 pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
                {errors.fullName && (
                  <p
                    id="full-name-error"
                    role="alert"
                    className="text-xs text-red-700"
                  >
                    {errors.fullName.message}
                  </p>
                )}
              </div>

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
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    {...register("phone", {
                      required: "Enter your WhatsApp phone number.",
                      validate: (value) => {
                        const digits = value.replace(/\D/g, "");
                        return (
                          (digits.length >= 10 && digits.length <= 15) ||
                          "Enter a valid phone number."
                        );
                      },
                    })}
                    placeholder="+92 300 1234567"
                    className="w-full min-h-12 pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
                {errors.phone && (
                  <p
                    id="phone-error"
                    role="alert"
                    className="text-xs text-red-700"
                  >
                    {errors.phone.message}
                  </p>
                )}
              </div>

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
                    type="text"
                    aria-invalid={Boolean(errors.plantInName)}
                    aria-describedby={
                      errors.plantInName ? "plant-in-name-error" : undefined
                    }
                    {...register("plantInName", {
                      maxLength: {
                        value: 100,
                        message: "Keep this name under 100 characters.",
                      },
                    })}
                    placeholder="e.g., Haji Abdul Sattar"
                    className="w-full min-h-12 pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
                <p className="font-label text-xs text-on-surface-variant">
                  e.g., In memory of a loved one, or for your child
                </p>
                {errors.plantInName && (
                  <p
                    id="plant-in-name-error"
                    role="alert"
                    className="text-xs text-red-700"
                  >
                    {errors.plantInName.message}
                  </p>
                )}
              </div>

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
                    {...register("occasion")}
                    className="w-full min-h-12 pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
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
                    rows={3}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "message-error" : undefined
                    }
                    {...register("message", {
                      maxLength: {
                        value: 500,
                        message: "Keep your message under 500 characters.",
                      },
                    })}
                    placeholder="May this tree bring shade and blessings to our neighbourhood."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
                  />
                </div>
                {errors.message && (
                  <p
                    id="message-error"
                    role="alert"
                    className="text-xs text-red-700"
                  >
                    {errors.message.message}
                  </p>
                )}
              </div>

              {submitError && (
                <p role="alert" className="text-sm text-red-700">
                  {submitError}
                </p>
              )}

              <div className="hidden sm:block pt-2">
                <button
                  type="submit"
                  disabled={!hasOrderData || !isValid || isSubmitting}
                  className="w-full inline-flex cursor-pointer items-center justify-center gap-2 min-h-13 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-base font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>
                    {isSubmitting
                      ? "Saving pledge..."
                      : isFreeOrder
                        ? "Complete Free Pledge"
                        : "Proceed to Payment"}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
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
            form="details-form"
            disabled={!hasOrderData || !isValid || isSubmitting}
            className="w-full inline-flex cursor-pointer items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>
              {isSubmitting
                ? "Saving pledge..."
                : isFreeOrder
                  ? "Complete Free Pledge"
                  : "Proceed to Payment"}
            </span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </div>
  );
}