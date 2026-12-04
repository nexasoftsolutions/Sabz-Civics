import { ArrowLeft, CheckCircle2, Clock3, Leaf, MapPin, Minus, Plus, Trees } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "../lib/supaBaseClient";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import { useState } from "react";
import Footer from "./Footer";

const faqs = [
  {
    question: "Who can volunteer with Sabz Civic?",
    answer:
      "Anyone who cares about greener neighbourhoods can apply. You do not need previous planting experience.",
  },
  {
    question: "What kind of volunteer work can I do?",
    answer:
      "You can help with tree planting, community outreach, nursery support, event coordination, or communications.",
  },
  {
    question: "How much time do I need to give?",
    answer:
      "You can tell us whether weekdays, weekends, occasional events, or a flexible schedule works best for you.",
  },
  {
    question: "What happens after I apply?",
    answer:
      "Our team will review your application and contact you using the email or phone number you provide.",
  },
];

const inputClassName = "w-full rounded-xl border border-outline-variant bg-surface px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary";

export default function VolunteerPage() {
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      city: "",
      interest_area: "",
      availability: "",
      motivation: "",
      contact_consent: false,
    },
  });

  const applicationMutation = useMutation({
    mutationFn: async (application) => {
      const { error } = await supabase
        .from("volunteer_applications")
        .insert(application);

      if (error) throw error;
    },
    onSuccess: () => {
      reset();
      setSuccessMessage(
        "Thank you for applying. The Sabz Civic team will be in touch.",
      );
    },
  });

  const onSubmit = (values) => {
    setSuccessMessage("");
    applicationMutation.mutate({
      ...values,
      full_name: values.full_name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      city: values.city.trim(),
      motivation: values.motivation.trim(),
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface antialiased">
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-lowest/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary">
              <Trees className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-base font-bold text-primary sm:text-lg">
              Sabz Civic
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-container"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <section className="grid items-center gap-8 rounded-3xl bg-primary px-6 py-10 text-on-primary sm:px-10 lg:grid-cols-2 lg:px-14 lg:py-14">
          <div className="flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-on-primary/10 px-3 py-1.5 text-xs font-semibold">
              <Leaf className="h-4 w-4" aria-hidden="true" />
              Grow a greener community
            </span>
            <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Volunteer with Sabz Civic
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-primary-container sm:text-base">
              Help bring locally rooted tree-planting projects to life. Share
              your time, skills, and ideas to make greener neighbourhoods
              possible.
            </p>
            <a
              href="#volunteer-application"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-surface-lowest px-6 py-3 font-semibold text-primary transition-colors hover:bg-primary-container"
            >
              Apply to volunteer
              <ArrowLeft className="h-4 w-4 rotate-180" aria-hidden="true" />
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-2xl bg-on-primary/10 p-5">
              <MapPin
                className="mb-4 h-6 w-6 text-secondary"
                aria-hidden="true"
              />
              <h2 className="mb-2 font-semibold">Local impact</h2>
              <p className="text-sm leading-relaxed text-primary-container">
                Support planting and outreach in your own city and community.
              </p>
            </article>
            <article className="rounded-2xl bg-on-primary/10 p-5 sm:mt-8">
              <Clock3
                className="mb-4 h-6 w-6 text-secondary"
                aria-hidden="true"
              />
              <h2 className="mb-2 font-semibold">Flexible ways to help</h2>
              <p className="text-sm leading-relaxed text-primary-container">
                Choose an area of interest and availability that works for you.
              </p>
            </article>
          </div>
        </section>

        <section
          id="volunteer-application"
          className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12"
        >
          <div className="flex flex-col gap-4">
            <span className="self-start rounded-full bg-primary-container px-3 py-1 text-xs font-semibold text-primary">
              Join the team
            </span>
            <h2 className="font-headline text-2xl font-bold text-primary sm:text-3xl">
              Tell us how you would like to help
            </h2>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              Complete the form and our volunteer team will contact you about
              opportunities in your area. Fields marked with * are required.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5 rounded-2xl border border-outline-variant/60 bg-surface-lowest p-5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="volunteer-name"
                  className="text-sm font-semibold"
                >
                  Full name *
                </label>
                <input
                  id="volunteer-name"
                  autoComplete="name"
                  {...register("full_name", {
                    required: "Enter your name.",
                    minLength: {
                      value: 2,
                      message: "Name must be at least 2 characters.",
                    },
                    maxLength: {
                      value: 120,
                      message: "Name must be 120 characters or fewer.",
                    },
                  })}
                  className={inputClassName}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.full_name)}
                />
                {errors.full_name && (
                  <p className="text-xs text-red-600" role="alert">
                    {errors.full_name.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="volunteer-email"
                  className="text-sm font-semibold"
                >
                  Email address *
                </label>
                <input
                  id="volunteer-email"
                  type="email"
                  autoComplete="email"
                  {...register("email", {
                    required: "Enter your email address.",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address.",
                    },
                    maxLength: {
                      value: 320,
                      message: "Email address is too long.",
                    },
                  })}
                  className={inputClassName}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <p className="text-xs text-red-600" role="alert">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="volunteer-phone"
                  className="text-sm font-semibold"
                >
                  Phone number *
                </label>
                <input
                  id="volunteer-phone"
                  type="tel"
                  autoComplete="tel"
                  {...register("phone", {
                    required: "Enter your phone number.",
                    pattern: {
                      value: /^[+()\d\s.-]{7,32}$/,
                      message: "Enter a valid phone number.",
                    },
                  })}
                  className={inputClassName}
                  placeholder="+92 300 1234567"
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && (
                  <p className="text-xs text-red-600" role="alert">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="volunteer-city"
                  className="text-sm font-semibold"
                >
                  City or district *
                </label>
                <input
                  id="volunteer-city"
                  autoComplete="address-level2"
                  {...register("city", {
                    required: "Enter your city or district.",
                    minLength: {
                      value: 2,
                      message: "Enter at least 2 characters.",
                    },
                    maxLength: {
                      value: 120,
                      message: "Use 120 characters or fewer.",
                    },
                  })}
                  className={inputClassName}
                  placeholder="Your city or district"
                  aria-invalid={Boolean(errors.city)}
                />
                {errors.city && (
                  <p className="text-xs text-red-600" role="alert">
                    {errors.city.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="volunteer-interest"
                  className="text-sm font-semibold"
                >
                  How would you like to help? *
                </label>
                <select
                  id="volunteer-interest"
                  {...register("interest_area", {
                    required: "Choose an area of interest.",
                  })}
                  className={inputClassName}
                  aria-invalid={Boolean(errors.interest_area)}
                >
                  <option value="">Select an area</option>
                  <option value="tree_planting">Tree planting</option>
                  <option value="community_outreach">Community outreach</option>
                  <option value="nursery_support">Nursery support</option>
                  <option value="event_coordination">Event coordination</option>
                  <option value="communications">Communications</option>
                  <option value="other">Other</option>
                </select>
                {errors.interest_area && (
                  <p className="text-xs text-red-600" role="alert">
                    {errors.interest_area.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="volunteer-availability"
                  className="text-sm font-semibold"
                >
                  Availability *
                </label>
                <select
                  id="volunteer-availability"
                  {...register("availability", {
                    required: "Choose your availability.",
                  })}
                  className={inputClassName}
                  aria-invalid={Boolean(errors.availability)}
                >
                  <option value="">Select availability</option>
                  <option value="weekends">Weekends</option>
                  <option value="weekdays">Weekdays</option>
                  <option value="events">Occasional events</option>
                  <option value="flexible">Flexible</option>
                </select>
                {errors.availability && (
                  <p className="text-xs text-red-600" role="alert">
                    {errors.availability.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="volunteer-motivation"
                className="text-sm font-semibold"
              >
                Why would you like to volunteer? (optional)
              </label>
              <textarea
                id="volunteer-motivation"
                rows={4}
                {...register("motivation", {
                  maxLength: {
                    value: 2000,
                    message: "Use 2,000 characters or fewer.",
                  },
                })}
                className={`${inputClassName} resize-y`}
                placeholder="Tell us about your interests, experience, or ideas."
                aria-invalid={Boolean(errors.motivation)}
              />
              {errors.motivation && (
                <p className="text-xs text-red-600" role="alert">
                  {errors.motivation.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="flex items-start gap-3 text-sm leading-relaxed text-on-surface-variant">
                <input
                  type="checkbox"
                  {...register("contact_consent", {
                    required:
                      "Please agree to be contacted about your application.",
                  })}
                  className="mt-1 h-4 w-4 accent-primary"
                />
                <span>
                  I agree that Sabz Civic may contact me about volunteering and
                  this application. *
                </span>
              </label>
              {errors.contact_consent && (
                <p className="text-xs text-red-600" role="alert">
                  {errors.contact_consent.message}
                </p>
              )}
            </div>

            {applicationMutation.error && (
              <p className="text-sm text-red-600" role="alert">
                We couldn’t submit your application:{" "}
                {applicationMutation.error.message}
              </p>
            )}
            {successMessage && (
              <p
                className="flex items-start gap-2 rounded-xl bg-primary-container p-4 text-sm font-medium text-primary"
                role="status"
              >
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0"
                  aria-hidden="true"
                />
                {successMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={applicationMutation.isPending}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-6 py-3 font-semibold text-on-primary transition-colors hover:cursor-pointer hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {applicationMutation.isPending
                ? "Submitting..."
                : "Submit volunteer application"}
            </button>
            <p className="text-xs leading-relaxed text-on-surface-variant">
              Your contact details will only be used to follow up about this
              volunteer application.
            </p>
          </form>
        </section>

        <section
          id="volunteer-faq"
          className="mx-auto flex w-full max-w-4xl flex-col gap-5"
        >
          <div>
            <h2 className="font-headline text-2xl font-bold text-primary sm:text-3xl">
              Volunteer FAQs
            </h2>
            <p className="mt-2 text-sm text-on-surface-variant">
              A few answers to help you get started.
            </p>
          </div>
          <div className="divide-y divide-outline-variant overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest">
            {faqs.map(({ question, answer }) => (
              <details key={question} className="group p-5 sm:p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-on-surface marker:hidden">
                  {question}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-primary">
                    <Plus
                      className="h-4 w-4 group-open:hidden"
                      aria-hidden="true"
                    />
                    <Minus
                      className="hidden h-4 w-4 group-open:block"
                      aria-hidden="true"
                    />
                  </span>
                </summary>
                <p className="pt-3 text-sm leading-relaxed text-on-surface-variant">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
