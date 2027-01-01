'use client'

import { useEffect } from 'react'

export default function SwRegister() {
  useEffect(() => {
    // 声のキーホルダー（koe.marunostudio.com と /koe）では、おまもりタグの通知のしくみを入れない
    if (location.hostname.startsWith('koe.') || location.pathname.startsWith('/koe')) return
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch((err) => console.error('SW registration failed:', err))
    }
  }, [])

  return null
}
