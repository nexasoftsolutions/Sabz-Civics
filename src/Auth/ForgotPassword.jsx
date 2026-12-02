import React, { useState, useRef } from 'react';
import { Link } from 'react-router';
import {
  Trees,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  MailCheck,
  Lock,
} from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isResetSuccess, setIsResetSuccess] = useState(false);

  const otpRefs = useRef([]);
  const passwordInputRef = useRef(null);

  const handleSendCode = () => {
    if (!email.trim()) {
      document.getElementById('reset-email')?.focus();
      return;
    }
    // Trigger your API call to send 4-digit verification code to `email`
    setCodeSent(true);
    otpRefs.current[0]?.focus();
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/[^0-9]/g, '').slice(0, 1);
    const updatedOtp = [...otp];
    updatedOtp[index] = digit;
    setOtp(updatedOtp);

    if (digit) {
      if (index < 3) {
        otpRefs.current[index + 1]?.focus();
      } else {
        passwordInputRef.current?.focus();
      }
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/[^0-9]/g, '')
      .slice(0, 4);

    if (!pasted) return;

    const updatedOtp = ['', '', '', ''];
    pasted.split('').forEach((char, idx) => {
      updatedOtp[idx] = char;
    });
    setOtp(updatedOtp);

    if (pasted.length === 4) {
      passwordInputRef.current?.focus();
    } else {
      otpRefs.current[pasted.length]?.focus();
    }
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    // Submit { email, code: otp.join(''), newPassword } to your backend
    setIsResetSuccess(true);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface antialiased">
      {/* Compact Top Bar for Mobile & Tablet */}
      <header className="lg:hidden sticky top-0 z-20 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-on-surface-variant hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Log In</span>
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
          {/* LEFT PANEL: Desktop/Laptop Account Recovery Guidance */}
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
                  Quick &amp; secure account recovery.
                </h2>
                <p className="font-body text-sm text-primary-container/90 leading-relaxed">
                  Regain access to your Sabz Civic profile in three quick steps
                  to view your pledged saplings and download past plantation
                  certificates.
                </p>
              </div>

              <ul className="flex flex-col gap-4 pt-2">
                <li className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-primary-hover flex items-center justify-center shrink-0 mt-0.5">
                    <MailCheck
                      className="w-4 h-4 text-secondary"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="font-label text-sm font-semibold">
                      1. Request 4-Digit Code
                    </p>
                    <p className="font-body text-xs text-primary-container/80">
                      Enter your registered email and tap Send Code.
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
                      2. Verify Your Inbox
                    </p>
                    <p className="font-body text-xs text-primary-container/80">
                      Enter or paste the 4-digit verification code sent to you.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-primary-hover flex items-center justify-center shrink-0 mt-0.5">
                    <Lock
                      className="w-4 h-4 text-secondary"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="font-label text-sm font-semibold">
                      3. Choose a New Password
                    </p>
                    <p className="font-body text-xs text-primary-container/80">
                      Set a strong password and return immediately to your
                      trees.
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

          {/* RIGHT PANEL: Password Reset Form / Confirmation Card */}
          <section className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            <div className="w-full max-w-md mx-auto flex flex-col gap-6">
              {/* Brand Logo & Subheading */}
              <header className="flex flex-col items-center lg:items-start text-center lg:text-start gap-3">
                <span className="w-12 h-12 rounded-full bg-primary-container text-primary flex items-center justify-center">
                  <KeyRound className="w-6 h-6" aria-hidden="true" />
                </span>

                <div className="flex flex-col gap-1">
                  <h1 className="font-headline text-2xl sm:text-[26px] font-bold text-on-surface">
                    Reset your password
                  </h1>
                  <p className="font-body text-sm text-on-surface-variant text-pretty">
                    Enter your email to receive a 4-digit code, then set your
                    new password.
                  </p>
                </div>
              </header>

              {!isResetSuccess ? (
                /* Reset Password with Code Form */
                <form
                  onSubmit={handleResetSubmit}
                  className="flex flex-col gap-5"
                >
                  {/* Email + Send Code */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="reset-email"
                      className="font-label text-xs font-semibold text-on-surface"
                    >
                      Email address
                    </label>
                    <div className="grid grid-cols-[1fr_auto] gap-2 items-center">
                      <input
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ayesha.khan@example.com"
                        className="w-full min-h-[48px] px-3.5 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                      <button
                        type="button"
                        onClick={handleSendCode}
                        className="min-h-[48px] px-4 py-3 rounded-xl bg-primary-container text-on-primary-container hover:bg-outline-variant font-label text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        {codeSent ? 'Resend' : 'Send Code'}
                      </button>
                    </div>

                    {codeSent && (
                      <p
                        className="font-label text-xs font-semibold text-primary mt-0.5"
                        role="status"
                      >
                        4-digit code sent to your email.
                      </p>
                    )}
                  </div>

                  {/* 4-Digit Verification Code */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="otp-1"
                      className="font-label text-xs font-semibold text-on-surface"
                    >
                      Verification code
                    </label>
                    <div
                      className="grid grid-cols-4 gap-2.5 sm:gap-3"
                      onPaste={handleOtpPaste}
                    >
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          id={`otp-${index + 1}`}
                          ref={(el) => (otpRefs.current[index] = el)}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          required
                          aria-label={`Digit ${index + 1}`}
                          placeholder="•"
                          value={digit}
                          onChange={(e) =>
                            handleOtpChange(index, e.target.value)
                          }
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          className="w-full h-12 sm:h-14 text-center rounded-xl bg-surface border border-outline-variant text-on-surface font-headline text-xl font-bold tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                        />
                      ))}
                    </div>
                  </div>

                  {/* New Password */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="new-password"
                      className="font-label text-xs font-semibold text-on-surface"
                    >
                      New password
                    </label>
                    <div className="relative">
                      <input
                        id="new-password"
                        ref={passwordInputRef}
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        minLength={8}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="w-full min-h-[48px] pl-4 pr-12 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                      >
                        {showPassword ? (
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
                    Reset Password
                  </button>
                </form>
              ) : (
                /* Success Confirmation State */
                <div className="flex flex-col gap-5">
                  <div
                    className="rounded-xl bg-primary-container text-on-primary-container p-4 sm:p-5 flex items-start gap-3"
                    role="status"
                  >
                    <CheckCircle2
                      className="w-6 h-6 text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-1">
                      <p className="font-title text-base font-semibold text-primary">
                        Password updated
                      </p>
                      <p className="font-body text-sm text-on-primary-container text-pretty">
                        Your password has been reset. You can now log in with
                        your new password.
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/login"
                    className="w-full inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover transition-colors duration-150"
                  >
                    Continue to Log In
                  </Link>
                </div>
              )}

              {/* Bottom Log In Link */}
              <footer className="pt-4 border-t border-outline-variant text-center">
                <p className="font-body text-sm text-on-surface-variant">
                  Remembered your password?
                  <Link
                    to="/auth/login"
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

      {/* Subtle Mobile/Tablet Back Link Footer */}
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