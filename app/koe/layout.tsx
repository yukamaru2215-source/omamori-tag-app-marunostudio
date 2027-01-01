import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '声のキーホルダー｜marunostudio',
  description: 'かざすと、あの日の声が流れるキーホルダー',
  robots: { index: false, follow: false },
}

export default function KoeLayout({ children }: { children: React.ReactNode }) {
  return children
}
