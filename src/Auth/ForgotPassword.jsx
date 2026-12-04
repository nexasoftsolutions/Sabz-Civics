import { Trees, KeyRound, Eye, EyeOff, CheckCircle2, ArrowLeft, ShieldCheck, MailCheck, Lock } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { supabase } from '../lib/supaBaseClient';
import { useRouteId } from '../hooks/useRouteId';


export default function ForgotPassword() {
  
  const OTP_LENGTH = 8;
  const id = useRouteId();
  const navigate = useNavigate();

  const [isResetSuccess, setIsResetSuccess] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [sentEmail, setSentEmail] = useState('');
  const [authError, setAuthError] = useState('');

  const otpRefs = useRef([]);
  const passwordInputRef = useRef(null);

  useEffect(() => {
    if (resendCooldown === 0) return undefined;

    const timeoutId = window.setTimeout(() => {
      setResendCooldown((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [resendCooldown]);

  useEffect(() => {
    if (!isResetSuccess) return undefined;

    const timeoutId = window.setTimeout(() => navigate('/'), 1500);
    return () => window.clearTimeout(timeoutId);
  }, [isResetSuccess, navigate]);

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    trigger,
    formState: { errors },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      email: '',
      otp: '',
      newPassword: '',
    },
  });

  const updatePasswordMutation = useMutation({
    mutationFn: async ({ password }) => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
    },
    onSuccess: () => {
      setIsResetSuccess(true);
      setAuthError('');
      setStatusMessage('');
    },
    onError: (error) => {
      setAuthError(error.message);
      setStatusMessage('');
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async ({ email, token }) => {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'recovery',
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setIsOtpVerified(true);
      setStatusMessage('Code verified. Saving your new password...');
      updatePasswordMutation.mutate({
        password: getValues('newPassword'),
      });
    },
    onError: (error) => setAuthError(error.message),
  });

  const sendCodeMutation = useMutation({
    mutationFn: async ({ email }) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
      return email;
    },
    onSuccess: (email) => {
      setSentEmail(email);
      setCodeSent(true);
      setIsOtpVerified(false);
      setValue('otp', '', { shouldValidate: true });
      setAuthError('');
      setStatusMessage(
        `If an account exists for this email, an ${OTP_LENGTH}-digit recovery code has been sent.`,
      );
      setResendCooldown(60);
      otpRefs.current[0]?.focus();
    },
    onError: (error) => setAuthError(error.message),
  });

  const isPending =
    sendCodeMutation.isPending ||
    verifyOtpMutation.isPending ||
    updatePasswordMutation.isPending;

  const handleSendCode = async () => {
    if (isPending || resendCooldown > 0) return;

    setAuthError('');
    setStatusMessage('');
    const isEmailValid = await trigger('email');
    if (!isEmailValid) return;

    sendCodeMutation.mutate({ email: getValues('email').trim() });
  };

  const handleOtpChange = (index, value, currentOtp, onChange) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length > 1) {
      if (digits.length > OTP_LENGTH) return;
      const pasted = digits.slice(0, OTP_LENGTH);
      onChange(pasted);
      if (pasted.length === OTP_LENGTH) {
        passwordInputRef.current?.focus();
      } else {
        otpRefs.current[pasted.length]?.focus();
      }
      return;
    }

    const digit = digits.slice(-1);
    const updatedOtp = currentOtp.split('');
    updatedOtp[index] = digit;
    onChange(updatedOtp.join(''));

    if (digit) {
      if (index < OTP_LENGTH - 1) {
        otpRefs.current[index + 1]?.focus();
      } else {
        passwordInputRef.current?.focus();
      }
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !getValues('otp')[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '');

    if (pasted.length !== OTP_LENGTH || !/^\d+$/.test(pasted)) return;

    setValue('otp', pasted, { shouldDirty: true, shouldValidate: true });
    passwordInputRef.current?.focus();
  };

  const handleResetSubmit = ({ otp, newPassword }) => {
    setAuthError('');
    setStatusMessage('');

    if (!sentEmail) {
      setAuthError(
        'Send a recovery code to your email before resetting your password.',
      );
      return;
    }
    if (isOtpVerified) {
      updatePasswordMutation.mutate({ password: newPassword });
      return;
    }
    verifyOtpMutation.mutate({ email: sentEmail, token: otp });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface antialiased">
      <header className="lg:hidden sticky top-0 z-20 bg-surface-lowest/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            to={`/auth/login/${id}`}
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
                      1. Request 8-Digit Code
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
                      Enter or paste the 8-digit recovery code sent to you.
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
                    Enter your email to receive an 8-digit code, then set your
                    new password.
                  </p>
                </div>
              </header>

              {!isResetSuccess ? (
                <form
                  onSubmit={handleSubmit(handleResetSubmit)}
                  className="flex flex-col gap-5"
                >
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
                        readOnly={codeSent}
                        {...register('email', {
                          required: 'Please enter your email address.',
                          pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: 'Enter a valid email address.',
                          },
                        })}
                        placeholder="ayesha.khan@example.com"
                        className="w-full min-h-12 px-3.5 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                      />
                      <button
                        type="button"
                        onClick={handleSendCode}
                        disabled={isPending || resendCooldown > 0}
                        className="min-h-12 px-4 py-3 rounded-xl bg-primary-container text-on-primary-container hover:bg-outline-variant hover:cursor-pointer font-label text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {sendCodeMutation.isPending
                          ? 'Sending...'
                          : resendCooldown > 0
                            ? `Resend in ${resendCooldown}s`
                            : codeSent
                            ? 'Resend Code'
                            : 'Send Code'}
                      </button>
                    </div>

                    {errors.email && (
                      <p className="font-body text-xs text-red-600" role="alert">
                        {errors.email.message}
                      </p>
                    )}
                    {codeSent && !isOtpVerified && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => {
                          setCodeSent(false);
                          setSentEmail('');
                          setIsOtpVerified(false);
                          setValue('otp', '');
                          setStatusMessage('');
                          setAuthError('');
                        }}
                        className="self-start font-label text-xs font-semibold text-primary hover:underline disabled:opacity-50"
                      >
                        Use a different email
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="otp-1"
                      className="font-label text-xs font-semibold text-on-surface"
                    >
                      Verification code
                    </label>
                    <div
                      className="grid grid-cols-8 gap-1.5 sm:gap-2"
                      onPaste={handleOtpPaste}
                    >
                      <Controller
                        name="otp"
                        control={control}
                        rules={{
                          required: 'Enter the 8-digit recovery code.',
                          validate: (value) =>
                            (value.length === OTP_LENGTH && /^\d+$/.test(value)) ||
                            'Enter all 8 digits.',
                        }}
                        render={({ field }) =>
                          Array.from({ length: OTP_LENGTH }, (_, index) => (
                            <input
                              key={index}
                              id={`otp-${index + 1}`}
                              ref={(element) => {
                                otpRefs.current[index] = element;
                                if (index === 0) field.ref(element);
                              }}
                              type="text"
                              inputMode="numeric"
                              autoComplete={index === 0 ? 'one-time-code' : 'off'}
                              maxLength={1}
                              disabled={!codeSent || isOtpVerified || isPending}
                              aria-label={`Digit ${index + 1}`}
                              placeholder="•"
                              value={field.value[index] || ''}
                              onChange={(event) =>
                                handleOtpChange(
                                  index,
                                  event.target.value,
                                  field.value,
                                  field.onChange,
                                )
                              }
                              onBlur={field.onBlur}
                              onKeyDown={(event) =>
                                handleOtpKeyDown(index, event)
                              }
                              className="w-full h-12 sm:h-14 text-center rounded-xl bg-surface border border-outline-variant text-on-surface font-headline text-xl font-bold tabular-nums placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors disabled:opacity-50"
                            />
                          ))
                        }
                      />
                    </div>
                    {errors.otp && (
                      <p className="font-body text-xs text-red-600" role="alert">
                        {errors.otp.message}
                      </p>
                    )}
                  </div>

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
                        disabled={!codeSent || isPending}
                        {...register('newPassword', {
                          required: 'Please enter a new password.',
                          minLength: {
                            value: 8,
                            message: 'Password must be at least 8 characters.',
                          },
                        })}
                        placeholder="At least 8 characters"
                        className="w-full min-h-12 pl-4 pr-12 py-3 rounded-xl bg-surface border border-outline-variant text-on-surface font-body text-sm placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors disabled:opacity-50"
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
                    {errors.newPassword && (
                      <p className="font-body text-xs text-red-600" role="alert">
                        {errors.newPassword.message}
                      </p>
                    )}
                  </div>

                  {authError && (
                    <p className="font-body text-sm text-red-600" role="alert">
                      {authError}
                    </p>
                  )}
                  {statusMessage && (
                    <p
                      className="font-body text-sm text-primary"
                      role="status"
                    >
                      {statusMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={!codeSent || isPending}
                    className="mt-1 w-full inline-flex items-center justify-center min-h-12 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-[0_4px_20px_rgba(0,0,0,0.05)] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {verifyOtpMutation.isPending
                      ? 'Verifying code...'
                      : updatePasswordMutation.isPending
                        ? 'Updating password...'
                        : 'Reset Password'}
                  </button>
                </form>
              ) : (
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
                        Your password has been reset. Continue to your account.
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/"
                    className="w-full inline-flex items-center justify-center min-h-12 px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-[15px] font-semibold hover:bg-primary-hover transition-colors duration-150"
                  >
                    Continue to Homepage
                  </Link>
                </div>
              )}

              <footer className="pt-4 border-t border-outline-variant text-center">
                <p className="font-body text-sm text-on-surface-variant">
                  Remembered your password?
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