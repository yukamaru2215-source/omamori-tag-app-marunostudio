// koe.marunostudio.com のトップ（アドレスだけで開いたとき）
export default function KoeTop() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center" style={{ background: '#FBF6EC', color: '#3B2E22' }}>
      <div className="text-xs font-bold tracking-wide mb-6" style={{ color: '#7A6652' }}>marunostudio</div>
      <div className="text-3xl mb-4" style={{ fontFamily: 'var(--font-zen-maru), sans-serif', fontWeight: 900 }}>声のキーホルダー</div>
      <div className="text-sm leading-relaxed" style={{ color: '#7A6652' }}>
        キーホルダーにスマホをかざすと、<br />そのキーホルダーの声のページが開きます。
      </div>
    </main>
  )
}
