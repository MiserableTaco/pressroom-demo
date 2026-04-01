import { useState } from 'react'
import { initialMembers, initialArticles, initialTasks, type Member, type Article, type Task } from '../data'
import { todayStr } from '../utils/dates'

interface MemberStats {
  articleCount: number
  avgRating: number | null
  tasksTotal: number
  tasksCompleted: number
  overdue: number
  recentArticle: Article | null
}

export function useStore() {
  const [members, setMembers] = useState<Member[]>(initialMembers)
  const [articles, setArticles] = useState<Article[]>(initialArticles)
  const [tasks, setTasks] = useState<Task[]>(initialTasks)

  function getMember(id: string): Member | undefined {
    return members.find(m => m.id === id)
  }

  function getMemberName(id: string): string {
    return getMember(id)?.name || '未知'
  }

  function memberStats(memberId: string): MemberStats {
    const memberArticles = articles.filter(a => a.authors.includes(memberId))
    const rated = memberArticles.filter(a => a.rating !== null)
    const avgRating = rated.length > 0
      ? rated.reduce((s, a) => s + (a.rating as number), 0) / rated.length
      : null
    const memberTasks = tasks.filter(t => t.assigneeId === memberId && t.status !== 'archived')
    const completed = memberTasks.filter(t => t.status === 'done').length
    const overdue = memberTasks.filter(t => t.status !== 'done' && t.dueDate < todayStr()).length
    const recentArticle = memberArticles.sort((a, b) => b.date.localeCompare(a.date))[0] || null
    return {
      articleCount: memberArticles.length,
      avgRating,
      tasksTotal: memberTasks.length,
      tasksCompleted: completed,
      overdue,
      recentArticle,
    }
  }

  function addMember(member: Omit<Member, 'id' | 'joinDate' | 'archived'>): void {
    const id = 'm' + String(members.length + 1).padStart(2, '0')
    setMembers([...members, { id, ...member, joinDate: todayStr(), archived: false }])
  }

  function removeMember(id: string): void {
    setMembers(members.map(m => m.id === id ? { ...m, archived: true } : m))
  }

  function addArticle(article: Omit<Article, 'id'>): void {
    const id = 'a' + String(articles.length + 1).padStart(2, '0')
    setArticles([{ id, ...article }, ...articles])
  }

  function rateArticle(articleId: string, rating: number): void {
    setArticles(articles.map(a => a.id === articleId ? { ...a, rating } : a))
  }

  function addTask(task: Omit<Task, 'id' | 'status' | 'completedDate'>): void {
    const id = 't' + String(tasks.length + 1).padStart(2, '0')
    setTasks([...tasks, { id, ...task, status: 'todo' as const, completedDate: null }])
  }

  function moveTask(taskId: string, targetStatus: Task['status']): void {
    const task = tasks.find(t => t.id === taskId)
    if (!task || task.status === targetStatus) return
    setTasks(tasks.map(t => {
      if (t.id !== taskId) return t
      return { ...t, status: targetStatus, completedDate: targetStatus === 'done' ? todayStr() : null }
    }))
  }

  return {
    members, articles, tasks,
    getMember, getMemberName, memberStats,
    addMember, removeMember,
    addArticle, rateArticle,
    addTask, moveTask,
  }
}
