import { useState } from 'react'
import { Search, Plus, Star, ChevronDown, ChevronUp, X, FileText, Clock, AlertCircle, Archive, GripVertical } from 'lucide-react'
import { sections, initialMembers, initialArticles, initialTasks, activityFeed, fakeExtractions } from './data.js'

// ═══════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════

export default function App() {
  const [activeView, setActiveView] = useState('overview')

  // Core data
  const [members, setMembers] = useState(initialMembers)
  const [articles, setArticles] = useState(initialArticles)
  const [tasks, setTasks] = useState(initialTasks)

  // 人员 filters
  const [peopleSection, setPeopleSection] = useState('时政组')
  const [peoplePeriod, setPeoplePeriod] = useState('本月')
  const [peopleSearch, setPeopleSearch] = useState('')
  const [peopleSort, setPeopleSort] = useState('articles-desc')
  const [peopleExpanded, setPeopleExpanded] = useState(false)
  const [showAddMember, setShowAddMember] = useState(false)
  const [newMember, setNewMember] = useState({ name: '', email: '', role: '记者', section: '时政组' })
  const [confirmRemove, setConfirmRemove] = useState(null)

  // 稿件 state
  const [articleSectionFilter, setArticleSectionFilter] = useState('全部')
  const [articleRatingFilter, setArticleRatingFilter] = useState('全部')
  const [articlePage, setArticlePage] = useState(1)
  const [urlInput, setUrlInput] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [extractedPreview, setExtractedPreview] = useState(null)
  const [showManualForm, setShowManualForm] = useState(false)
  const [manualForm, setManualForm] = useState({ title: '', author: '', section: '时政组', topics: '', date: '' })

  // 任务 state
  const [taskSection, setTaskSection] = useState('全部')
  const [showArchive, setShowArchive] = useState(false)
  const [draggedTaskId, setDraggedTaskId] = useState(null)
  const [dragOverCol, setDragOverCol] = useState(null)
  const [showNewTask, setShowNewTask] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', assigneeId: '', dueDate: '' })

  // ═══════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════

  function getMember(id) { return members.find(m => m.id === id) }
  function getMemberName(id) { return getMember(id)?.name || '未知' }

  function ratingColor(r) {
    if (r >= 4) return 'text-green-600'
    if (r >= 3) return 'text-neutral-600'
    if (r >= 2) return 'text-amber-600'
    return 'text-red-600'
  }

  function badgeStyle(type) {
    const map = {
      '发布': 'bg-green-100 text-green-700',
      '完成': 'bg-green-100 text-green-700',
      '分配': 'bg-purple-100 text-purple-700',
      '草稿': 'bg-amber-100 text-amber-700',
      '新增': 'bg-blue-100 text-blue-700',
      '逾期': 'bg-red-100 text-red-700',
      '审核': 'bg-red-100 text-red-700',
    }
    return map[type] || 'bg-neutral-100 text-neutral-700'
  }

  function statusBadge(status) {
    const map = {
      '已发布': 'bg-green-100 text-green-700',
      '草稿': 'bg-amber-100 text-amber-700',
      '撰写中': 'bg-purple-100 text-purple-700',
      '审核中': 'bg-red-100 text-red-700',
    }
    return map[status] || 'bg-neutral-100 text-neutral-700'
  }

  function daysBetween(a, b) {
    return Math.round((new Date(b) - new Date(a)) / 86400000)
  }

  function todayStr() { return new Date().toISOString().slice(0, 10) }

  // Per-member stats derived from articles and tasks
  function memberStats(memberId) {
    const memberArticles = articles.filter(a => a.authors.includes(memberId))
    const rated = memberArticles.filter(a => a.rating !== null)
    const avgRating = rated.length > 0 ? rated.reduce((s, a) => s + a.rating, 0) / rated.length : null
    const memberTasks = tasks.filter(t => t.assigneeId === memberId && t.status !== 'archived')
    const completed = memberTasks.filter(t => t.status === 'done').length
    const overdue = memberTasks.filter(t => t.status !== 'done' && t.dueDate < todayStr()).length
    const recentArticle = memberArticles.sort((a, b) => b.date.localeCompare(a.date))[0] || null
    return { articleCount: memberArticles.length, avgRating, tasksTotal: memberTasks.length, tasksCompleted: completed, overdue, recentArticle }
  }

  // ═══════════════════════════════════════════
  // VIEW 1: 总览 (Overview)
  // ═══════════════════════════════════════════

  function renderOverview() {
    const activeMembers = members.filter(m => !m.archived)
    const totalMembers = activeMembers.length
    const editorsCount = activeMembers.filter(m => m.role === '编辑').length
    const thisMonthArticles = articles.filter(a => a.status === '已发布')
    const ratedArticles = thisMonthArticles.filter(a => a.rating !== null)
    const avgRating = ratedArticles.length > 0 ? (ratedArticles.reduce((s, a) => s + a.rating, 0) / ratedArticles.length).toFixed(1) : '-'
    const pendingTasks = tasks.filter(t => t.status === 'todo' || t.status === 'inProgress').length
    const overdueTasks = tasks.filter(t => (t.status === 'todo' || t.status === 'inProgress') && t.dueDate < todayStr()).length
    const completedTasks = tasks.filter(t => t.status === 'done' || t.status === 'archived').length

    return (
      <div className="space-y-6">
        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-neutral-200 p-5">
            <div className="text-sm text-neutral-500">团队</div>
            <div className="text-3xl font-medium mt-1">{totalMembers}</div>
            <div className="text-sm text-neutral-400 mt-1">{sections.length}个组 · {editorsCount}位编辑</div>
          </div>
          <div className="bg-white rounded-lg border border-neutral-200 p-5">
            <div className="text-sm text-neutral-500">本月发稿</div>
            <div className="text-3xl font-medium mt-1">{thisMonthArticles.length}</div>
            <div className="text-sm text-neutral-400 mt-1">均分 {avgRating}</div>
          </div>
          <div className="bg-white rounded-lg border border-neutral-200 p-5">
            <div className="text-sm text-neutral-500">待办任务</div>
            <div className="text-3xl font-medium mt-1 text-amber-600">{pendingTasks}</div>
            <div className="text-sm text-red-500 mt-1">{overdueTasks}项逾期</div>
          </div>
          <div className="bg-white rounded-lg border border-neutral-200 p-5">
            <div className="text-sm text-neutral-500">本月完成</div>
            <div className="text-3xl font-medium mt-1 text-green-600">{completedTasks}</div>
            <div className="text-sm text-neutral-400 mt-1">任务完成</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Section performance table */}
          <div className="col-span-2 bg-white rounded-lg border border-neutral-200">
            <div className="px-5 py-3 border-b border-neutral-200 flex justify-between items-center">
              <span className="font-medium">各组表现</span>
              <span className="text-sm text-neutral-400">本月</span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-neutral-500 border-b border-neutral-100">
                  <th className="px-5 py-2 font-normal">组别</th>
                  <th className="px-3 py-2 font-normal">人数</th>
                  <th className="px-3 py-2 font-normal">发稿</th>
                  <th className="px-3 py-2 font-normal">均分</th>
                  <th className="px-3 py-2 font-normal">逾期</th>
                </tr>
              </thead>
              <tbody>
                {sections.map(sec => {
                  const secMembers = activeMembers.filter(m => m.section === sec)
                  const secArticles = articles.filter(a => a.section === sec && a.status === '已发布')
                  const secRated = secArticles.filter(a => a.rating !== null)
                  const secAvg = secRated.length > 0 ? (secRated.reduce((s, a) => s + a.rating, 0) / secRated.length).toFixed(1) : '-'
                  const secOverdue = tasks.filter(t => t.section === sec && (t.status === 'todo' || t.status === 'inProgress') && t.dueDate < todayStr()).length
                  return (
                    <tr key={sec} className="border-b border-neutral-50">
                      <td className="px-5 py-2.5">{sec}</td>
                      <td className="px-3 py-2.5">{secMembers.length}</td>
                      <td className="px-3 py-2.5">{secArticles.length}</td>
                      <td className={`px-3 py-2.5 ${secAvg !== '-' ? ratingColor(parseFloat(secAvg)) : ''}`}>{secAvg}</td>
                      <td className={`px-3 py-2.5 ${secOverdue > 0 ? 'text-red-600' : 'text-green-600'}`}>{secOverdue}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Activity feed */}
          <div className="bg-white rounded-lg border border-neutral-200">
            <div className="px-5 py-3 border-b border-neutral-200 font-medium">最近动态</div>
            <div className="max-h-80 overflow-y-auto">
              {activityFeed.map(ev => (
                <div key={ev.id} className="px-5 py-2.5 border-b border-neutral-50 text-sm">
                  <div className="flex items-start gap-2">
                    <span className={`px-1.5 py-0.5 rounded text-xs whitespace-nowrap ${badgeStyle(ev.type)}`}>{ev.type}</span>
                    <span className="text-neutral-700 flex-1">
                      {ev.description}
                      {ev.rating !== null && <span className="ml-1 text-amber-500">{'★'.repeat(ev.rating)}</span>}
                    </span>
                  </div>
                  <div className="text-neutral-400 text-xs mt-1">{ev.timestamp}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ═══════════════════════════════════════════
  // VIEW 2: 人员 (People)
  // ═══════════════════════════════════════════

  function renderPeople() {
    const activeMembers = members.filter(m => !m.archived && m.section === peopleSection && m.role === '记者')
    const editor = members.find(m => m.section === peopleSection && m.role === '编辑')

    // Search
    let filtered = activeMembers
    if (peopleSearch) {
      filtered = filtered.filter(m => m.name.includes(peopleSearch))
    }

    // Compute stats for sorting
    const withStats = filtered.map(m => ({ ...m, stats: memberStats(m.id) }))

    // Sort
    withStats.sort((a, b) => {
      switch (peopleSort) {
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

    const displayed = peopleExpanded ? withStats : withStats.slice(0, 5)

    // Section summary
    const sectionArticles = articles.filter(a => a.section === peopleSection && a.status === '已发布')
    const sectionRated = sectionArticles.filter(a => a.rating !== null)
    const sectionAvg = sectionRated.length > 0 ? (sectionRated.reduce((s, a) => s + a.rating, 0) / sectionRated.length).toFixed(1) : '-'
    const sectionTasks = tasks.filter(t => t.section === peopleSection && t.status !== 'archived')
    const sectionCompleted = sectionTasks.filter(t => t.status === 'done').length
    const sectionCompletionRate = sectionTasks.length > 0 ? Math.round(sectionCompleted / sectionTasks.length * 100) : 0

    function tenure(joinDate) {
      const years = Math.floor(daysBetween(joinDate, todayStr()) / 365)
      return years > 0 ? `${years}年` : '不到1年'
    }

    function handleAddMember() {
      if (!newMember.name.trim()) return
      const id = 'm' + String(members.length + 1).padStart(2, '0')
      setMembers([...members, { id, name: newMember.name.trim(), role: newMember.role, section: newMember.section, joinDate: todayStr(), archived: false }])
      setNewMember({ name: '', email: '', role: '记者', section: peopleSection })
      setShowAddMember(false)
    }

    function handleRemove(id) {
      setMembers(members.map(m => m.id === id ? { ...m, archived: true } : m))
      setConfirmRemove(null)
    }

    return (
      <div className="space-y-4">
        {/* Filter bar */}
        <div className="flex items-center gap-3 flex-wrap">
          <select value={peopleSection} onChange={e => { setPeopleSection(e.target.value); setPeopleExpanded(false) }} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
            {sections.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={peoplePeriod} onChange={e => setPeoplePeriod(e.target.value)} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
            {['本周', '本月', '本季度', '全部'].map(p => <option key={p}>{p}</option>)}
          </select>
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-2 text-neutral-400" />
            <input value={peopleSearch} onChange={e => setPeopleSearch(e.target.value)} placeholder="搜索姓名" className="border border-neutral-300 rounded pl-8 pr-3 py-1.5 text-sm w-40" />
          </div>
          <select value={peopleSort} onChange={e => setPeopleSort(e.target.value)} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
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
          <button className="border border-neutral-300 rounded px-3 py-1.5 text-sm text-neutral-600 hover:bg-neutral-50">导出报告</button>
          <button onClick={() => { setNewMember({ name: '', email: '', role: '记者', section: peopleSection }); setShowAddMember(true) }} className="bg-neutral-800 text-white rounded px-3 py-1.5 text-sm hover:bg-neutral-700 flex items-center gap-1"><Plus size={14} /> 添加成员</button>
        </div>

        {/* Section summary */}
        <div className="bg-neutral-100 rounded-lg px-5 py-3 flex items-center gap-6 text-sm">
          <span className="font-medium">{peopleSection}</span>
          <span className="text-neutral-500">人数 {activeMembers.length}</span>
          <span className="text-neutral-500">编辑 {editor?.name || '-'}</span>
          <span className="text-neutral-500">发稿 {sectionArticles.length}</span>
          <span className="text-neutral-500">均分 <span className={sectionAvg !== '-' ? ratingColor(parseFloat(sectionAvg)) : ''}>{sectionAvg}</span></span>
          <span className="text-neutral-500">完成率 {sectionCompletionRate}%</span>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-neutral-200">
          <table className="w-full text-sm">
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
            <button onClick={() => setPeopleExpanded(!peopleExpanded)} className="w-full py-2.5 text-sm text-neutral-500 hover:text-neutral-700 flex items-center justify-center gap-1">
              {peopleExpanded ? <><ChevronUp size={14} /> 收起</> : <>显示前5名...共{withStats.length}名 — 点击展开完整名单 <ChevronDown size={14} /></>}
            </button>
          )}
        </div>

        {/* Add member modal */}
        {showAddMember && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowAddMember(false)}>
            <div className="bg-white rounded-lg p-6 w-96 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center"><span className="font-medium">添加成员</span><button onClick={() => setShowAddMember(false)}><X size={16} /></button></div>
              <input value={newMember.name} onChange={e => setNewMember({ ...newMember, name: e.target.value })} placeholder="姓名" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
              <input value={newMember.email} onChange={e => setNewMember({ ...newMember, email: e.target.value })} placeholder="邮箱" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
              <select value={newMember.role} onChange={e => setNewMember({ ...newMember, role: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full bg-white">
                <option>管理员</option><option>编辑</option><option>记者</option>
              </select>
              <select value={newMember.section} onChange={e => setNewMember({ ...newMember, section: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full bg-white">
                {sections.map(s => <option key={s}>{s}</option>)}
              </select>
              <button onClick={handleAddMember} className="bg-neutral-800 text-white rounded px-4 py-2 text-sm w-full hover:bg-neutral-700">确认添加</button>
            </div>
          </div>
        )}

        {/* Remove confirmation */}
        {confirmRemove && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setConfirmRemove(null)}>
            <div className="bg-white rounded-lg p-6 w-80 space-y-4" onClick={e => e.stopPropagation()}>
              <p className="text-sm">确认移除 <strong>{getMemberName(confirmRemove)}</strong>？稿件归属将保留。</p>
              <div className="flex gap-3">
                <button onClick={() => setConfirmRemove(null)} className="flex-1 border border-neutral-300 rounded px-3 py-2 text-sm">取消</button>
                <button onClick={() => handleRemove(confirmRemove)} className="flex-1 bg-red-600 text-white rounded px-3 py-2 text-sm hover:bg-red-700">确认移除</button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ═══════════════════════════════════════════
  // VIEW 3: 稿件 (Articles)
  // ═══════════════════════════════════════════

  function renderArticles() {
    // URL extraction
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
      const id = 'a' + String(articles.length + 1).padStart(2, '0')
      setArticles([{
        id,
        title: extractedPreview.title,
        authors: [extractedPreview.author],
        section: extractedPreview.section,
        topics: extractedPreview.topics,
        date: extractedPreview.date,
        status: '已发布',
        rating: null,
        url: extractedPreview.url,
      }, ...articles])
      setExtractedPreview(null)
      setUrlInput('')
    }

    function handleManualSubmit() {
      if (!manualForm.title.trim() || !manualForm.author) return
      const id = 'a' + String(articles.length + 1).padStart(2, '0')
      setArticles([{
        id,
        title: manualForm.title.trim(),
        authors: [manualForm.author],
        section: manualForm.section,
        topics: manualForm.topics ? manualForm.topics.split('，').map(t => t.trim()).filter(Boolean) : [],
        date: manualForm.date || todayStr(),
        status: '已发布',
        rating: null,
        url: '',
      }, ...articles])
      setManualForm({ title: '', author: '', section: '时政组', topics: '', date: '' })
      setShowManualForm(false)
    }

    function handleRate(articleId, rating) {
      setArticles(articles.map(a => a.id === articleId ? { ...a, rating } : a))
    }

    // Filter articles
    let filtered = [...articles]
    if (articleSectionFilter !== '全部') filtered = filtered.filter(a => a.section === articleSectionFilter)
    if (articleRatingFilter !== '全部') {
      if (articleRatingFilter === '未评分') filtered = filtered.filter(a => a.rating === null)
      else filtered = filtered.filter(a => a.rating === parseInt(articleRatingFilter))
    }
    filtered.sort((a, b) => b.date.localeCompare(a.date))
    const displayed = filtered.slice(0, articlePage * 10)

    return (
      <div className="space-y-4">
        {/* URL input */}
        <div className="bg-white rounded-lg border border-neutral-200 p-5 space-y-3">
          <div className="flex gap-2">
            <input value={urlInput} onChange={e => setUrlInput(e.target.value)} placeholder="粘贴文章URL..." className="flex-1 border border-neutral-300 rounded px-3 py-2 text-sm" />
            <button onClick={handleExtract} disabled={extracting || !urlInput.trim()} className="bg-neutral-800 text-white rounded px-4 py-2 text-sm hover:bg-neutral-700 disabled:opacity-40">
              {extracting ? '提取中...' : '提取'}
            </button>
          </div>

          {/* Extracted preview */}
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
            <button onClick={() => setShowManualForm(!showManualForm)} className="text-neutral-500 hover:text-neutral-700">手动录入 →</button>
            <span className="text-neutral-400">数据接口: 支持外部爬虫 POST 接入</span>
          </div>

          {/* Manual form */}
          {showManualForm && (
            <div className="border border-neutral-200 rounded-lg p-4 space-y-3">
              <input value={manualForm.title} onChange={e => setManualForm({ ...manualForm, title: e.target.value })} placeholder="标题" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
              <select value={manualForm.author} onChange={e => setManualForm({ ...manualForm, author: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full bg-white">
                <option value="">选择作者</option>
                {members.filter(m => !m.archived && m.role === '记者').map(m => <option key={m.id} value={m.id}>{m.name} ({m.section})</option>)}
              </select>
              <select value={manualForm.section} onChange={e => setManualForm({ ...manualForm, section: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full bg-white">
                {sections.map(s => <option key={s}>{s}</option>)}
              </select>
              <input value={manualForm.topics} onChange={e => setManualForm({ ...manualForm, topics: e.target.value })} placeholder="话题标签（用中文逗号分隔）" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
              <input type="date" value={manualForm.date} onChange={e => setManualForm({ ...manualForm, date: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
              <button onClick={handleManualSubmit} className="bg-neutral-800 text-white rounded px-4 py-2 text-sm hover:bg-neutral-700">提交</button>
            </div>
          )}
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-3">
          <select value={articleSectionFilter} onChange={e => { setArticleSectionFilter(e.target.value); setArticlePage(1) }} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
            <option>全部</option>
            {sections.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={articleRatingFilter} onChange={e => { setArticleRatingFilter(e.target.value); setArticlePage(1) }} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
            <option value="全部">全部评分</option>
            {[5,4,3,2,1].map(r => <option key={r} value={r}>{r}星</option>)}
            <option value="未评分">未评分</option>
          </select>
          <span className="text-sm text-neutral-500">共{filtered.length}篇</span>
        </div>

        {/* Article cards */}
        <div className="space-y-3">
          {displayed.map(article => (
            <div key={article.id} className="bg-white rounded-lg border border-neutral-200 p-5">
              <div className="flex justify-between items-start">
                <div className="font-medium">{article.title}</div>
                {/* Star rating */}
                <div className="flex gap-0.5 ml-4 shrink-0">
                  {[1,2,3,4,5].map(star => (
                    <button key={star} onClick={() => handleRate(article.id, star)} className="text-lg leading-none">
                      <Star size={18} className={star <= (article.rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-neutral-300'} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2 text-sm text-neutral-500 flex-wrap">
                <span>{article.authors.map(getMemberName).join('、')}</span>
                <span>·</span>
                <span>{article.section}</span>
                {article.topics.map(t => <span key={t} className="bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded text-xs">{t}</span>)}
                <span>·</span>
                <span>{article.date}</span>
                <span className={`px-1.5 py-0.5 rounded text-xs ${statusBadge(article.status)}`}>{article.status}</span>
                {article.url && (
                  <a href={article.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline text-xs truncate max-w-60">{article.url}</a>
                )}
              </div>
            </div>
          ))}
        </div>

        {displayed.length < filtered.length && (
          <button onClick={() => setArticlePage(articlePage + 1)} className="w-full py-3 text-sm text-neutral-500 hover:text-neutral-700 bg-white rounded-lg border border-neutral-200">
            加载更多...
          </button>
        )}
      </div>
    )
  }

  // ═══════════════════════════════════════════
  // VIEW 4: 任务 (Tasks)
  // ═══════════════════════════════════════════

  function renderTasks() {
    const filteredTasks = taskSection === '全部' ? tasks : tasks.filter(t => t.section === taskSection)
    const todoTasks = filteredTasks.filter(t => t.status === 'todo')
    const inProgressTasks = filteredTasks.filter(t => t.status === 'inProgress')
    const doneTasks = filteredTasks.filter(t => t.status === 'done')
    const archivedTasks = filteredTasks.filter(t => t.status === 'archived')

    function dueColor(dueDate) {
      const days = daysBetween(todayStr(), dueDate)
      if (days < 0) return 'text-red-600'
      if (days <= 2) return 'text-red-600'
      if (days <= 5) return 'text-amber-600'
      return 'text-neutral-500'
    }

    function archiveCountdown(completedDate) {
      const daysSince = daysBetween(completedDate, todayStr())
      const remaining = 3 - daysSince
      return remaining > 0 ? `${remaining}天后归档` : '即将归档'
    }

    function handleDragStart(e, taskId) {
      setDraggedTaskId(taskId)
      e.dataTransfer.setData('text/plain', taskId)
      e.dataTransfer.effectAllowed = 'move'
    }

    function handleDragOver(e, col) {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      setDragOverCol(col)
    }

    function handleDragLeave() { setDragOverCol(null) }

    function handleDrop(e, targetStatus) {
      e.preventDefault()
      setDragOverCol(null)
      if (!draggedTaskId) return
      const task = tasks.find(t => t.id === draggedTaskId)
      if (!task) return

      // Only allow forward moves
      const order = ['todo', 'inProgress', 'done']
      const fromIdx = order.indexOf(task.status)
      const toIdx = order.indexOf(targetStatus)
      if (toIdx <= fromIdx) { setDraggedTaskId(null); return }

      setTasks(tasks.map(t => {
        if (t.id !== draggedTaskId) return t
        return { ...t, status: targetStatus, completedDate: targetStatus === 'done' ? todayStr() : t.completedDate }
      }))
      setDraggedTaskId(null)
    }

    function handleNewTask() {
      if (!newTask.title.trim() || !newTask.assigneeId) return
      const id = 't' + String(tasks.length + 1).padStart(2, '0')
      const assignee = getMember(newTask.assigneeId)
      setTasks([...tasks, {
        id,
        title: newTask.title.trim(),
        assigneeId: newTask.assigneeId,
        section: assignee?.section || taskSection || '时政组',
        status: 'todo',
        dueDate: newTask.dueDate || futureDays(7),
        completedDate: null,
      }])
      setNewTask({ title: '', assigneeId: '', dueDate: '' })
      setShowNewTask(false)
    }

    function futureDays(n) {
      return new Date(Date.now() + n * 86400000).toISOString().slice(0, 10)
    }

    function renderColumn(title, columnTasks, statusKey) {
      return (
        <div
          className={`flex-1 bg-neutral-100 rounded-lg p-3 min-h-64 transition-colors ${dragOverCol === statusKey ? 'bg-blue-50 ring-2 ring-blue-200' : ''}`}
          onDragOver={e => handleDragOver(e, statusKey)}
          onDragLeave={handleDragLeave}
          onDrop={e => handleDrop(e, statusKey)}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-medium text-sm">{title}</span>
            <span className="text-xs text-neutral-400 bg-white px-2 py-0.5 rounded-full">{columnTasks.length}</span>
          </div>
          <div className="space-y-2">
            {columnTasks.map(task => (
              <div
                key={task.id}
                draggable={statusKey !== 'done'}
                onDragStart={e => handleDragStart(e, task.id)}
                className={`bg-white rounded-lg border border-neutral-200 p-3 text-sm ${statusKey === 'done' ? 'opacity-60' : 'cursor-grab active:cursor-grabbing'} ${draggedTaskId === task.id ? 'opacity-40' : ''}`}
              >
                <div className="font-medium">{task.title}</div>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-neutral-500 text-xs">{getMemberName(task.assigneeId)}</span>
                  {statusKey === 'done' ? (
                    <span className="text-xs text-neutral-400">完成 · {archiveCountdown(task.completedDate)}</span>
                  ) : (
                    <span className={`text-xs ${dueColor(task.dueDate)}`}>{task.dueDate}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-4">
        {/* Controls */}
        <div className="flex items-center gap-3">
          <select value={taskSection} onChange={e => setTaskSection(e.target.value)} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
            <option>全部</option>
            {sections.map(s => <option key={s}>{s}</option>)}
          </select>
          <span className="text-sm text-neutral-400">已完成任务3天后自动归档</span>
          <div className="flex-1" />
          <button onClick={() => setShowArchive(!showArchive)} className="text-sm text-neutral-500 hover:text-neutral-700 flex items-center gap-1">
            <Archive size={14} /> 查看归档 ({archivedTasks.length})
          </button>
          <button onClick={() => { setNewTask({ title: '', assigneeId: '', dueDate: '' }); setShowNewTask(true) }} className="bg-neutral-800 text-white rounded px-3 py-1.5 text-sm hover:bg-neutral-700 flex items-center gap-1">
            <Plus size={14} /> 新建任务
          </button>
        </div>

        {/* Kanban */}
        <div className="flex gap-4">
          {renderColumn('待办', todoTasks, 'todo')}
          {renderColumn('进行中', inProgressTasks, 'inProgress')}
          {renderColumn('最近完成', doneTasks, 'done')}
        </div>

        {/* Archive */}
        {showArchive && archivedTasks.length > 0 && (
          <div className="bg-white rounded-lg border border-neutral-200">
            <div className="px-5 py-3 border-b border-neutral-200 font-medium text-sm">归档任务</div>
            {archivedTasks.map(t => (
              <div key={t.id} className="px-5 py-2.5 border-b border-neutral-50 text-sm flex justify-between opacity-60">
                <span>{t.title}</span>
                <span className="text-neutral-400">{getMemberName(t.assigneeId)} · 完成于 {t.completedDate}</span>
              </div>
            ))}
          </div>
        )}

        {/* New task modal */}
        {showNewTask && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowNewTask(false)}>
            <div className="bg-white rounded-lg p-6 w-96 space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center"><span className="font-medium">新建任务</span><button onClick={() => setShowNewTask(false)}><X size={16} /></button></div>
              <input value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} placeholder="任务标题" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
              <select value={newTask.assigneeId} onChange={e => setNewTask({ ...newTask, assigneeId: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full bg-white">
                <option value="">选择负责人</option>
                {members.filter(m => !m.archived && m.role === '记者' && (taskSection === '全部' || m.section === taskSection)).map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.section})</option>
                ))}
              </select>
              <input type="date" value={newTask.dueDate} onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
              <button onClick={handleNewTask} className="bg-neutral-800 text-white rounded px-4 py-2 text-sm w-full hover:bg-neutral-700">创建任务</button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ═══════════════════════════════════════════
  // MAIN RENDER
  // ═══════════════════════════════════════════

  const tabs = [
    { key: 'overview', label: '总览' },
    { key: 'people', label: '人员' },
    { key: 'articles', label: '稿件' },
    { key: 'tasks', label: '任务' },
  ]

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      {/* Nav bar */}
      <div className="bg-white border-b border-neutral-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <span className="text-lg font-medium">编辑部</span>
          <div className="flex gap-1">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveView(tab.key)}
                className={`px-4 py-1.5 rounded text-sm transition-colors ${activeView === tab.key ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-neutral-500">管理员</span>
          <div className="w-8 h-8 bg-neutral-200 rounded-full flex items-center justify-center text-sm text-neutral-600">陈</div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        {activeView === 'overview' && renderOverview()}
        {activeView === 'people' && renderPeople()}
        {activeView === 'articles' && renderArticles()}
        {activeView === 'tasks' && renderTasks()}
      </div>
    </div>
  )
}
