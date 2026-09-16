type IconProps = { className?: string }

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function TagIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M11.7 3H6.5A2.5 2.5 0 0 0 4 5.5v5.2c0 .66.26 1.3.73 1.77l8.3 8.3a2.5 2.5 0 0 0 3.54 0l5.2-5.2a2.5 2.5 0 0 0 0-3.54l-8.3-8.3A2.5 2.5 0 0 0 11.7 3Z" />
      <circle cx="8.5" cy="8.5" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function KeyIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="8" cy="15" r="4.2" />
      <path d="M11 12.3 19.5 3.8" />
      <path d="M16.5 6.8l2.7 2.7" />
      <path d="M19 4.3l2.7 2.7" />
    </svg>
  )
}

export function NoteIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 19.5V17l10.5-10.5a1.6 1.6 0 0 1 2.3 0l1.7 1.7a1.6 1.6 0 0 1 0 2.3L8 21H4.5a.5.5 0 0 1-.5-.5Z" />
      <path d="M13 5.5 18.5 11" />
    </svg>
  )
}

export function PhoneIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="7" y="2.5" width="10" height="19" rx="2" />
      <path d="M11 18.5h2" />
    </svg>
  )
}

export function BulbIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M9 18.5h6" />
      <path d="M10 21.5h4" />
      <path d="M12 2.5a6.2 6.2 0 0 0-3.6 11.3c.7.5 1.1 1.3 1.1 2.2v.5h5v-.5c0-.9.4-1.7 1.1-2.2A6.2 6.2 0 0 0 12 2.5Z" />
    </svg>
  )
}

export function WarningIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.5 22 20.5H2Z" />
      <path d="M12 10v4.2" />
      <circle cx="12" cy="17.3" r="0.15" fill="currentColor" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

export function CheckIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.3 10.8 15 16 9.3" />
    </svg>
  )
}

export function LockIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.2" />
      <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
    </svg>
  )
}

export function ChatIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 12.2a7.9 7.9 0 1 1 3.4 6.5L4 20l1.3-3.3a7.9 7.9 0 0 1-1.3-4.5Z" />
    </svg>
  )
}

export function PrinterIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M7 8.5V3.5h10v5" />
      <rect x="3.5" y="8.5" width="17" height="8.2" rx="1.6" />
      <path d="M7 15.5h10v5H7Z" />
    </svg>
  )
}
