import { useState } from 'react'
import { Plus, Archive } from 'lucide-react'
import { sections, type Task } from '../data'
import { daysBetween, todayStr, futureDays } from '../utils/dates'
import Modal from '../components/common/Modal'
import SearchableSelect from '../components/common/SearchableSelect'

interface TasksProps {
  store: ReturnType<typeof import('../hooks/useStore').useStore>
}

export default function Tasks({ store }: TasksProps) {
  const { members, tasks, getMember, getMemberName, addTask, moveTask } = store

  const [section, setSection] = useState('全部')
  const [showArchive, setShowArchive] = useState(false)
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOverCol, setDragOverCol] = useState<string | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', assigneeId: '', dueDate: '' })

  const filtered = section === '全部' ? tasks : tasks.filter(t => t.section === section)
  const todoTasks = filtered.filter(t => t.status === 'todo')
  const inProgressTasks = filtered.filter(t => t.status === 'inProgress')
  const doneTasks = filtered.filter(t => t.status === 'done')
  const archivedTasks = filtered.filter(t => t.status === 'archived')

  const STATUS_ORDER: Task['status'][] = ['todo', 'inProgress', 'done']
  const STATUS_LABELS: Record<string, string> = { todo: '待办', inProgress: '进行中', done: '最近完成' }

  function dueColor(dueDate: string) {
    const days = daysBetween(todayStr(), dueDate)
    if (days < 0) return 'text-red-600'
    if (days <= 2) return 'text-red-600'
    if (days <= 5) return 'text-amber-600'
    return 'text-neutral-500'
  }

  function archiveCountdown(completedDate: string) {
    const daysSince = daysBetween(completedDate, todayStr())
    const remaining = 3 - daysSince
    return remaining > 0 ? `${remaining}天后归档` : '即将归档'
  }

  function handleDragStart(e: React.DragEvent, taskId: string) {
    setDraggedId(taskId)
    e.dataTransfer.setData('text/plain', taskId)
    e.dataTransfer.effectAllowed = 'move'
  }

  function handleDragOver(e: React.DragEvent, col: string) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverCol(col)
  }

  function handleDrop(e: React.DragEvent, targetStatus: Task['status']) {
    e.preventDefault()
    setDragOverCol(null)
    if (!draggedId) return
    moveTask(draggedId, targetStatus)
    setDraggedId(null)
  }

  function handleNewTask() {
    if (!newTask.title.trim() || !newTask.assigneeId) return
    const assignee = getMember(newTask.assigneeId)
    addTask({
      title: newTask.title.trim(),
      assigneeId: newTask.assigneeId,
      section: assignee?.section || section || '时政组',
      dueDate: newTask.dueDate || futureDays(7),
    })
    setNewTask({ title: '', assigneeId: '', dueDate: '' })
    setShowNew(false)
  }

  const assigneeOptions = members
    .filter(m => !m.archived && m.role === '记者' && (section === '全部' || m.section === section))
    .map(m => ({ id: m.id, label: m.name, sub: m.section }))

  function renderColumn(title: string, columnTasks: Task[], statusKey: Task['status']) {
    const curIdx = STATUS_ORDER.indexOf(statusKey)
    return (
      <div
        className={`flex-1 bg-neutral-100 rounded-lg p-3 min-h-48 sm:min-h-64 transition-colors ${dragOverCol === statusKey ? 'bg-blue-50 ring-2 ring-blue-200' : ''}`}
        onDragOver={e => handleDragOver(e, statusKey)}
        onDragLeave={() => setDragOverCol(null)}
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
              draggable
              onDragStart={e => handleDragStart(e, task.id)}
              className={`bg-white rounded-lg border border-neutral-200 p-3 text-sm cursor-grab active:cursor-grabbing select-none ${statusKey === 'done' ? 'opacity-60' : ''} ${draggedId === task.id ? 'opacity-40 scale-95' : ''} transition-all`}
            >
              <div className="font-medium">{task.title}</div>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-neutral-500 text-xs">{getMemberName(task.assigneeId)}</span>
                {statusKey === 'done' ? (
                  <span className="text-xs text-neutral-400">完成 · {archiveCountdown(task.completedDate!)}</span>
                ) : (
                  <span className={`text-xs ${dueColor(task.dueDate)}`}>{task.dueDate}</span>
                )}
              </div>
              <div className="flex gap-1.5 mt-2 sm:hidden">
                {curIdx > 0 && (
                  <button onClick={() => moveTask(task.id, STATUS_ORDER[curIdx - 1])} className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded hover:bg-neutral-200">
                    ← {STATUS_LABELS[STATUS_ORDER[curIdx - 1]]}
                  </button>
                )}
                {curIdx < STATUS_ORDER.length - 1 && (
                  <button onClick={() => moveTask(task.id, STATUS_ORDER[curIdx + 1])} className="text-xs bg-neutral-100 text-neutral-600 px-2 py-1 rounded hover:bg-neutral-200">
                    {STATUS_LABELS[STATUS_ORDER[curIdx + 1]]} →
                  </button>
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
      <div className="flex flex-wrap items-center gap-3">
        <select value={section} onChange={e => setSection(e.target.value)} className="border border-neutral-300 rounded px-3 py-1.5 text-sm bg-white">
          <option>全部</option>
          {sections.map(s => <option key={s}>{s}</option>)}
        </select>
        <span className="text-sm text-neutral-400 hidden sm:inline">已完成任务3天后自动归档</span>
        <div className="flex-1" />
        <button onClick={() => setShowArchive(!showArchive)} className="text-sm text-neutral-500 hover:text-neutral-700 flex items-center gap-1">
          <Archive size={14} /> 归档 ({archivedTasks.length})
        </button>
        <button onClick={() => { setNewTask({ title: '', assigneeId: '', dueDate: '' }); setShowNew(true) }} className="bg-neutral-800 text-white rounded px-3 py-1.5 text-sm hover:bg-neutral-700 flex items-center gap-1">
          <Plus size={14} /> 新建
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        {renderColumn('待办', todoTasks, 'todo')}
        {renderColumn('进行中', inProgressTasks, 'inProgress')}
        {renderColumn('最近完成', doneTasks, 'done')}
      </div>

      {showArchive && archivedTasks.length > 0 && (
        <div className="bg-white rounded-lg border border-neutral-200">
          <div className="px-5 py-3 border-b border-neutral-200 font-medium text-sm">归档任务</div>
          {archivedTasks.map(t => (
            <div key={t.id} className="px-4 sm:px-5 py-2.5 border-b border-neutral-50 text-sm flex flex-col sm:flex-row sm:justify-between gap-1 opacity-60">
              <span>{t.title}</span>
              <span className="text-neutral-400 text-xs sm:text-sm">{getMemberName(t.assigneeId)} · 完成于 {t.completedDate}</span>
            </div>
          ))}
        </div>
      )}

      <Modal open={showNew} onClose={() => setShowNew(false)} title="新建任务">
        <input value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} placeholder="任务标题" className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
        <SearchableSelect
          value={newTask.assigneeId}
          options={assigneeOptions}
          onSelect={id => setNewTask({ ...newTask, assigneeId: id })}
          placeholder="搜索负责人姓名..."
        />
        <input type="date" value={newTask.dueDate} onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })} className="border border-neutral-300 rounded px-3 py-2 text-sm w-full" />
        <button onClick={handleNewTask} className="bg-neutral-800 text-white rounded px-4 py-2 text-sm w-full hover:bg-neutral-700">创建任务</button>
      </Modal>
    </div>
  )
}
