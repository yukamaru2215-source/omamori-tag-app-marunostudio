'use client'

import { use, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { ChildFull, DEFAULT_FIELD_VISIBILITY } from '@/lib/types'
import FontSizeToggle from '@/app/components/FontSizeToggle'
import {
  UsersIcon, EditIcon, HouseIcon, KeyIcon, LockIcon, CheckIcon, PinIcon, WarningIcon,
  BriefcaseIcon, ShieldIcon, CardIcon, SyringeIcon, HeartIcon, CheckMarkIcon, CalendarIcon,
  PillIcon, CallIcon, HospitalIcon, NoteIcon, SchoolIcon, TagIcon,
} from '@/app/components/icons'

export default function KidPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const router = useRouter()
  const [child, setChild] = useState<ChildFull | null>(null)
  const [nurseryPhone, setNurseryPhone] = useState<{ name: string; phone: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [notifyState, setNotifyState] = useState<'idle' | 'confirm' | 'sending' | 'done'>('idle')
  const [staffAuthed, setStaffAuthed] = useState(false)
  const [isLost, setIsLost] = useState(false)
  const [notifyMessage, setNotifyMessage] = useState('')
  const [parentId, setParentId] = useState<string | null>(null)
  const [authChecked, setAuthChecked] = useState(false)

  // ページ読み込み時に自動でリダイレクト先を保存＆認証チェック
  useEffect(() => {
  // localStorageに保存（タブをまたいでも共有される）
  localStorage.setItem('last_kid_page', `/kid/${slug}`)

  const raw = sessionStorage.getItem('staff_token')
  if (raw) {
    try {
      const { expiresAt, lockedSlug } = JSON.parse(raw)
      if (new Date(expiresAt) > new Date()) {
        if (!lockedSlug || lockedSlug === slug) {
          setStaffAuthed(true)
        }
      } else {
        sessionStorage.removeItem('staff_token')
      }
    } catch {}
  }
}, [slug])

  // 30分無操作で自動ログアウト（操作があるたびにexpiresAtも延長）
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const reset = () => {
      clearTimeout(timer)
      // アクティビティを検出するたびにセッション有効期限を延長
      try {
        const raw = sessionStorage.getItem('staff_token')
        if (raw) {
          const token = JSON.parse(raw)
          token.expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString()
          sessionStorage.setItem('staff_token', JSON.stringify(token))
        }
      } catch {}
      timer = setTimeout(() => {
        sessionStorage.removeItem('staff_token')
        setStaffAuthed(false)
      }, 30 * 60 * 1000)
    }
    window.addEventListener('touchstart', reset)
    window.addEventListener('mousemove', reset)
    reset()
    return () => {
      clearTimeout(timer)
      window.removeEventListener('touchstart', reset)
      window.removeEventListener('mousemove', reset)
    }
  }, [])

  // 保護者としてログイン済みかどうか（自分の子のタグなら編集導線を出す）
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setParentId(session?.user.id ?? null)
      setAuthChecked(true)
    })
  }, [])

  useEffect(() => {
    async function fetchChild() {
      const { data, error } = await supabase
        .from('children')
        .select('*, allergies(*), conditions(*), medications(*), emergency_contacts(*), doctors(*)')
        .eq('slug', slug)
        .single()
      if (!error && data) {
        setIsLost(data.is_lost ?? false)
        setChild(data)
        if (data.nursery_id) {
          const { data: nursery } = await supabase
            .from('nurseries')
            .select('name, phone')
            .eq('id', data.nursery_id)
            .single()
          if (nursery?.phone) setNurseryPhone({ name: nursery.name, phone: nursery.phone })
        }
      }
      setLoading(false)
    }
    fetchChild()
  }, [slug])

  async function sendNotify() {
    if (!child) return
    setNotifyState('sending')
    let lat = null, lng = null
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 3000 })
      )
      lat = pos.coords.latitude
      lng = pos.coords.longitude
    } catch {}
    const res = await fetch('/api/send-emergency', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ childId: child.id, lat, lng, message: notifyMessage.trim() || null }),
    })
    if (res.status === 429) {
      alert('通知は1分に1回のみ送信できます')
      setNotifyState('idle')
      return
    }
    setNotifyState('done')
  }

  function handleStaffLogout() {
    sessionStorage.removeItem('staff_token')
    setStaffAuthed(false)
  }

  if (loading) return (
    <main className="min-h-screen bg-[#F4F7F5] flex items-center justify-center">
      <div className="text-[#7A8E80]">読み込み中...</div>
    </main>
  )

  if (!child) return (
    <main className="min-h-screen bg-[#F4F7F5] flex items-center justify-center">
      <div className="text-[#7A8E80]">情報が見つかりません</div>
    </main>
  )

  const isOwner = parentId !== null && child.parent_id === parentId
  const subBtn = 'block w-full bg-white border border-[#E0EAE2] text-[#1A6640] py-3 rounded-xl font-bold text-sm text-center'

  // 保護者向け導線：本人なら編集へ、未ログインならログインへ
  const parentSection = !authChecked ? null : (
    <div className="bg-white rounded-2xl p-5 border border-[#E0EAE2] shadow-sm mb-4">
      <div className="text-xs font-black text-[#7A8E80] uppercase tracking-widest mb-2 flex items-center gap-1.5"><UsersIcon className="w-3.5 h-3.5" />保護者の方へ</div>
      {isOwner ? (
        <>
          <div className="text-sm text-[#7A8E80] mb-4 leading-relaxed">
            このタグはあなたのお子さまのものです。{isLost ? '無効化の解除や情報の修正' : '登録内容の修正'}はこちらから行えます。
          </div>
          <Link href={`/edit/${child.id}`} className="flex items-center justify-center gap-1.5 w-full bg-[#1A6640] text-white py-3 rounded-xl font-bold text-sm text-center mb-2">
            <EditIcon className="w-4 h-4" />この子の情報を編集する
          </Link>
          <Link href="/dashboard" className={`${subBtn} flex items-center justify-center gap-1.5`}><HouseIcon className="w-4 h-4" />マイページへ</Link>
        </>
      ) : parentId ? (
        <>
          <div className="text-sm text-[#7A8E80] mb-4 leading-relaxed">
            ログイン中のアカウントでは、このタグの情報は編集できません。
          </div>
          <Link href="/dashboard" className={`${subBtn} flex items-center justify-center gap-1.5`}><HouseIcon className="w-4 h-4" />マイページへ</Link>
        </>
      ) : (
        <>
          <div className="text-sm text-[#7A8E80] mb-4 leading-relaxed">
            このタグの持ち主の方は、ログインすると登録内容の確認・修正ができます。
          </div>
          <Link href="/login" className={`${subBtn} flex items-center justify-center gap-1.5`}><KeyIcon className="w-4 h-4" />保護者ログイン</Link>
        </>
      )}
    </div>
  )

  // 紛失モード：情報は非表示、発見者向けUI を表示
  if (isLost) return (
    <main className="min-h-screen bg-[#F4F7F5] flex items-center justify-center p-6">
      <div className="max-w-sm w-full">
        <div className="bg-white rounded-2xl p-6 border border-[#E0EAE2] shadow-sm text-center mb-4">
          <LockIcon className="w-11 h-11 mx-auto mb-4 text-[#1A6640]" />
          <div className="font-black text-xl text-[#0E1A12] mb-2">このタグは現在無効化されています</div>
          <div className="text-sm text-[#7A8E80] leading-relaxed">
            タグの持ち主によってアクセスが一時的に制限されています。
          </div>
        </div>

        {/* 発見者向けフロー */}
        <div className={`rounded-2xl p-5 border mb-4 ${notifyState === 'done' ? 'bg-[#E6F4EC] border-[#C2D4C6]' : 'bg-[#FDF5E4] border-[#E8C880]'}`}>
          {notifyState === 'done' ? (
            <div className="text-center">
              <CheckIcon className="w-9 h-9 mx-auto mb-2 text-[#1A6640]" />
              <div className="font-black text-[#1A6640]">保護者へ通知しました</div>
              <div className="text-sm text-[#7A8E80] mt-1">ご協力ありがとうございました</div>
            </div>
          ) : notifyState === 'confirm' ? (
            <div>
              <div className="text-sm font-bold text-[#926010] mb-3 text-center">保護者に「タグが発見された」と通知しますか？</div>
              <textarea
                value={notifyMessage}
                onChange={e => setNotifyMessage(e.target.value.slice(0, 100))}
                placeholder="状況を一言添えられます（任意・100文字まで）&#10;例：駅の改札前で拾いました"
                className="w-full border border-[#E0EAE2] rounded-xl px-4 py-3 text-sm outline-none resize-none mb-3 bg-white"
                rows={3}
              />
              <div className="text-right text-xs text-[#B0C0B8] mb-3">{notifyMessage.length}/100</div>
              <div className="flex gap-3">
                <button onClick={sendNotify} className="flex-1 bg-[#1A6640] text-white py-3 rounded-xl font-bold">送信する</button>
                <button onClick={() => setNotifyState('idle')} className="flex-1 bg-white text-[#7A8E80] py-3 rounded-xl font-bold border border-[#E0EAE2]">キャンセル</button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-sm font-bold text-[#926010] mb-1">このタグを発見しましたか？</div>
              <div className="text-xs text-[#7A8E80] mb-3">ボタンを押すと持ち主へ通知が届きます</div>
              <button onClick={() => setNotifyState('confirm')} disabled={notifyState === 'sending'} className="w-full flex items-center justify-center gap-1.5 bg-[#1A6640] text-white py-4 rounded-xl font-black text-base">
                <PinIcon className="w-4 h-4" />発見を保護者に知らせる
              </button>
              <div className="text-xs text-[#7A8E80] mt-2">個人情報は表示されません</div>
            </div>
          )}
        </div>

        {parentSection}
      </div>
    </main>
  )

  const hasSevere = child.allergies?.some(a => a.severity === '重篤')
  const vis = { ...DEFAULT_FIELD_VISIBILITY, ...(child.field_visibility ?? {}) }
  const hasLockedContent = Object.values(vis).some(v => v === 'locked')

  return (
    <main className="min-h-screen bg-[#F4F7F5]">
      {hasSevere && (
        <div className="bg-[#B83030] text-white text-center py-3 text-sm font-bold flex items-center justify-center gap-1.5">
          <WarningIcon className="w-4 h-4" />重篤なアレルギーがあります
        </div>
      )}

      <div className="max-w-md mx-auto p-4 pb-16">
        <div className="flex items-center gap-3 py-4 mb-2">
          <button onClick={() => router.back()} className="w-9 h-9 rounded-xl border border-[#E0EAE2] bg-white flex items-center justify-center text-[#7A8E80]">←</button>
          <div className="font-black text-xl text-[#0E1A12] flex-1">{child.display_name} の健康情報</div>
          <FontSizeToggle />
          {staffAuthed && (
            <button onClick={handleStaffLogout} className="text-xs bg-[#E6F4EC] text-[#1A6640] px-3 py-1 rounded-full font-bold border border-[#B8D9C8] flex items-center gap-1">
              <BriefcaseIcon className="w-3 h-3" />スタッフ認証済 ✕
            </button>
          )}
        </div>

        {/* プロフィール */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E0EAE2] mb-4 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#E6F4EC] flex items-center justify-center flex-shrink-0"><ShieldIcon className="w-8 h-8 text-[#1A6640]" /></div>
          <div>
            <div className="text-2xl font-black text-[#0E1A12]">{child.display_name}</div>
            {(vis.full_name === 'public' || staffAuthed) && child.kana && (
              <div className="text-xs text-[#7A8E80] mt-1">{child.kana}</div>
            )}
            {(vis.full_name === 'public' || staffAuthed) && child.full_name && (
              <div className="text-xs text-[#7A8E80] mt-1 flex items-center gap-1"><CardIcon className="w-3 h-3" />{child.full_name}</div>
            )}
            <div className="flex gap-2 mt-2 flex-wrap">
              <span className="text-xs bg-[#E6F4EC] text-[#1A6640] px-2 py-1 rounded-full font-bold">{child.age}</span>
              {child.blood_type && <span className="text-xs bg-[#EBF0FA] text-[#1A50A0] px-2 py-1 rounded-full font-bold">血液型 {child.blood_type}</span>}
              {child.has_epipen && <span className="text-xs bg-[#FCEAEA] text-[#B83030] px-2 py-1 rounded-full font-bold flex items-center gap-1"><SyringeIcon className="w-3 h-3" />エピペン所持</span>}
            </div>
          </div>
        </div>

        {/* アレルギー */}
        {(vis.allergies === 'public' || staffAuthed) && child.allergies && child.allergies.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0EAE2] mb-4 overflow-hidden">
            <div className="px-4 py-3 bg-[#FCEAEA] border-b border-[#E8AAAA]">
              <span className="text-xs font-black text-[#B83030] uppercase tracking-widest flex items-center gap-1.5"><WarningIcon className="w-3.5 h-3.5" />アレルギー情報</span>
            </div>
            {child.allergies.map((a, i) => (
              <div key={a.id} className={`p-4 ${i < child.allergies.length - 1 ? 'border-b border-[#E0EAE2]' : ''}`}>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-black text-[#0E1A12]">{a.name}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${a.severity === '重篤' ? 'bg-[#FCEAEA] text-[#B83030]' : a.severity === '中程度' ? 'bg-[#FDF5E4] text-[#926010]' : 'bg-[#E6F4EC] text-[#1A6640]'}`}>{a.severity}</span>
                </div>
                <div className="text-sm text-[#5A6E62]">{a.action}</div>
              </div>
            ))}
          </div>
        )}

        {/* 持病 */}
        {(vis.conditions === 'public' || staffAuthed) && child.conditions && child.conditions.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0EAE2] mb-4 overflow-hidden">
            <div className="px-4 py-3 bg-[#EBF0FA] border-b border-[#A0BCE8]">
              <span className="text-xs font-black text-[#1A50A0] uppercase tracking-widest flex items-center gap-1.5"><HeartIcon className="w-3.5 h-3.5" />持病・既往歴</span>
            </div>
            {child.conditions.map((c, i) => (
              <div key={c.id} className={`p-4 ${i < child.conditions.length - 1 ? 'border-b border-[#E0EAE2]' : ''}`}>
                <div className="font-bold text-[#0E1A12] mb-1">{c.name}</div>
                <div className="text-sm text-[#7A8E80]">{c.note}</div>
              </div>
            ))}
          </div>
        )}

        {/* エピペン */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#E0EAE2] mb-4 overflow-hidden">
          <div className="px-4 py-3 bg-[#FCEAEA] border-b border-[#E8AAAA]">
            <span className="text-xs font-black text-[#B83030] uppercase tracking-widest flex items-center gap-1.5"><SyringeIcon className="w-3.5 h-3.5" />エピペン</span>
          </div>
          <div className="p-4 flex items-center gap-3 flex-wrap">
            <span className={`font-bold px-4 py-2 rounded-xl ${child.has_epipen ? 'bg-[#FCEAEA] text-[#B83030]' : 'bg-[#F2F4F2] text-[#7A8E80]'}`}>
              {child.has_epipen ? <span className="flex items-center gap-1"><CheckMarkIcon className="w-3.5 h-3.5" />所持あり</span> : '所持なし'}
            </span>
            {(vis.epipen_location === 'public' || staffAuthed) && child.has_epipen && child.epipen_location && (
              <span className="text-sm text-[#7A8E80] flex items-center gap-1"><PinIcon className="w-3.5 h-3.5" />{child.epipen_location}</span>
            )}
          </div>
        </div>

        {/* 生年月日 */}
        {(vis.birthdate === 'public' || staffAuthed) && child.birthdate && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0EAE2] mb-4 overflow-hidden">
            <div className="px-4 py-3 bg-[#F4F7F5] border-b border-[#E0EAE2]">
              <span className="text-xs font-black text-[#5A6E62] uppercase tracking-widest flex items-center gap-1.5"><CalendarIcon className="w-3.5 h-3.5" />生年月日</span>
            </div>
            <div className="p-4 font-bold text-[#0E1A12]">
              {new Date(child.birthdate).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        )}

        {/* 持薬 */}
        {(vis.medications === 'public' || staffAuthed) && child.medications && child.medications.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0EAE2] mb-4 overflow-hidden">
            <div className="px-4 py-3 bg-[#FDF5E4] border-b border-[#E8C880]">
              <span className="text-xs font-black text-[#926010] uppercase tracking-widest flex items-center gap-1.5"><PillIcon className="w-3.5 h-3.5" />持薬・医療器具</span>
            </div>
            {child.medications.map((m, i) => (
              <div key={m.id} className={`p-4 ${i < child.medications.length - 1 ? 'border-b border-[#E0EAE2]' : ''}`}>
                <div className="font-bold text-[#0E1A12] mb-1">{m.name}</div>
                <div className="text-sm text-[#7A8E80] flex items-center gap-1"><PinIcon className="w-3.5 h-3.5" />{m.location}</div>
                <div className="text-sm text-[#7A8E80]">{m.dosage}</div>
              </div>
            ))}
          </div>
        )}

        {/* 緊急連絡先 */}
        {(vis.emergency_contacts === 'public' || staffAuthed) && child.emergency_contacts && child.emergency_contacts.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0EAE2] mb-4 overflow-hidden">
            <div className="px-4 py-3 bg-[#E6F4EC] border-b border-[#B8D9C8]">
              <span className="text-xs font-black text-[#1A6640] uppercase tracking-widest flex items-center gap-1.5"><CallIcon className="w-3.5 h-3.5" />緊急連絡先</span>
            </div>
            {child.emergency_contacts.map((c, i) => (
              <div key={c.id} className={`p-4 ${i < child.emergency_contacts.length - 1 ? 'border-b border-[#E0EAE2]' : ''}`}>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div className="font-bold text-[#0E1A12]">{c.label}</div>
                    <div className="text-xs text-[#7A8E80]">{c.relation}</div>
                  </div>
                  <a href={`tel:${c.phone.replace(/-/g, '')}`} className="flex items-center gap-1.5 bg-[#E6F4EC] text-[#1A6640] px-4 py-2 rounded-xl font-bold text-sm">
                    <CallIcon className="w-3.5 h-3.5" />電話をかける
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* かかりつけ医 */}
        {(vis.doctors === 'public' || staffAuthed) && child.doctors && child.doctors.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0EAE2] mb-4 overflow-hidden">
            <div className="px-4 py-3 bg-[#EBF0FA] border-b border-[#A0BCE8]">
              <span className="text-xs font-black text-[#1A50A0] uppercase tracking-widest flex items-center gap-1.5"><HospitalIcon className="w-3.5 h-3.5" />かかりつけ医</span>
            </div>
            {child.doctors.map((d, i) => (
              <div key={d.id} className={`p-4 ${i < child.doctors.length - 1 ? 'border-b border-[#E0EAE2]' : ''}`}>
                <div className="font-bold text-[#0E1A12] mb-1">{d.name}</div>
                <div className="text-sm text-[#7A8E80]">{d.address}</div>
                <div className="text-sm text-[#7A8E80]">{d.note}</div>
                {d.phone && (
                  <a href={`tel:${d.phone.replace(/-/g, '')}`} className="inline-flex items-center gap-1.5 mt-2 bg-[#EBF0FA] text-[#1A50A0] px-4 py-2 rounded-xl font-bold text-sm">
                    <CallIcon className="w-3.5 h-3.5" />{d.phone}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 備考 */}
        {(vis.note === 'public' || staffAuthed) && child.note && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0EAE2] mb-4 overflow-hidden">
            <div className="px-4 py-3 bg-[#F4F7F5] border-b border-[#E0EAE2]">
              <span className="text-xs font-black text-[#5A6E62] uppercase tracking-widest flex items-center gap-1.5"><NoteIcon className="w-3.5 h-3.5" />備考</span>
            </div>
            <div className="p-4 text-sm text-[#0E1A12] whitespace-pre-wrap">{child.note}</div>
          </div>
        )}

        {/* 施設の連絡先（全員に表示） */}
        {nurseryPhone && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0EAE2] mb-4 overflow-hidden">
            <div className="px-4 py-3 bg-[#E6F4EC] border-b border-[#B8D9C8]">
              <span className="text-xs font-black text-[#1A6640] uppercase tracking-widest flex items-center gap-1.5"><SchoolIcon className="w-3.5 h-3.5" />在籍施設</span>
            </div>
            <div className="p-4 flex items-center justify-between flex-wrap gap-2">
              <div className="text-xs text-[#7A8E80]">在籍している施設の連絡先です</div>
              <a href={`tel:${nurseryPhone.phone.replace(/-/g, '')}`} className="flex items-center gap-1.5 bg-[#E6F4EC] text-[#1A6640] px-4 py-2 rounded-xl font-bold text-sm">
                <CallIcon className="w-3.5 h-3.5" />{nurseryPhone.phone}
              </a>
            </div>
          </div>
        )}

        {/* スタッフ認証ボタン（未認証の場合） */}
        {!staffAuthed && child.nursery_id && hasLockedContent && (
          <div className="bg-white rounded-2xl p-5 border border-[#E0EAE2] shadow-sm mb-4">
            <div className="text-xs font-black text-[#7A8E80] uppercase tracking-widest mb-2 flex items-center gap-1.5"><BriefcaseIcon className="w-3.5 h-3.5" />スタッフの方へ</div>
            <div className="text-sm text-[#7A8E80] mb-4 leading-relaxed">
              緊急連絡先・持薬などの詳細情報を確認するには、スタッフ用NFCタグが必要です。
            </div>
            <div className="bg-[#E6F4EC] rounded-xl p-4 text-center border border-[#B8D9C8]">
              <TagIcon className="w-6 h-6 mx-auto mb-2 text-[#1A6640]" />
              <div className="font-bold text-[#1A6640] text-sm">スタッフ用NFCタグをスマホにかざしてください</div>
              <div className="text-xs text-[#7A8E80] mt-1">かざすとPIN入力画面が開きます</div>
            </div>
          </div>
        )}

        {/* 緊急通知 */}
        <div className={`rounded-2xl p-5 border mb-4 ${notifyState === 'done' ? 'bg-[#E6F4EC] border-[#C2D4C6]' : 'bg-[#FCEAEA] border-[#E8AAAA]'}`}>
          {notifyState === 'done' ? (
            <div className="text-center">
              <CheckIcon className="w-9 h-9 mx-auto mb-2 text-[#1A6640]" />
              <div className="font-black text-[#1A6640]">保護者へ通知しました</div>
              <div className="text-sm text-[#7A8E80] mt-1">ご協力ありがとうございました</div>
            </div>
          ) : notifyState === 'confirm' ? (
            <div>
              <div className="text-sm font-bold text-[#B83030] mb-3 text-center">本当に緊急通知を送りますか？</div>
              <textarea
                value={notifyMessage}
                onChange={e => setNotifyMessage(e.target.value.slice(0, 100))}
                placeholder="状況を一言添えられます（任意・100文字まで）&#10;例：公園で倒れているのを発見しました"
                className="w-full border border-[#E0EAE2] rounded-xl px-4 py-3 text-sm outline-none resize-none mb-3 bg-white"
                rows={3}
              />
              <div className="text-right text-xs text-[#B0C0B8] mb-3">{notifyMessage.length}/100</div>
              <div className="flex gap-3">
                <button onClick={sendNotify} className="flex-1 bg-[#B83030] text-white py-3 rounded-xl font-bold">送信する</button>
                <button onClick={() => setNotifyState('idle')} className="flex-1 bg-white text-[#7A8E80] py-3 rounded-xl font-bold border border-[#E0EAE2]">キャンセル</button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-sm font-bold text-[#B83030] mb-3">この子が危険な状況ですか？</div>
              <button onClick={() => setNotifyState('confirm')} disabled={notifyState === 'sending'} className="w-full flex items-center justify-center gap-2 bg-[#B83030] text-white py-4 rounded-xl font-black text-lg">
                <WarningIcon className="w-5 h-5" />緊急通知を保護者に送る
              </button>
              <div className="text-xs text-[#7A8E80] mt-2">電話番号など個人情報は表示されません</div>
            </div>
          )}
        </div>

        {parentSection}

        <div className="bg-[#F4F7F5] rounded-xl p-3 border border-[#E0EAE2] mb-4 text-xs text-[#7A8E80] leading-relaxed space-y-1">
          <p className="font-bold text-[#5A6E62]">ご利用にあたって</p>
          <p>・本アプリはサブの「おまもり」として活用するものです。緊急時は自己判断せず、必ず医療機関・救急の指示に従ってください。</p>
          <p>・登録情報（古い情報・誤った情報を含む）の管理は保護者の責任です。内容の正確性は保証されません。</p>
          <p>・ネットワーク障害等により閲覧できない場合があります。NFC読み取りはケース干渉・金属面等により失敗する場合があります。</p>
          <p className="pt-1"><Link href="/terms" className="underline text-[#1A6640]">免責事項の詳細（利用規約）→</Link></p>
        </div>

        <div className="text-center text-xs text-[#7A8E80] space-x-4 py-4">
          <Link href="/terms" className="underline">利用規約</Link>
          <Link href="/privacy" className="underline">プライバシーポリシー</Link>
        </div>
      </div>
    </main>
  )
}