import { LogOut, Mail, UserRound } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function ProfileMenu({
  isOpen,
  name,
  email,
  isLoggingOut,
  error,
  onClose,
  onLogout,
}) {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isLoggingOut) onClose();
    };
    const handlePointerDown = (event) => {
      if (!menuRef.current?.contains(event.target) && !isLoggingOut) onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isLoggingOut, isOpen, onClose]);

  if (!isOpen) return null;

  const displayName = name?.trim() || 'Sabz Civic member';

  return (
    <section
      ref={menuRef}
      id="profile-menu"
      aria-label="Profile menu"
      className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-outline-variant bg-surface-lowest p-4 text-on-surface shadow-xl"
    >
      <div className="mb-3 border-b border-outline-variant pb-3">
        <p className="mb-2 font-label text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
          Signed in as
        </p>
        <p className="flex items-start gap-2 font-label text-sm font-semibold">
          <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="wrap-break">{displayName}</span>
        </p>
        <p className="mt-2 flex items-start gap-2 font-body text-sm text-on-surface-variant">
          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="break-all">{email || 'Email not available'}</span>
        </p>
      </div>

      {error && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={onLogout}
        disabled={isLoggingOut}
        className="inline-flex hover:cursor-pointer min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 font-label text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        {isLoggingOut ? 'Logging out...' : 'Log out'}
      </button>
    </section>
  );
}
