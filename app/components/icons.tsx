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

export function CheckMarkIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4.5 12.3 9.3 17 19.5 6.5" />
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

export function UnlockIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.2" />
      <path d="M8 10.5V7.8a4 4 0 0 1 7.6-1.6" />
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

export function MailIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2.2" />
      <path d="m4 6.5 8 6.5 8-6.5" />
    </svg>
  )
}

export function InboxIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3.5 12.5h5l1.7 2.8h3.6l1.7-2.8h5" />
      <path d="M5.5 5.5h13l2 7v5a1.6 1.6 0 0 1-1.6 1.6H5.1A1.6 1.6 0 0 1 3.5 17.5v-5Z" />
    </svg>
  )
}

export function ClipboardIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="5" y="4.5" width="14" height="17" rx="2" />
      <path d="M9 4.5V3.8A1.8 1.8 0 0 1 10.8 2h2.4A1.8 1.8 0 0 1 15 3.8v.7" />
      <path d="M8.5 11h7" />
      <path d="M8.5 14.8h7" />
      <path d="M8.5 18.6h4.5" />
    </svg>
  )
}

export function QuestionIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.3 9.3a2.7 2.7 0 1 1 4 2.35c-.75.44-1.3.9-1.3 1.85v.4" />
      <circle cx="12" cy="17" r="0.15" fill="currentColor" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

export function BookIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 6.2c-1.6-1.2-3.8-1.7-6-1.7v13c2.2 0 4.4.5 6 1.7 1.6-1.2 3.8-1.7 6-1.7v-13c-2.2 0-4.4.5-6 1.7Z" />
      <path d="M12 6.2v13" />
    </svg>
  )
}

export function CoinIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v9" />
      <path d="M15.2 9.6a3 2 0 0 0-3.2-1.1c-1.7 0-3 .7-3 1.9 0 2.8 6 1.3 6 4 0 1.2-1.3 1.9-3 1.9a3.2 2.1 0 0 1-3.2-1.1" />
    </svg>
  )
}

export function ShieldIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.2 19.5 6v5.4c0 4.6-3.2 7.9-7.5 9.4-4.3-1.5-7.5-4.8-7.5-9.4V6Z" />
      <path d="M9 12.1l2.1 2.1 4-4.2" />
    </svg>
  )
}

export function GearIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3.5v2.3M12 18.2v2.3M20.5 12h-2.3M5.8 12H3.5M17.8 6.2l-1.6 1.6M7.8 16.2l-1.6 1.6M17.8 17.8l-1.6-1.6M7.8 7.8 6.2 6.2" />
    </svg>
  )
}

export function CameraIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 8.5A1.6 1.6 0 0 1 5.6 7h2l1-2h6.8l1 2h2A1.6 1.6 0 0 1 20 8.5v9A1.6 1.6 0 0 1 18.4 19H5.6A1.6 1.6 0 0 1 4 17.5Z" />
      <circle cx="12" cy="12.5" r="3.4" />
    </svg>
  )
}

export function UsersIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="9" cy="8.2" r="2.8" />
      <path d="M3.5 19c0-2.9 2.5-5 5.5-5s5.5 2.1 5.5 5" />
      <path d="M15.5 6.4a2.6 2.6 0 0 1 0 5" />
      <path d="M16 14.3c2.3.4 4 2.1 4 4.7" />
    </svg>
  )
}

export function SchoolIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3 21 7.5 12 12 3 7.5Z" />
      <path d="M6.5 9.8v5.4c0 1.6 2.5 2.8 5.5 2.8s5.5-1.2 5.5-2.8V9.8" />
      <path d="M20 8v6" />
    </svg>
  )
}

export function HospitalIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="4" y="4" width="16" height="17" rx="1.6" />
      <path d="M12 8.5v6M9 11.5h6" />
      <path d="M8.5 21v-3.5h7V21" />
    </svg>
  )
}

export function PillIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3.6" y="9.2" width="16.8" height="7.6" rx="3.8" transform="rotate(-35 12 12)" />
      <path d="M10.3 9.6 14 15.6" transform="rotate(0)" />
    </svg>
  )
}

export function SyringeIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="m20 4-2.3 2.3" />
      <path d="m16.3 7.7 1.4 1.4-9.2 9.2-3-1.4-1.4-3 9.2-9.2 1.4 1.4" />
      <path d="M13 5.3 18.7 11" />
      <path d="M4 20l1.8-4" />
    </svg>
  )
}

export function PinIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 21.5s7-6.4 7-11.8a7 7 0 0 0-14 0c0 5.4 7 11.8 7 11.8Z" />
      <circle cx="12" cy="9.7" r="2.4" />
    </svg>
  )
}

export function HouseIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 11.5 12 4l8 7.5" />
      <path d="M6 10v9.5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V10" />
    </svg>
  )
}

export function PersonIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20c0-3.6 3.1-6.2 7-6.2s7 2.6 7 6.2" />
    </svg>
  )
}

export function BriefcaseIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3.5" y="7.5" width="17" height="12" rx="1.8" />
      <path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5" />
      <path d="M3.5 12.5h17" />
    </svg>
  )
}

export function EditIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 20h16" />
      <path d="M14.5 4.5 19 9l-9.8 9.8-5 1.2 1.2-5Z" />
    </svg>
  )
}

export function TrashIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4.5 7h15" />
      <path d="M9 7V5.2A1.2 1.2 0 0 1 10.2 4h3.6A1.2 1.2 0 0 1 15 5.2V7" />
      <path d="M6.5 7 7.3 20a1.6 1.6 0 0 0 1.6 1.5h6.2a1.6 1.6 0 0 0 1.6-1.5L17.5 7" />
    </svg>
  )
}

export function LinkIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M9.5 14.5 14.5 9.5" />
      <path d="M11 6.8 13 4.8a3.6 3.6 0 0 1 5.1 5.1l-2 2" />
      <path d="M13 17.2l-2 2a3.6 3.6 0 0 1-5.1-5.1l2-2" />
    </svg>
  )
}

export function BellIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M6 10.5a6 6 0 0 1 12 0c0 4 1.5 5.2 1.5 5.2H4.5S6 14.5 6 10.5Z" />
      <path d="M10.3 19a1.8 1.8 0 0 0 3.4 0" />
    </svg>
  )
}

export function HeartIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 20.2s-7.5-4.6-9.7-9.4C.8 7.2 3 3.8 6.6 3.8c2 0 3.5 1 5.4 3.1 1.9-2.1 3.4-3.1 5.4-3.1 3.6 0 5.8 3.4 4.3 7-2.2 4.8-9.7 9.4-9.7 9.4Z" />
    </svg>
  )
}

export function CallIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  )
}

export function CalendarIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 9.8h17" />
      <path d="M8 3v3.6M16 3v3.6" />
    </svg>
  )
}

export function RefreshIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 12a8 8 0 0 1 13.7-5.7L20 8.5" />
      <path d="M20 4v4.5h-4.5" />
      <path d="M20 12a8 8 0 0 1-13.7 5.7L4 15.5" />
      <path d="M4 20v-4.5h4.5" />
    </svg>
  )
}

export function QrIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className} strokeWidth={1.6}>
      <rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="14" y="3.5" width="6.5" height="6.5" rx="1" />
      <rect x="3.5" y="14" width="6.5" height="6.5" rx="1" />
      <path d="M14 14h3v3h-3zM19.5 14v3M14 19.5h3M19.5 19.5v.01" />
    </svg>
  )
}

export function CardIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
      <path d="M2.5 9.5h19" />
      <path d="M6 14h4" />
    </svg>
  )
}
