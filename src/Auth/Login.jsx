import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  Trees,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  Award,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../lib/supaBaseClient';

export default function Login() {
  const navigate = useNavigate();

  // Auth mode: 'login' | 'signup'
  const [authMode, setAuthMode] = useState('login');

  // Password visibility states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Sign Up
// const { data, error } = await supabase.auth.signUp({ email, password });

// Log In
// const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  // Form states
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const isSignup = authMode === 'signup';

  // const handleGoogleAuth = () => {
  //   // Trigger your Google OAuth flow here, then route to area selection
  //   navigate('/donate/area');
  // };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    // Authenticate user with loginData, then continue flow
    navigate('/donate/area');
  };


const handleGoogleLogin = async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/dashboard`,
    },
  });

  if (error) {
    console.error('Google Sign-In Error:', error.message);
  }
};

  // const handleSignupSubmit = (e) => {
  //   e.preventDefault();
  //   // Register user with signupData, then continue flow
  //   navigate('/donate/area');
  // };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface antialiased">
      {/* Compact Top Bar for Mobile/Tablet */}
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

      {/* Main Centered Responsive Container */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="w-full max-w-md lg:max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-surface-lowest rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden border border-outline-variant/60">
          {/* LEFT PANEL: Desktop/Laptop Brand & Trust Showcase */}
          <aside className="hidden lg:flex lg:col-span-5 bg-primary text-on-primary p-10 flex-col justify-between relative overflow-hidden">
            {/* Subtle decorative circle */}
            <div
              className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-primary-hover/60 pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col gap-8">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 self-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-on-primary rounded-md"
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
                  Every sapling you pledge builds a greener neighbourhood.
                </h2>
                <p className="font-body text-sm text-primary-container/90 leading-relaxed">
                  One quick sign-in saves your donor details, keeps all your
                  Union Council plantation records in one place, and generates
                  instant digital certificates.
                </p>
              </div>

              <ul className="flex flex-col gap-4 pt-2">
                <li className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-primary-hover flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4 text-secondary" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-label text-sm font-semibold">
                      1-Tap Google Sign In
                    </p>
                    <p className="font-body text-xs text-primary-container/80">
                      Returning donors skip re-typing details on future pledges.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-primary-hover flex items-center justify-center shrink-0 mt-0.5">
                    <Award className="w-4 h-4 text-secondary" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-label text-sm font-semibold">
                      Verified Digital Certificates
                    </p>
                    <p className="font-body text-xs text-primary-container/80">
                      Download PDF/Image certificates with your unique Order ID.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-primary-hover flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4 text-secondary" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-label text-sm font-semibold">
                      Local Union Council Tracking
                    </p>
                    <p className="font-body text-xs text-primary-container/80">
                      Assigned directly to verified nurseries in your area.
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

          {/* RIGHT PANEL: Auth Form Card (Full width on Mobile/Tablet, 7 cols on Desktop) */}
          <section className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            <div className="w-full max-w-md mx-auto flex flex-col gap-6">
              {/* Header */}
              <header className="flex flex-col items-center lg:items-start text-center lg:text-start gap-3">
                <div className="hidden lg:hidden items-center gap-2">
                  <span className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
                    <Trees className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-headline text-xl font-bold text-primary">
                    Sabz Civic
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h1 className="font-headline text-2xl sm:text-[26px] font-bold text-on-surface">
                    {isSignup ? 'Create your account' : 'Welcome back'}
                  </h1>
                  <p className="font-body text-sm text-on-surface-variant">
                    {isSignup
                      ? 'Register once to pledge trees & access your certificates anytime.'
                      : 'Sign in to track your planted trees & certificates.'}
                  </p>
                </div>
              </header>

              {/* Continue with Google */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface-lowest border border-outline-variant hover:bg-surface-container-low text-on-surface font-label text-sm sm:text-[15px] font-semibold inline-flex items-center justify-center gap-3 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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

              {/* Divider */}
              <div className="flex items-center gap-3" aria-hidden="true">
                <div className="flex-1 h-px bg-outline-variant" />
                <span className="font-label text-xs font-medium text-on-surface-variant">
                  or continue with email
                </span>
                <div className="flex-1 h-px bg-outline-variant" />
              </div>

              {/* Conditional Auth Forms */}
              {!isSignup ? (
                /* LOG IN FORM */
                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="login-email"
                      className="font-label text-xs font-semibold text-on-surface"
                    >
                      Email address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={loginData.email}
                      onChange={(e) =>
                        setLoginData({ ...loginData, email: e.target.value })
                      }
                      placeholder="ayesha.khan@example.com"
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="login-password"
                        className="font-label text-xs font-semibold text-on-surface"
                      >
                        Password
                      </label>
                      <Link
                        to={`/auth/forgot-password`}
                        className="font-label text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
                      >
                        Forgot password?
                      </Link>
                    </div>

                    <div className="relative">
                      <input
                        id="login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={loginData.password}
                        onChange={(e) =>
                          setLoginData({ ...loginData, password: e.target.value })
                        }
                        placeholder="Enter your password"
                        className="w-full min-h-[48px] pl-4 pr-12 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={
                          showLoginPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <Eye className="w-5 h-5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-1 w-full inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.05)]"
                  >
                    Log In
                  </button>
                </form>
              ) : (
                /* QUICK 1-TIME REGISTRATION FORM */
                <form onSubmit={handleSignupSubmit} className="flex flex-col gap-4">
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
                      value={signupData.name}
                      onChange={(e) =>
                        setSignupData({ ...signupData, name: e.target.value })
                      }
                      placeholder="Ayesha Khan"
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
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
                      value={signupData.email}
                      onChange={(e) =>
                        setSignupData({ ...signupData, email: e.target.value })
                      }
                      placeholder="ayesha.khan@example.com"
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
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
                        type={showSignupPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        minLength={8}
                        required
                        value={signupData.password}
                        onChange={(e) =>
                          setSignupData({
                            ...signupData,
                            password: e.target.value,
                          })
                        }
                        placeholder="At least 8 characters"
                        className="w-full min-h-[48px] pl-4 pr-12 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword((prev) => !prev)}
                        aria-label={
                          showSignupPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                      >
                        {showSignupPassword ? (
                          <EyeOff className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <Eye className="w-5 h-5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-1 w-full inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.05)]"
                  >
                    Register &amp; Continue
                  </button>
                </form>
              )}

              <footer className="pt-4 border-t border-outline-variant text-center">
                {!isSignup ? (
                  <p className="font-body text-sm text-on-surface-variant">
                    New to Sabz Civic?
                    <Link
                      to={`/auth/signup`}
                      className="font-label text-xs sm:text-sm font-semibold text-primary hover:text-primary-hover underline underline-offset-2 ml-1.5"
                    >
                      Sign Up
                    </Link>
                  </p>
                ) : (
                  <p className="font-body text-sm text-on-surface-variant">
                    Already registered?
                    <Link
                      to={`/auth/login`}
                      className="font-label text-xs sm:text-sm font-semibold text-primary hover:text-primary-hover underline underline-offset-2 ml-1.5"
                    >
                      Log In instead
                    </Link>
                  </p>
                )}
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