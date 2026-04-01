import { useState } from 'react'
import { sections, fakeExtractions, type FakeExtraction } from '../data'
import { todayStr } from '../utils/dates'
import StarRating from '../components/common/StarRating'

type ExtractedPreview = FakeExtraction & { url: string; date: string }

interface ArticlesProps {
  store: ReturnType<typeof import('../hooks/useStore').useStore>
  onNavigate: (view: string) => void
}

export default function Articles({ store, onNavigate }: ArticlesProps) {
  const { members, articles, getMemberName, addArticle, rateArticle } = store

  const [sectionFilter, setSectionFilter] = useState('全部')
  const [ratingFilter, setRatingFilter] = useState('全部')
  const [page, setPage] = useState(1)
  const [urlInput, setUrlInput] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [extractedPreview, setExtractedPreview] = useState<ExtractedPreview | null>(null)
  const [showManual, setShowManual] = useState(false)
  const [form, setForm] = useState({ title: '', author: '', section: '时政组', topics: '', date: '' })

  function handleExtract() {
    if (!urlInput.trim()) return
    setExtracting(true)
    setTimeout(() => {
      const template = fakeExtractions[Math.floor(Math.random() * fakeExtractions.length)]
      setExtractedPreview({ ...template, url: urlInput.trim(), date: todayStr() })
      setExtracting(false)
    }, 1200)
  }

  function confirmExtraction() {
    if (!extractedPreview) return
    addArticle({
      title: extractedPreview.title,
      authors: [extractedPreview.author],
      section: extractedPreview.section,
      topics: extractedPreview.topics,
      date: extractedPreview.date,
      rating: null,
      url: extractedPreview.url,
    })
    setExtractedPreview(null)
    setUrlInput('')
  }

  function handleManualSubmit() {
    if (!form.title.trim() || !form.author) return
    addArticle({
      title: form.title.trim(),
      authors: [form.author],
      section: form.section,
      topics: form.topics ? form.topics.split('，').map(t => t.trim()).filter(Boolean) : [],
      date: form.date || todayStr(),
      rating: null,
      url: '',
    })
    setForm({ title: '', author: '', section: '时政组', topics: '', date: '' })
    setShowManual(false)
  }

  let filtered = [...articles]
  if (sectionFilter !== '全部') filtered = filtered.filter(a => a.section === sectionFilter)
  if (ratingFilter !== '全部') {
    if (ratingFilter === '未评分') filtered = filtered.filter(a => a.rating === null)
    else filtered = filtered.filter(a => a.rating === parseInt(ratingFilter))
  }
  filtered.sort((a, b) => b.date.localeCompare(a.date))
  const displayed = filtered.slice(0, page * 10)

  return (
    <div className="space-y-4">
      {/* URL input */}
      <div className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5 space-y-3">
        <div className="flex gap-2">
          <input value={urlInput} onChange={e => setUrlInput(e.target.value)} placeholder="粘贴文章URL..." className="flex-1 min-w-0 border border-neutral-300 rounded px-3 py-2 text-sm" />
          <button onClick={handleExtract} disabled={extracting || !urlInput.trim()} className="bg-neutral-800 text-white rounded px-4 py-2 text-sm hover:bg-neutral-700 disabled:opacity-40">
            {extracting ? '提取中...' : '提取'}
          </button>
        </div>

        {extractedPreview && (
          <div className="border border-blue-200 bg-blue-50 rounded-lg p-4 space-y-2">
            <div className="font-medium">{extractedPreview.title}</div>
            <div className="text-sm text-neutral-500">
              {getMemberName(extractedPreview.author)} · {extractedPreview.section} · {extractedPreview.topics.join('、')}
            </div>
            <div className="flex gap-2 mt-2">
              <button onClick={confirmExtraction} className="bg-neutral-800 text-white rounded px-3 py-1.5 text-sm hover:bg-neutral-700">确认添加</button>
              <button onClick={() => { setExtractedPreview(null); setUrlInput('') }} className="border border-neutral-300 rounded px-3 py-1.5 text-sm">取消</button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-4 text-sm">
          <button onClick={() => setShowManual(!showManual)} className="text-neutral-500 hover:text-neutral-700">手动录入 →</button>
          <button onClick={() => onNavigate('api')} className="text-blue-500 hover:text-blue-700">数据接口 →</button>
        </div>

        {showManual && (
          <div className="border border-neutral-200 rounded-lg p-4 space-y-3">
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="标题" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
            <select value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full bg-white">
              <option value="">选择作者</option>
              {members.filter(m => !m.archived && m.role === '记者').map(m => (
                <option key={m.id} value={m.id}>{m.name} ({m.section})</option>
              ))}
            </select>
            <select value={form.section} onChange={e => setForm({ ...form, section: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full bg-white">
              {sections.map(s => <option key={s}>{s}</option>)}
            </select>
            <input value={form.topics} onChange={e => setForm({ ...form, topics: e.target.value })} placeholder="话题标签（用中文逗号分隔）" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
            <button onClick={handleManualSubmit} className="bg-neutral-800 text-white rounded px-4 py-2 text-sm hover:bg-neutral-700">提交</button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select value={sectionFilter} onChange={e => { setSectionFilter(e.target.value); setPage(1) }} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
          <option>全部</option>
          {sections.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={ratingFilter} onChange={e => { setRatingFilter(e.target.value); setPage(1) }} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
          <option value="全部">全部评分</option>
          {[5,4,3,2,1].map(r => <option key={r} value={r}>{r}星</option>)}
          <option value="未评分">未评分</option>
        </select>
        <span className="text-sm text-neutral-500">共{filtered.length}篇</span>
      </div>

      {/* Article cards */}
      <div className="space-y-3">
        {displayed.map(article => (
          <div key={article.id} className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5">
            <div className="flex justify-between items-start gap-2">
              <div className="font-medium text-sm sm:text-base min-w-0">{article.title}</div>
              <StarRating value={article.rating} onChange={r => rateArticle(article.id, r)} />
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 mt-2 text-xs sm:text-sm text-neutral-500 flex-wrap">
              <span>{article.authors.map(getMemberName).join('、')}</span>
              <span>·</span>
              <span>{article.section}</span>
              {article.topics.map(t => (
                <span key={t} className="bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded text-xs">{t}</span>
              ))}
              <span>·</span>
              <span>{article.date}</span>
              {article.url && (
                <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline text-xs truncate max-w-32 sm:max-w-60">{article.url}</a>
              )}
            </div>
          </div>
        ))}
      </div>

      {displayed.length < filtered.length && (
        <button onClick={() => setPage(page + 1)} className="w-full py-3 text-sm text-neutral-500 hover:text-neutral-700 bg-white rounded-lg border border-neutral-200 mt-3">
          加载更多...
        </button>
      )}
    </div>
  )
}
