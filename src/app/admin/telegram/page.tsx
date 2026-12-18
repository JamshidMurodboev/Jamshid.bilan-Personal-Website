'use client'

import { useEffect, useState } from 'react'

type Post = {
  id: string
  telegram_message_id: number
  text: string | null
  media_urls: string[]
  media_type: string | null
  status: 'pending' | 'published' | 'rejected'
  category: string | null
  published_at: string | null
  created_at: string
}

const CATEGORIES = [
  { value: 'news', label: 'Yangiliklar' },
  { value: 'scholarships', label: 'Grantlar' },
  { value: 'results', label: 'Natijalar' },
  { value: 'services', label: 'Xizmatlar' },
]

const inp = 'border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100'

export default function TelegramAdminPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'pending' | 'published' | 'rejected'>('pending')
  const [selectedCategory, setSelectedCategory] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState<string | null>(null)
  const [setupStatus, setSetupStatus] = useState<string | null>(null)
  const [settingUp, setSettingUp] = useState(false)
  const [fetchLimit, setFetchLimit] = useState('50')
  const [fetching, setFetching] = useState(false)
  const [fetchStatus, setFetchStatus] = useState<string | null>(null)
  const [showManual, setShowManual] = useState(false)
  const [manualText, setManualText] = useState('')
  const [manualSaving, setManualSaving] = useState(false)
  const [manualStatus, setManualStatus] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const res = await fetch('/api/admin/telegram-posts')
    if (res.ok) {
      const { posts } = await res.json()
      setPosts(posts || [])
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleAction(id: string, status: 'published' | 'rejected') {
    const category = selectedCategory[id]
    if (status === 'published' && !category) return
    setSaving(id)
    await fetch('/api/admin/telegram-posts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, category }),
    })
    setSaving(null)
    load()
  }

  async function setupWebhook() {
    setSettingUp(true)
    setSetupStatus(null)
    const res = await fetch('/api/telegram/channel-init')
    const data = await res.json()
    if (!res.ok) {
      setSetupStatus(`❌ Xato: ${data.error || res.status}`)
    } else {
      setSetupStatus(data.result?.ok
        ? '✅ Webhook muvaffaqiyatli ulandi! Endi Telegram kanalingizga post yozing.'
        : `❌ Telegram xatosi: ${JSON.stringify(data.result)}`)
    }
    setSettingUp(false)
  }

  async function fetchOldPosts() {
    setFetching(true)
    setFetchStatus(null)
    const res = await fetch('/api/telegram/channel-fetch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit: Number(fetchLimit) }),
    })
    const data = await res.json()
    if (!res.ok) {
      setFetchStatus(`❌ Xato: ${data.error || res.status}`)
    } else {
      setFetchStatus(`✅ ${data.saved} ta post olindi (${data.skipped} ta o'tkazib yuborildi)`)
      load()
    }
    setFetching(false)
  }

  async function saveManual() {
    if (!manualText.trim()) return
    setManualSaving(true)
    setManualStatus(null)
    const res = await fetch('/api/admin/telegram-posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: manualText.trim() }),
    })
    if (res.ok) {
      setManualText('')
      setManualStatus('✅ Post qo\'shildi')
      setShowManual(false)
      load()
    } else {
      const d = await res.json()
      setManualStatus(`❌ Xato: ${d.error || res.status}`)
    }
    setManualSaving(false)
  }

  const filtered = posts.filter(p => p.status === tab)

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <svg className="w-6 h-6 text-[#2AABEE]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L8.32 13.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z"/>
          </svg>
          Telegram Kanalidan
        </h1>
        <button
          onClick={setupWebhook}
          disabled={settingUp}
          className="px-4 py-2 bg-[#2AABEE] hover:bg-[#1a9bde] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          {settingUp ? 'Ulanmoqda...' : '🔗 Webhook ulash'}
        </button>
      </div>

      {setupStatus && (
        <div className={`mb-4 p-3 rounded-lg text-sm ${setupStatus.startsWith('✅') ? 'bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300' : 'bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300'}`}>
          {setupStatus}
        </div>
      )}

      {/* Fetch old posts panel */}
      <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">📥 Eski postlarni olish</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-3">Bot kanalga qo'shilgandan beri bo'lgan postlar olinadi (Telegram 24 soat saqlab turadi)</p>
        <div className="flex items-center gap-3">
          <select
            value={fetchLimit}
            onChange={e => setFetchLimit(e.target.value)}
            className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          >
            <option value="10">10 ta post</option>
            <option value="50">50 ta post</option>
            <option value="100">100 ta post</option>
            <option value="200">200 ta post</option>
            <option value="500">500 ta post</option>
          </select>
          <button
            onClick={fetchOldPosts}
            disabled={fetching}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            {fetching ? 'Olinmoqda...' : 'Olish'}
          </button>
        </div>
        {fetchStatus && (
          <p className={`mt-2 text-xs ${fetchStatus.startsWith('✅') ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {fetchStatus}
          </p>
        )}
      </div>

      {/* Manual post form */}
      <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">✏️ Qo'lda post qo'shish</p>
          <button
            onClick={() => { setShowManual(v => !v); setManualStatus(null) }}
            className="text-xs text-teal-600 dark:text-teal-400 hover:underline"
          >
            {showManual ? 'Yopish' : 'Ochish'}
          </button>
        </div>
        {manualStatus && (
          <p className={`text-xs mt-1 ${manualStatus.startsWith('✅') ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {manualStatus}
          </p>
        )}
        {showManual && (
          <div className="mt-3 flex flex-col gap-3">
            <textarea
              value={manualText}
              onChange={e => setManualText(e.target.value)}
              rows={5}
              placeholder="Post matnini kiriting..."
              className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">{manualText.length} belgi</span>
              <button
                onClick={saveManual}
                disabled={manualSaving || !manualText.trim()}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors"
              >
                {manualSaving ? 'Saqlanmoqda...' : 'Qoralama sifatida saqlash'}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        Telegram kanalingizdan kelgan postlarni ko&apos;rib chiqing va qaysi sahifaga qo&apos;shishni tanlang.
      </p>

      <div className="flex gap-1 mb-6 border-b border-gray-200 dark:border-gray-700">
        {(['pending', 'published', 'rejected'] as const).map(t => {
          const count = posts.filter(p => p.status === t).length
          const labels = { pending: 'Kutilmoqda', published: 'Chop etilgan', rejected: 'Rad etilgan' }
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === t ? 'border-teal-500 text-teal-600 dark:text-teal-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
            >
              {labels[t]} {count > 0 && <span className="ml-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs px-1.5 py-0.5 rounded-full">{count}</span>}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Yuklanmoqda...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          {tab === 'pending' ? "Hozircha yangi post yo'q. Avval webhook ulang, so'ng kanalingizga post yozing." : "Bo'sh"}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map(post => (
            <div key={post.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-4 h-4 text-[#2AABEE] shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L8.32 13.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z"/>
                </svg>
                <span className="text-xs text-[#2AABEE] font-medium">Telegram</span>
                {post.media_type && (
                  <span className="text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 px-2 py-0.5 rounded">
                    {post.media_type === 'photo' ? '📷 Rasm' : post.media_type === 'video' ? '🎥 Video' : '📎 Fayl'}
                  </span>
                )}
                <span className="text-xs text-gray-400 ml-auto">
                  {new Date(post.created_at).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap mb-4 line-clamp-6">
                {post.text || <span className="italic text-gray-400">Matn yo&apos;q</span>}
              </p>

              {tab === 'published' && post.category && (
                <div className="text-xs text-teal-600 dark:text-teal-400 font-medium">
                  → {CATEGORIES.find(c => c.value === post.category)?.label}
                </div>
              )}

              {tab === 'pending' && (
                <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <select
                    value={selectedCategory[post.id] || ''}
                    onChange={e => setSelectedCategory(prev => ({ ...prev, [post.id]: e.target.value }))}
                    className={inp + ' flex-1'}
                  >
                    <option value="">Sahifani tanlang...</option>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                  <button
                    onClick={() => handleAction(post.id, 'published')}
                    disabled={!selectedCategory[post.id] || saving === post.id}
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                  >
                    {saving === post.id ? '...' : 'Chop etish'}
                  </button>
                  <button
                    onClick={() => handleAction(post.id, 'rejected')}
                    disabled={saving === post.id}
                    className="px-4 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 text-sm font-medium rounded-lg transition-colors"
                  >
                    Rad
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
