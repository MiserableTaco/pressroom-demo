export function ratingColor(r: number): string {
  if (r >= 4) return 'text-green-600'
  if (r >= 3) return 'text-neutral-600'
  if (r >= 2) return 'text-amber-600'
  return 'text-red-600'
}

const BADGE_MAP: Record<string, string> = {
  '发布': 'bg-green-100 text-green-700',
  '完成': 'bg-green-100 text-green-700',
  '分配': 'bg-purple-100 text-purple-700',
  '新增': 'bg-blue-100 text-blue-700',
  '逾期': 'bg-red-100 text-red-700',
}

export function badgeStyle(type: string): string {
  return BADGE_MAP[type] || 'bg-neutral-100 text-neutral-700'
}
