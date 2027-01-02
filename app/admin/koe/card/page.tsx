'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

// 声のキーホルダーの封入カード（A4に8枚）。ひみつの番号が入るので、1枚ずつキーホルダーとペアにする

const CARDS_PER_PAGE = 8

type Row = { id: string; pin: string }

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

function Card({ row, siteUrl }: { row: Row; siteUrl: string }) {
  const url = `${siteUrl}/${row.id}`
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=2&data=${encodeURIComponent(url)}`
  return (
    <div className="w-[105mm] h-[74.25mm] p-[5mm] border border-dashed border-gray-300 bg-[#FBF6EC] text-[#3B2E22] flex flex-col overflow-hidden" style={{ breakInside: 'avoid' }}>
      <div className="flex items-baseline justify-between">
        <div className="text-[13px] font-black" style={{ fontFamily: 'var(--font-zen-maru), sans-serif' }}>声のキーホルダー</div>
        <div className="text-[7px] font-bold text-[#7A6652]">marunostudio</div>
      </div>
      <div className="text-[7px] text-[#7A6652] mt-[1mm]">かざすと、あの日の声が流れます</div>

      <div className="mt-[3mm] flex flex-col gap-[1.2mm] text-[7.5px] leading-snug">
        <div><span className="font-black text-[#D9744A]">①</span> スマホをキーホルダーにかざす（かざせないときは右のQR）</div>
        <div><span className="font-black text-[#D9744A]">②</span> その場で声を録音して、ことばを書く</div>
        <div><span className="font-black text-[#D9744A]">③</span> 下の「ひみつの番号」を入れて登録</div>
      </div>

      <div className="mt-[2mm] rounded-sm bg-white/70 border border-[#E2D4BD] px-[2mm] py-[1mm] text-[6.8px] leading-snug">
        <div><span className="font-black text-[#D9744A]">かざす場所</span>　iPhone：背面の上のほう（カメラのあたり）／Android：背面のまん中〜上のほう（NFCマークがあればそこ）</div>
        <div>2〜3秒そのまま近づけてね。開かないときは、少しずらすか、QRコードからどうぞ。Androidは「NFC」をオンに。</div>
      </div>

      <div className="mt-auto flex items-end gap-[3mm]">
        <div className="flex-1">
          <div className="text-[7px] font-bold text-[#7A6652]">ひみつの番号</div>
          <div className="text-[22px] font-black tracking-[0.18em] font-mono leading-none mt-[1mm]">{row.pin}</div>
          <div className="text-[6px] text-[#7A6652] mt-[1.5mm] leading-snug">
            声を消して登録しなおすときにも使います。<br />このカードは、とっておいてください。
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="QR" width={60} height={60} className="rounded-sm border border-[#E2D4BD] bg-white flex-shrink-0" />
      </div>
    </div>
  )
}

function CardSheet() {
  const router = useRouter()
  const params = useSearchParams()
  const ids = params.get('ids') ?? ''
  const [rows, setRows] = useState<Row[] | null>(null)
  const [error, setError] = useState('')
  const siteUrl = process.env.NEXT_PUBLIC_KOE_URL || (typeof window !== 'undefined' ? `${window.location.origin}/koe` : '')

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/login'); return }
      if (session.user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) { router.push('/'); return }
      if (!ids) { setError('印刷するキーホルダーが選ばれていません（管理者画面の「カード」から開いてください）'); return }
      const res = await fetch(`/api/admin/koe?ids=${encodeURIComponent(ids)}`, { headers: { Authorization: `Bearer ${session.access_token}` } })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) { setError(json.error ?? '読み込めませんでした'); return }
      const order = ids.split(',')
      const list = (json.tags as Row[]).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
      setRows(list)
    }
    load()
  }, [ids])

  if (error) return <div className="p-6 text-sm">{error}</div>
  if (!rows) return <div className="p-6 text-sm text-gray-500">読み込み中…</div>

  return (
    <div className="bg-gray-100 min-h-screen print:bg-white">
      <div className="print:hidden p-4 flex items-center gap-3">
        <button onClick={() => window.print()} className="bg-[#1A6640] text-white px-4 py-2 rounded-xl font-bold text-sm">🖨 印刷する</button>
        <div className="text-xs text-gray-600">{rows.length}枚（A4に8枚ずつ）。点線で切って、同じ番号のキーホルダーと一緒に入れてください。</div>
      </div>
      {chunk(rows, CARDS_PER_PAGE).map((page, i) => (
        <div key={i} className="w-[210mm] h-[297mm] mx-auto bg-white grid grid-cols-2 grid-rows-4 print:break-after-page">
          {page.map((r) => <Card key={r.id} row={r} siteUrl={siteUrl} />)}
        </div>
      ))}
      <style>{`@page { size: A4; margin: 0 } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact } }`}</style>
    </div>
  )
}

export default function KoeCardPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm">読み込み中…</div>}>
      <CardSheet />
    </Suspense>
  )
}
