'use client'

import { use, useEffect, useRef, useState } from 'react'

// 声のキーホルダー：かざしたときに開くページ
// 声が入っていれば流し、まだなら、お客さんがその場で登録する

type Loaded =
  | { state: 'loading' }
  | { state: 'notfound' }
  | { state: 'error' }
  | { state: 'empty' }
  | { state: 'ready'; words: string; realWords: string | null; recordedMonth: string | null; audioUrl: string | null }

type Step = 'intro' | 'record' | 'words' | 'done'

const C = {
  bg: '#FBF6EC',
  ink: '#3B2E22',
  sub: '#7A6652',
  line: '#E2D4BD',
  accent: '#D9744A',
  accentDark: '#B8532C',
  soft: '#F6E2C8',
}

const MAX_SEC = 30

function monthLabel(m: string | null) {
  if (!m) return ''
  const [y, mo] = m.split('-')
  return `${y}年${Number(mo)}月に 録音`
}

function thisMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function Shell({ children, step }: { children: React.ReactNode; step?: string }) {
  return (
    <main className="min-h-screen flex flex-col" style={{ background: C.bg, color: C.ink }}>
      <div className="max-w-md w-full mx-auto px-5 pt-5 pb-10 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="text-xs font-bold tracking-wide" style={{ color: C.sub }}>marunostudio</div>
          {step && <div className="text-xs font-bold" style={{ color: C.sub }}>{step}</div>}
        </div>
        {children}
      </div>
    </main>
  )
}

function Big({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="text-center whitespace-pre-wrap break-words leading-tight"
      style={{ fontFamily: 'var(--font-zen-maru), sans-serif', fontWeight: 900, fontSize: 'clamp(34px, 11vw, 54px)', color: C.ink }}
    >
      {children}
    </div>
  )
}

function Button({ children, onClick, disabled, kind = 'main' }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; kind?: 'main' | 'sub' | 'danger' }) {
  const style =
    kind === 'main'
      ? { background: C.accent, color: '#fff' }
      : kind === 'danger'
        ? { background: C.accentDark, color: '#fff' }
        : { background: '#fff', color: C.ink, border: `1.5px solid ${C.line}` }
  return (
    <button onClick={onClick} disabled={disabled} className="w-full py-4 rounded-2xl font-bold text-base disabled:opacity-40" style={style}>
      {children}
    </button>
  )
}

function Field({ label, children, note }: { label: string; children: React.ReactNode; note?: string }) {
  return (
    <label className="block mb-4">
      <div className="text-sm font-bold mb-1.5">{label}</div>
      {children}
      {note && <div className="text-xs mt-1.5 leading-relaxed" style={{ color: C.sub }}>{note}</div>}
    </label>
  )
}

const inputClass = 'w-full rounded-xl px-4 py-3 text-base outline-none bg-white'
const inputStyle = { border: `1.5px solid ${C.line}`, color: C.ink }

export default function KoePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' })

  async function load() {
    try {
      const res = await fetch(`/api/koe/${encodeURIComponent(id)}`, { cache: 'no-store' })
      if (res.status === 404) { setLoaded({ state: 'notfound' }); return }
      const json = await res.json()
      setLoaded(json)
    } catch {
      setLoaded({ state: 'error' })
    }
  }

  useEffect(() => { load() }, [id])

  if (loaded.state === 'loading') {
    return <Shell><div className="flex-1 flex items-center justify-center text-sm" style={{ color: C.sub }}>読み込み中…</div></Shell>
  }
  if (loaded.state === 'notfound') {
    return (
      <Shell>
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
          <div className="font-bold text-lg">このキーホルダーは見つかりません</div>
          <div className="text-sm leading-relaxed" style={{ color: C.sub }}>お手数ですが、marunostudioの公式LINEにご連絡ください。</div>
        </div>
      </Shell>
    )
  }
  if (loaded.state === 'error') {
    return (
      <Shell>
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
          <div className="font-bold">つながりませんでした</div>
          <div className="w-full"><Button onClick={() => { setLoaded({ state: 'loading' }); load() }}>もう一度読み込む</Button></div>
        </div>
      </Shell>
    )
  }
  if (loaded.state === 'ready') return <Player id={id} data={loaded} onDeleted={() => setLoaded({ state: 'empty' })} />
  return <Register id={id} onDone={load} />
}

/* ───────── 声を流す ───────── */

function Player({ id, data, onDeleted }: { id: string; data: Extract<Loaded, { state: 'ready' }>; onDeleted: () => void }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [askDelete, setAskDelete] = useState(false)

  useEffect(() => {
    // 流せるブラウザでは、開いたらすぐ流す（止められたらボタンで）
    audioRef.current?.play().catch(() => {})
  }, [])

  function toggle() {
    const a = audioRef.current
    if (!a) return
    if (a.paused) { a.currentTime = 0; a.play().catch(() => {}) } else a.pause()
  }

  return (
    <Shell>
      <div className="flex-1 flex flex-col items-center justify-center gap-5 py-6">
        <Big>{data.words}</Big>
        {data.realWords && <div className="text-base text-center" style={{ color: C.sub }}>（{data.realWords}）</div>}
        {data.recordedMonth && <div className="text-sm" style={{ color: C.sub }}>{monthLabel(data.recordedMonth)}</div>}

        {data.audioUrl ? (
          <>
            <audio ref={audioRef} src={data.audioUrl} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
            <button
              onClick={toggle}
              aria-label={playing ? 'とめる' : '声をきく'}
              className="mt-4 w-24 h-24 rounded-full flex items-center justify-center shadow-md"
              style={{ background: C.accent }}
            >
              {playing ? (
                <svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></svg>
              ) : (
                <svg width="38" height="38" viewBox="0 0 24 24" fill="#fff"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
              )}
            </button>
            <div className="text-sm font-bold" style={{ color: C.sub }}>{playing ? '再生中' : 'タップして声をきく'}</div>
          </>
        ) : (
          <div className="text-sm" style={{ color: C.sub }}>声を読み込めませんでした。ページを開きなおしてください。</div>
        )}
      </div>

      <button onClick={() => setAskDelete(true)} className="text-xs underline mx-auto" style={{ color: C.sub }}>
        声を消して、はじめから登録しなおす
      </button>

      {askDelete && <DeleteSheet id={id} onClose={() => setAskDelete(false)} onDeleted={onDeleted} />}
    </Shell>
  )
}

function DeleteSheet({ id, onClose, onDeleted }: { id: string; onClose: () => void; onDeleted: () => void }) {
  const [typed, setTyped] = useState('')
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function doDelete() {
    setBusy(true); setError('')
    try {
      const res = await fetch(`/api/koe/${encodeURIComponent(id)}/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) { setError(json.error ?? '消せませんでした'); setBusy(false); return }
      onDeleted()
    } catch {
      setError('つながりませんでした。もう一度お試しください'); setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(59,46,34,0.45)' }} onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl p-6 pb-8" style={{ background: C.bg, color: C.ink }} onClick={(e) => e.stopPropagation()}>
        <div className="font-bold text-lg mb-2">声を消しますか？</div>
        <div className="text-sm leading-relaxed mb-2">消すと、キーホルダーをかざしても声が流れなくなり、新しく登録できるようになります。</div>
        <div className="text-sm leading-relaxed mb-4" style={{ color: C.sub }}>まちがえて消したときは、30日以内なら元に戻せます。marunostudioの公式LINEにご連絡ください。</div>
        <Field label="カードのひみつの番号（6けた）">
          <input value={pin} onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))} inputMode="numeric" autoComplete="off" className={inputClass} style={inputStyle} placeholder="000000" />
        </Field>
        <Field label="消すときは「けす」と入力してください">
          <input value={typed} onChange={(e) => setTyped(e.target.value)} className={inputClass} style={inputStyle} />
        </Field>
        {error && <div className="text-sm mb-3" style={{ color: C.accentDark }}>{error}</div>}
        <div className="flex flex-col gap-2">
          <Button kind="danger" onClick={doDelete} disabled={busy || typed.trim() !== 'けす' || pin.length !== 6}>{busy ? '消しています…' : '声を消す'}</Button>
          <Button kind="sub" onClick={onClose}>やめる</Button>
        </div>
      </div>
    </div>
  )
}

/* ───────── 声を登録する ───────── */

function pickMime() {
  if (typeof MediaRecorder === 'undefined') return ''
  for (const t of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg']) {
    if (MediaRecorder.isTypeSupported(t)) return t
  }
  return ''
}

// 選んだ音のファイルを、ひとつの声（モノラル・22kHz・最大30秒）のWAVに直す
async function toWav(file: Blob): Promise<Blob> {
  const AC: typeof AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ctx = new AC()
  let decoded: AudioBuffer
  try {
    const data = await file.arrayBuffer()
    decoded = await new Promise<AudioBuffer>((resolve, reject) => {
      const p = ctx.decodeAudioData(data, resolve, reject)
      if (p && typeof p.then === 'function') p.then(resolve, reject)
    })
  } finally {
    ctx.close?.()
  }
  const rate = 22050
  const len = Math.min(Math.ceil(decoded.duration * rate), MAX_SEC * rate)
  if (len <= 0) throw new Error('empty')
  const off = new OfflineAudioContext(1, len, rate)
  const src = off.createBufferSource()
  src.buffer = decoded
  src.connect(off.destination)
  src.start()
  const out = await off.startRendering()
  const pcm = out.getChannelData(0)
  const buf = new ArrayBuffer(44 + pcm.length * 2)
  const v = new DataView(buf)
  const w = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)) }
  w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ')
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true)
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, pcm.length * 2, true)
  for (let i = 0; i < pcm.length; i++) {
    const x = Math.max(-1, Math.min(1, pcm[i]))
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true)
  }
  return new Blob([buf], { type: 'audio/wav' })
}

function Register({ id, onDone }: { id: string; onDone: () => void }) {
  const [step, setStep] = useState<Step>('intro')
  const [audio, setAudio] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [words, setWords] = useState('')
  const [realWords, setRealWords] = useState('')
  const [month, setMonth] = useState(thisMonth())
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function setVoice(b: Blob | null) {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudio(b)
    setAudioUrl(b ? URL.createObjectURL(b) : null)
  }

  async function submit() {
    if (!audio) return
    setBusy(true); setError('')
    const fd = new FormData()
    fd.append('pin', pin)
    fd.append('words', words)
    fd.append('realWords', realWords)
    fd.append('month', month)
    const name = audio instanceof File ? audio.name : 'voice'
    fd.append('audio', audio, name)
    try {
      const res = await fetch(`/api/koe/${encodeURIComponent(id)}/register`, { method: 'POST', body: fd })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) { setError(json.error ?? '登録できませんでした'); setBusy(false); return }
      setStep('done')
    } catch {
      setError('つながりませんでした。もう一度お試しください')
    }
    setBusy(false)
  }

  if (step === 'intro') {
    return (
      <Shell step="声の登録">
        <div className="flex-1 flex flex-col justify-center">
          <div className="text-2xl font-black leading-snug mb-4">このキーホルダーに<br />声を入れましょう</div>
          <div className="text-base leading-relaxed mb-8" style={{ color: C.sub }}>
            残したい言い間違いや、今だけの声を、1つ登録できます。次からは、かざすとその声が流れます。
          </div>
          <Button onClick={() => setStep('record')}>声を登録する</Button>
          <div className="text-xs text-center mt-3" style={{ color: C.sub }}>登録に、名前やメールアドレスはいりません。カードのひみつの番号だけ使います</div>
        </div>
      </Shell>
    )
  }

  if (step === 'record') {
    return (
      <Shell step="1 / 2">
        <div className="text-xl font-black mb-1">声を入れる</div>
        <div className="text-sm mb-6" style={{ color: C.sub }}>その場で録るか、ボイスメモから選んでください</div>
        <Recorder audioUrl={audioUrl} onVoice={setVoice} />
        <div className="mt-auto pt-6">
          <Button onClick={() => setStep('words')} disabled={!audio}>次へ</Button>
        </div>
      </Shell>
    )
  }

  if (step === 'words') {
    const ok = words.trim().length > 0 && pin.length === 6
    return (
      <Shell step="2 / 2">
        <div className="text-xl font-black mb-1">ことばを書く</div>
        <div className="text-sm mb-6" style={{ color: C.sub }}>ページに大きく出る言葉です</div>
        <Field label="言い間違いのことば">
          <textarea value={words} onChange={(e) => setWords(e.target.value.slice(0, 40))} rows={2} className={inputClass} style={inputStyle} placeholder="あけまして ありがとう ございました" />
        </Field>
        <Field label="ほんとうのことば（なくてもOK）">
          <input value={realWords} onChange={(e) => setRealWords(e.target.value.slice(0, 60))} className={inputClass} style={inputStyle} placeholder="あけまして おめでとうございます" />
        </Field>
        <Field label="録音した日">
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className={inputClass} style={inputStyle} />
        </Field>
        <Field label="カードのひみつの番号（6けた）" note="キーホルダーと一緒に入っているカードに書いてあります。声を消すときにも使うので、カードはとっておいてください。">
          <input value={pin} onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))} inputMode="numeric" autoComplete="off" className={inputClass} style={inputStyle} placeholder="000000" />
        </Field>
        <div className="text-xs leading-relaxed rounded-xl p-3 mb-5" style={{ background: C.soft }}>
          お子さんの名前は入れないでください。キーホルダーをかざした人は、だれでもこのページを見られます。
        </div>
        {error && <div className="text-sm mb-3" style={{ color: C.accentDark }}>{error}</div>}
        <div className="flex flex-col gap-2">
          <Button onClick={submit} disabled={!ok || busy}>{busy ? '登録しています…' : 'この内容で登録する'}</Button>
          <Button kind="sub" onClick={() => setStep('record')}>← 声を録りなおす</Button>
        </div>
      </Shell>
    )
  }

  // done
  return (
    <Shell>
      <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
        <div className="text-sm font-bold px-3 py-1 rounded-full" style={{ background: C.soft, color: C.accentDark }}>登録できました</div>
        <Big>{words}</Big>
        {realWords && <div style={{ color: C.sub }}>（{realWords}）</div>}
        {month && <div className="text-sm" style={{ color: C.sub }}>{monthLabel(month)}</div>}
        {audioUrl && <audio src={audioUrl} controls className="w-full mt-2" />}
        <div className="text-sm leading-relaxed mt-2" style={{ color: C.sub }}>次からは、キーホルダーをかざすとこのページが開きます。</div>
      </div>
      <Button onClick={onDone}>ページを見る</Button>
    </Shell>
  )
}

function Recorder({ audioUrl, onVoice }: { audioUrl: string | null; onVoice: (b: Blob | null) => void }) {
  const [recording, setRecording] = useState(false)
  const [sec, setSec] = useState(0)
  const [error, setError] = useState('')
  const recRef = useRef<MediaRecorder | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => { stop() }, [])

  async function start() {
    setError('')
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('このブラウザでは録音できません。「ボイスメモから選ぶ」をお使いください')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = pickMime()
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
      const chunks: BlobPart[] = []
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        const b = new Blob(chunks, { type: rec.mimeType || mime || 'audio/mp4' })
        if (b.size) onVoice(b)
      }
      rec.start()
      recRef.current = rec
      setRecording(true); setSec(0)
      const t0 = Date.now()
      timerRef.current = setInterval(() => {
        const s = Math.floor((Date.now() - t0) / 1000)
        setSec(s)
        if (s >= MAX_SEC) stop()
      }, 250)
    } catch {
      setError('マイクが使えませんでした。ブラウザの設定でマイクを許可するか、「ボイスメモから選ぶ」をお使いください')
    }
  }

  function stop() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop()
    recRef.current = null
    setRecording(false)
  }

  const [converting, setConverting] = useState(false)

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (f.size > 60 * 1024 * 1024) { setError('ファイルが大きすぎます。30秒くらいまでの声にしてください'); return }
    setError(''); setConverting(true)
    try {
      // ボイスメモ（.m4a / .qta など）は、どのスマホでも流せる形（WAV）に直してから使う
      onVoice(await toWav(f))
    } catch {
      setError('このファイルは読めませんでした。その場で録音するか、別の録音を選んでください')
    }
    setConverting(false)
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={recording ? stop : start}
        aria-label={recording ? '録音をとめる' : '録音する'}
        className="w-28 h-28 rounded-full flex items-center justify-center shadow-md"
        style={{ background: recording ? C.accentDark : C.accent }}
      >
        {recording ? (
          <svg width="36" height="36" viewBox="0 0 24 24" fill="#fff"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
        ) : (
          <svg width="40" height="40" viewBox="0 0 24 24" fill="#fff"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M6 11a6 6 0 0 0 12 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" /><path d="M12 17v3" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>
        )}
      </button>
      <div className="text-base font-bold">
        {recording ? `録音中… ${sec}秒 / ${MAX_SEC}秒` : audioUrl ? 'もう一度押すと、録りなおせます' : 'ボタンを押して録音'}
      </div>
      <div className="text-xs" style={{ color: C.sub }}>静かなところで、{MAX_SEC}秒まで</div>

      {audioUrl && !recording && <audio src={audioUrl} controls className="w-full" />}

      <input ref={fileRef} type="file" accept="audio/*,.m4a,.qta,.caf,.aac,.mp3,.wav,.mov,video/quicktime" className="hidden" onChange={onFile} />
      <button onClick={() => fileRef.current?.click()} disabled={recording || converting} className="text-sm font-bold underline disabled:opacity-40" style={{ color: C.accentDark }}>
        {converting ? '読み込んでいます…' : 'ボイスメモから選ぶ'}
      </button>
      <div className="text-xs text-center leading-relaxed" style={{ color: C.sub }}>
        iPhoneのボイスメモは、先に録音の「…」→「共有」→「"ファイル"に保存」をしてから選んでください。長いときは、はじめの30秒だけ入ります。
      </div>
      {error && <div className="text-sm text-center leading-relaxed" style={{ color: C.accentDark }}>{error}</div>}
    </div>
  )
}
