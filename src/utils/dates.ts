export function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000)
}

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function futureDays(n: number): string {
  return new Date(Date.now() + n * 86400000).toISOString().slice(0, 10)
}
