import { sections, activityFeed, type Member, type Article, type Task, type ActivityEvent } from '../data'
import { todayStr } from '../utils/dates'
import { ratingColor, badgeStyle } from '../utils/formatting'

interface OverviewProps {
  store: ReturnType<typeof import('../hooks/useStore').useStore>
  onNavigate: (view: string) => void
}

interface StatCardProps {
  label: string
  value: number | string
  sub: string
  valueColor?: string
  subColor?: string
  onClick: () => void
}

interface SectionTableProps {
  sections: string[]
  members: Member[]
  articles: Article[]
  tasks: Task[]
}

interface ActivityFeedProps {
  events: ActivityEvent[]
}

export default function Overview({ store, onNavigate }: OverviewProps) {
  const { members, articles, tasks } = store
  const activeMembers = members.filter((m: Member) => !m.archived)
  const totalMembers = activeMembers.length
  const editorsCount = activeMembers.filter((m: Member) => m.role === '编辑').length
  const ratedArticles = articles.filter((a: Article) => a.rating !== null)
  const avgRating = ratedArticles.length > 0
    ? (ratedArticles.reduce((s: number, a: Article) => s + (a.rating ?? 0), 0) / ratedArticles.length).toFixed(1)
    : '-'
  const pendingTasks = tasks.filter((t: Task) => t.status === 'todo' || t.status === 'inProgress').length
  const overdueTasks = tasks.filter((t: Task) =>
    (t.status === 'todo' || t.status === 'inProgress') && t.dueDate < todayStr()
  ).length
  const completedTasks = tasks.filter((t: Task) => t.status === 'done' || t.status === 'archived').length

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="团队" value={totalMembers} sub={`${sections.length}个组 · ${editorsCount}位编辑`} onClick={() => onNavigate('people')} />
        <StatCard label="本月发稿" value={articles.length} sub={`均分 ${avgRating}`} onClick={() => onNavigate('articles')} />
        <StatCard label="待办任务" value={pendingTasks} valueColor="text-amber-600" sub={`${overdueTasks}项逾期`} subColor="text-red-500" onClick={() => onNavigate('tasks')} />
        <StatCard label="本月完成" value={completedTasks} valueColor="text-green-600" sub="任务完成" onClick={() => onNavigate('tasks')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionTable sections={sections} members={activeMembers} articles={articles} tasks={tasks} />
        <ActivityFeed events={activityFeed} />
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, valueColor, subColor, onClick }: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border border-neutral-200 p-4 sm:p-5 cursor-pointer hover:border-neutral-300 hover:shadow-sm transition-all active:scale-[0.98]"
    >
      <div className="text-xs sm:text-sm text-neutral-500">{label}</div>
      <div className={`text-2xl sm:text-3xl font-medium mt-1 ${valueColor || ''}`}>{value}</div>
      <div className={`text-xs sm:text-sm mt-1 ${subColor || 'text-neutral-400'}`}>{sub}</div>
    </div>
  )
}

function SectionTable({ sections, members, articles, tasks }: SectionTableProps) {
  return (
    <div className="lg:col-span-2 bg-white rounded-lg border border-neutral-200 overflow-x-auto">
      <div className="px-5 py-3 border-b border-neutral-200 flex justify-between items-center">
        <span className="font-medium">各组表现</span>
        <span className="text-sm text-neutral-400">本月</span>
      </div>
      <table className="w-full text-sm min-w-[360px]">
        <thead>
          <tr className="text-left text-neutral-500 border-b border-neutral-100">
            <th className="px-4 sm:px-5 py-2 font-normal">组别</th>
            <th className="px-2 sm:px-3 py-2 font-normal">人数</th>
            <th className="px-2 sm:px-3 py-2 font-normal">发稿</th>
            <th className="px-2 sm:px-3 py-2 font-normal">均分</th>
            <th className="px-2 sm:px-3 py-2 font-normal">逾期</th>
          </tr>
        </thead>
        <tbody>
          {sections.map((sec: string) => {
            const secMembers = members.filter((m: Member) => m.section === sec)
            const secArticles = articles.filter((a: Article) => a.section === sec)
            const secRated = secArticles.filter((a: Article) => a.rating !== null)
            const secAvg = secRated.length > 0
              ? (secRated.reduce((s: number, a: Article) => s + (a.rating ?? 0), 0) / secRated.length).toFixed(1)
              : '-'
            const secOverdue = tasks.filter((t: Task) =>
              t.section === sec && (t.status === 'todo' || t.status === 'inProgress') && t.dueDate < todayStr()
            ).length
            return (
              <tr key={sec} className="border-b border-neutral-50">
                <td className="px-4 sm:px-5 py-2.5">{sec}</td>
                <td className="px-2 sm:px-3 py-2.5">{secMembers.length}</td>
                <td className="px-2 sm:px-3 py-2.5">{secArticles.length}</td>
                <td className={`px-2 sm:px-3 py-2.5 ${secAvg !== '-' ? ratingColor(parseFloat(secAvg)) : ''}`}>{secAvg}</td>
                <td className={`px-2 sm:px-3 py-2.5 ${secOverdue > 0 ? 'text-red-600' : 'text-green-600'}`}>{secOverdue}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function ActivityFeed({ events }: ActivityFeedProps) {
  return (
    <div className="bg-white rounded-lg border border-neutral-200">
      <div className="px-4 sm:px-5 py-3 border-b border-neutral-200 font-medium text-sm sm:text-base">最近动态</div>
      <div className="max-h-80 overflow-y-auto">
        {events.map((ev: ActivityEvent) => (
          <div key={ev.id} className="px-4 sm:px-5 py-2.5 border-b border-neutral-50 text-sm">
            <div className="flex items-start gap-2">
              <span className={`px-1.5 py-0.5 rounded text-xs whitespace-nowrap ${badgeStyle(ev.type)}`}>{ev.type}</span>
              <span className="text-neutral-700 flex-1 break-words min-w-0">
                {ev.description}
                {ev.rating !== null && <span className="ml-1 text-amber-500">{'★'.repeat(ev.rating)}</span>}
              </span>
            </div>
            <div className="text-neutral-400 text-xs mt-1">{ev.timestamp}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
