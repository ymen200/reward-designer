export function Robot({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Robot" role="img">
    <path d="M24 6v6M21 6h6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <rect x="8" y="13" width="32" height="26" rx="9" fill="currentColor" />
    <rect x="13" y="18" width="22" height="12" rx="5" className="robot-face" />
    <path d="M18 23h2m8 0h2" className="robot-eyes" strokeWidth="3" strokeLinecap="round" />
    <path d="M20 34h8" className="robot-mouth" strokeWidth="2" strokeLinecap="round" />
    <path d="M5 23v7m38-7v7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>;
}