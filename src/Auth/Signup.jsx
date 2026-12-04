import { Trees, Eye, EyeOff, ArrowLeft, ShieldCheck, Award, Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { supabase } from "../lib/supaBaseClient";
import { useRouteId } from "../hooks/useRouteId";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useState } from "react";

export default function SignUp() {

  const id = useRouteId();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    mode: "onChange",
    delayError: 500,
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard/${id}`,
      },
    });

    if (error) {
      setAuthError(error.message);
    }
  };

  const signupMutation = useMutation({
    mutationFn: async ({ name, email, password }) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/login/${id}`,
          data: { full_name: name },
        },
      });

      if (error) {
        throw error;
      }

      return data;
    },
    onSuccess: (data) => {
      if (!data.session) {
        toast.info(
          "Account created. Check your email to confirm it before signing in.",
        );
      }

      navigate(`/auth/login/${id}`);
    },
    onError: (error) => setAuthError(error.message),
  });

  const handleRegister = ({ name, email, password }) => {
    setAuthError("");
    signupMutation.mutate({ name, email, password });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface antialiased">
      <header className="lg:hidden sticky top-0 z-20 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Home</span>
          </Link>

          <Link to="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <Trees className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-sm font-bold text-primary">
              Sabz Civic
            </span>
          </Link>

          <div className="w-12" aria-hidden="true" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="w-full max-w-md lg:max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-surface-lowest rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden border border-outline-variant/60">
          <aside className="hidden lg:flex lg:col-span-5 bg-primary text-on-primary p-10 flex-col justify-between relative overflow-hidden">
            <div
              className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-primary-hover/60 pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col gap-8">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 self-start focus-visible:outline-2 focus-visible:outline-on-primary rounded-md"
              >
                <span className="w-10 h-10 rounded-lg bg-on-primary text-primary flex items-center justify-center shrink-0">
                  <Trees className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="font-headline text-xl font-bold tracking-tight">
                  Sabz Civic
                </span>
              </Link>

              <div className="flex flex-col gap-3">
                <h2 className="font-display text-3xl font-extrabold leading-tight text-balance">
                  Join thousands of citizens greening their Union Councils.
                </h2>
                <p className="font-body text-sm text-primary-container/90 leading-relaxed">
                  Create your account once to pledge free or sponsored saplings,
                  download digital plantation certificates, and track every tree
                  in your dashboard.
                </p>
              </div>

              <ul className="flex flex-col gap-4 pt-2">
                <li className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-primary-hover flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles
                      className="w-4 h-4 text-secondary"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="font-label text-sm font-semibold">
                      Fast 1-Time Registration
                    </p>
                    <p className="font-body text-xs text-primary-container/80">
                      Sign up with Google or email in seconds—your details stay
                      saved for future pledges.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-primary-hover flex items-center justify-center shrink-0 mt-0.5">
                    <Award
                      className="w-4 h-4 text-secondary"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="font-label text-sm font-semibold">
                      Personalized Digital Certificates
                    </p>
                    <p className="font-body text-xs text-primary-container/80">
                      Dedicate trees to loved ones and share verified
                      certificates on WhatsApp.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-primary-hover flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck
                      className="w-4 h-4 text-secondary"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="font-label text-sm font-semibold">
                      Transparent Order Tracking
                    </p>
                    <p className="font-body text-xs text-primary-container/80">
                      Every order receives a unique ID assigned to your local
                      Union Council nursery.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="relative z-10 pt-8 border-t border-on-primary/15">
              <Link
                to="/"
                className="inline-flex items-center gap-2 font-label text-xs font-semibold text-primary-container hover:text-on-primary transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to campaign homepage</span>
              </Link>
            </div>
          </aside>

          <section className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            <div className="w-full max-w-md mx-auto flex flex-col gap-6">
              <header className="flex flex-col items-center lg:items-start text-center lg:text-start gap-3">
                <div className="hidden sm:flex lg:hidden items-center gap-2">
                  <span className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <Trees className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-headline text-xl font-bold text-primary">
                    Sabz Civic
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h1 className="font-headline text-2xl sm:text-[26px] font-bold text-on-surface">
                    Create your account
                  </h1>
                  <p className="font-body text-sm text-on-surface-variant text-pretty">
                    Register once to plant trees and save your certificates.
                  </p>
                </div>
              </header>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full min-h-12 px-4 py-3 rounded-xl bg-surface-lowest border border-outline-variant hover:bg-surface-container-low text-on-surface font-label text-sm sm:text-[15px] font-semibold inline-flex items-center justify-center gap-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary cursor-pointer"
              >
                <svg
                  className="w-5 h-5 shrink-0"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.05 21.2 7.21 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5 14.01c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.15H1.01C.37 7.43 0 8.87 0 11.65s.37 4.22 1.01 5.5l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.8 1.01 6.85l3.99 3.14c.98-2.96 3.74-5.24 7-5.24Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center gap-3" aria-hidden="true">
                <div className="flex-1 h-px bg-outline-variant" />
                <span className="font-label text-xs font-medium text-on-surface-variant">
                  or register with email
                </span>
                <div className="flex-1 h-px bg-outline-variant" />
              </div>
              
              <form
                onSubmit={handleSubmit(handleRegister)}
                noValidate
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="signup-name"
                    className="font-label text-xs font-semibold text-on-surface"
                  >
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    required
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? "signup-name-error" : undefined
                    }
                    {...register("name", {
                      required: "Enter your name.",
                      minLength: {
                        value: 2,
                        message: "Your name must be at least 2 characters.",
                      },
                    })}
                    placeholder="Ayesha Khan"
                    className="w-full min-h-12 px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                  {errors.name && (
                    <p
                      id="signup-name-error"
                      className="font-body text-xs text-red-600"
                    >
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="signup-email"
                    className="font-label text-xs font-semibold text-on-surface"
                  >
                    Email address
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    required
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "signup-email-error" : undefined
                    }
                    {...register("email", {
                      required: "Enter your email address.",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter a valid email address.",
                      },
                    })}
                    placeholder="ayesha.khan@example.com"
                    className="w-full min-h-12 px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                  {errors.email && (
                    <p
                      id="signup-email-error"
                      className="font-body text-xs text-red-600"
                    >
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="signup-password"
                    className="font-label text-xs font-semibold text-on-surface"
                  >
                    Create password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={8}
                      required
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password ? "signup-password-error" : undefined
                      }
                      {...register("password", {
                        required: "Enter a password.",
                        minLength: {
                          value: 8,
                          message: "Password must be at least 8 characters.",
                        },
                      })}
                      placeholder="At least 8 characters"
                      className="w-full min-h-12 pl-4 pr-12 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
                    {errors.password && (
                      <p
                        id="signup-password-error"
                        className="mt-1 font-body text-xs text-red-600"
                      >
                        {errors.password.message}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-2 top-1/2 hover:cursor-pointer -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Eye className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p role="alert" className="font-body text-sm text-red-600">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!isValid || signupMutation.isPending}
                  className="mt-1 w-full inline-flex items-center justify-center min-h-12 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.05)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {signupMutation.isPending ? "Creating account..." : "Create Account"}
                </button>
              </form>

              <footer className="pt-4 border-t border-outline-variant text-center">
                <p className="font-body text-sm text-on-surface-variant">
                  Already have an account?
                  <Link
                    to={`/auth/login/${id}`}
                    className="font-label text-xs sm:text-sm font-semibold text-primary hover:text-primary-hover underline underline-offset-2 ml-1.5"
                  >
                    Log In
                  </Link>
                </p>
              </footer>
            </div>
          </section>
        </div>
      </main>

      <div className="lg:hidden pb-6 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to campaign homepage</span>
        </Link>
      </div>
    </div>
  );
}
