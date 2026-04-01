import { useState } from 'react'
import { Search, Plus, ChevronDown, ChevronUp } from 'lucide-react'
import { sections, type Member } from '../data'
import { daysBetween, todayStr } from '../utils/dates'
import { ratingColor } from '../utils/formatting'
import Modal from '../components/common/Modal'

interface PeopleProps {
  store: ReturnType<typeof import('../hooks/useStore').useStore>
  onNavigate: (view: string) => void
}

export default function People({ store }: PeopleProps) {
  const { members, articles, tasks, getMemberName, memberStats, addMember, removeMember } = store

  const [section, setSection] = useState('时政组')
  const [period, setPeriod] = useState('本月')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('articles-desc')
  const [expanded, setExpanded] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [newMember, setNewMember] = useState({ name: '', email: '', role: '记者', section: '时政组' })
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null)

  const activeMembers = members.filter(m => !m.archived && m.section === section && m.role === '记者')
  const editor = members.find(m => m.section === section && m.role === '编辑')

  let filtered = activeMembers
  if (search) filtered = filtered.filter(m => m.name.includes(search))

  const withStats = filtered.map(m => ({ ...m, stats: memberStats(m.id) }))
  withStats.sort((a, b) => {
    switch (sort) {
      case 'articles-desc': return b.stats.articleCount - a.stats.articleCount
      case 'articles-asc': return a.stats.articleCount - b.stats.articleCount
      case 'rating-desc': return (b.stats.avgRating || 0) - (a.stats.avgRating || 0)
      case 'rating-asc': return (a.stats.avgRating || 0) - (b.stats.avgRating || 0)
      case 'tasks-desc': return b.stats.tasksCompleted - a.stats.tasksCompleted
      case 'tasks-asc': return a.stats.tasksCompleted - b.stats.tasksCompleted
      case 'overdue-desc': return b.stats.overdue - a.stats.overdue
      case 'overdue-asc': return a.stats.overdue - b.stats.overdue
      default: return 0
    }
  })

  const displayed = expanded ? withStats : withStats.slice(0, 5)

  const sectionArticles = articles.filter(a => a.section === section)
  const sectionRated = sectionArticles.filter(a => a.rating !== null)
  const sectionAvg = sectionRated.length > 0
    ? (sectionRated.reduce((s, a) => s + (a.rating ?? 0), 0) / sectionRated.length).toFixed(1)
    : '-'
  const sectionTasks = tasks.filter(t => t.section === section && t.status !== 'archived')
  const sectionCompleted = sectionTasks.filter(t => t.status === 'done').length
  const sectionCompletionRate = sectionTasks.length > 0
    ? Math.round(sectionCompleted / sectionTasks.length * 100)
    : 0

  function tenure(joinDate: string) {
    const years = Math.floor(daysBetween(joinDate, todayStr()) / 365)
    return years > 0 ? `${years}年` : '不到1年'
  }

  function handleAdd() {
    if (!newMember.name.trim()) return
    addMember({ name: newMember.name.trim(), role: newMember.role as Member['role'], section: newMember.section })
    setNewMember({ name: '', email: '', role: '记者', section: section })
    setShowAdd(false)
  }

  function handleRemove(id: string) {
    removeMember(id)
    setConfirmRemove(null)
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <select value={section} onChange={e => { setSection(e.target.value); setExpanded(false) }} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
          {sections.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={period} onChange={e => setPeriod(e.target.value)} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
          {['本周', '本月', '本季度', '全部'].map(p => <option key={p}>{p}</option>)}
        </select>
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-2 text-neutral-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索姓名" className="border border-neutral-300 rounded pl-8 pr-3 py-1.5 text-sm w-40" />
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
          <option value="articles-desc">发稿量（高→低）</option>
          <option value="articles-asc">发稿量（低→高）</option>
          <option value="rating-desc">均分（高→低）</option>
          <option value="rating-asc">均分（低→高）</option>
          <option value="tasks-desc">完成任务（高→低）</option>
          <option value="tasks-asc">完成任务（低→高）</option>
          <option value="overdue-desc">逾期数（高→低）</option>
          <option value="overdue-asc">逾期数（低→高）</option>
        </select>
        <div className="flex-1" />
        <button className="border border-neutral-300 rounded px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-50 hidden sm:inline-block">导出报告</button>
        <button onClick={() => { setNewMember({ name: '', email: '', role: '记者', section }); setShowAdd(true) }} className="bg-neutral-800 text-white rounded px-3 py-1.5 text-sm hover:bg-neutral-700 flex items-center gap-1">
          <Plus size={14} /> 添加
        </button>
      </div>

      {/* Section summary */}
      <div className="bg-neutral-100 rounded-lg px-4 sm:px-5 py-3 flex flex-wrap items-center gap-3 sm:gap-6 text-sm">
        <span className="font-medium">{section}</span>
        <span className="text-neutral-500">人数 {activeMembers.length}</span>
        <span className="text-neutral-500">编辑 {editor?.name || '-'}</span>
        <span className="text-neutral-500">发稿 {sectionArticles.length}</span>
        <span className="text-neutral-500">均分 <span className={sectionAvg !== '-' ? ratingColor(parseFloat(sectionAvg)) : ''}>{sectionAvg}</span></span>
        <span className="text-neutral-500">完成率 {sectionCompletionRate}%</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-neutral-200 overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="text-left text-neutral-500 border-b border-neutral-200">
              <th className="px-5 py-3 font-normal">姓名</th>
              <th className="px-3 py-3 font-normal">发稿</th>
              <th className="px-3 py-3 font-normal">均分</th>
              <th className="px-3 py-3 font-normal">任务完成</th>
              <th className="px-3 py-3 font-normal">逾期</th>
              <th className="px-3 py-3 font-normal">最近稿件</th>
              <th className="px-3 py-3 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {displayed.map(m => (
              <tr key={m.id} className="border-b border-neutral-50 hover:bg-neutral-50">
                <td className="px-5 py-3">
                  <div className="font-medium">{m.name}</div>
                  <div className="text-xs text-neutral-400">{m.role} · {tenure(m.joinDate)}</div>
                </td>
                <td className="px-3 py-3">{m.stats.articleCount}</td>
                <td className={`px-3 py-3 ${m.stats.avgRating !== null ? ratingColor(m.stats.avgRating) : 'text-neutral-400'}`}>
                  {m.stats.avgRating !== null ? m.stats.avgRating.toFixed(1) : '-'}
                </td>
                <td className="px-3 py-3">{m.stats.tasksCompleted}/{m.stats.tasksTotal}</td>
                <td className={`px-3 py-3 ${m.stats.overdue > 0 ? 'text-red-600' : 'text-green-600'}`}>{m.stats.overdue}</td>
                <td className="px-3 py-3 max-w-48 truncate">
                  {m.stats.recentArticle ? (
                    <span>
                      {m.stats.recentArticle.title}
                      {m.stats.recentArticle.rating !== null && <span className="ml-1 text-amber-500 text-xs">{'★'.repeat(m.stats.recentArticle.rating)}</span>}
                    </span>
                  ) : <span className="text-neutral-400">-</span>}
                </td>
                <td className="px-3 py-3">
                  <button onClick={() => setConfirmRemove(m.id)} className="text-red-400 hover:text-red-600 text-xs">移除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {withStats.length > 5 && (
          <button onClick={() => setExpanded(!expanded)} className="w-full py-2.5 text-sm text-neutral-500 hover:text-neutral-700 flex items-center justify-center gap-1">
            {expanded ? <><ChevronUp size={14} /> 收起</> : <>显示前5名...共{withStats.length}名 — 点击展开完整名单 <ChevronDown size={14} /></>}
          </button>
        )}
      </div>

      {/* Add member modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="添加成员">
        <input value={newMember.name} onChange={e => setNewMember({ ...newMember, name: e.target.value })} placeholder="姓名" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
        <input value={newMember.email} onChange={e => setNewMember({ ...newMember, email: e.target.value })} placeholder="邮箱" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
        <select value={newMember.role} onChange={e => setNewMember({ ...newMember, role: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full bg-white">
          <option>管理员</option><option>编辑</option><option>记者</option>
        </select>
        <select value={newMember.section} onChange={e => setNewMember({ ...newMember, section: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full bg-white">
          {sections.map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={handleAdd} className="bg-neutral-800 text-white rounded px-4 py-2 text-sm w-full hover:bg-neutral-700">确认添加</button>
      </Modal>

      {/* Remove confirmation */}
      <Modal open={!!confirmRemove} onClose={() => setConfirmRemove(null)} width="sm:w-80">
        <p className="text-sm">确认移除 <strong>{getMemberName(confirmRemove!)}</strong>？稿件归属将保留。</p>
        <div className="flex gap-3">
          <button onClick={() => setConfirmRemove(null)} className="flex-1 border border-neutral-300 rounded px-3 py-2 text-sm">取消</button>
          <button onClick={() => handleRemove(confirmRemove!)} className="flex-1 bg-red-600 text-white rounded px-3 py-2 text-sm hover:bg-red-700">确认移除</button>
        </div>
      </Modal>
    </div>
  )
}
