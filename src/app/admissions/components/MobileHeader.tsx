import type { AppSession } from "../types/admissions.types";

interface MobileHeaderProps {
  session: AppSession;
  onBack?: () => void;
}

function getInitials(first: string, last: string): string {
  const f = first.trim()[0] ?? "";
  const l = last.trim()[0] ?? "";
  return (f + l).toUpperCase() || "?";
}

export function MobileHeader({ session, onBack }: MobileHeaderProps) {
  const hasProfile = !!session.firstName;
  const initials = hasProfile
    ? getInitials(session.firstName, session.lastName)
    : null;

  return (
    <header className="bg-[#1a1a1a] text-white h-14 flex items-center justify-between px-4 sticky top-0 z-30 flex-shrink-0">
      {/* Left: menu or back */}
      <button
        onClick={onBack}
        className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
      >
        {onBack ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {/* Center: branding */}
      <div className="flex items-center gap-0.5">
        <span className="text-[#F59E0B] font-bold text-base tracking-tight">CAMPUS</span>
        <span className="text-white font-light text-base tracking-tight">Portal</span>
      </div>

      {/* Right: bell or avatar */}
      {hasProfile ? (
        <div className="w-9 h-9 rounded-full bg-[#F59E0B] flex items-center justify-center text-xs font-bold text-white">
          {initials}
        </div>
      ) : (
        <button className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>
      )}
    </header>
  );
}
