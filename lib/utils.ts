import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function getDebtAgeDays(dueDate: Date | string): number {
  const due = new Date(dueDate)
  const now = new Date()
  const diff = now.getTime() - due.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

export function getDebtAgeLabel(days: number): { label: string; color: string; bg: string } {
  if (days <= 0) return { label: 'Güncel', color: 'text-emerald-400', bg: 'bg-emerald-400/10' }
  if (days <= 30) return { label: `${days}g gecikmiş`, color: 'text-amber-400', bg: 'bg-amber-400/10' }
  if (days <= 60) return { label: `${days}g gecikmiş`, color: 'text-orange-400', bg: 'bg-orange-400/10' }
  return { label: `${days}g gecikmiş`, color: 'text-red-400', bg: 'bg-red-400/10' }
}

export function getDebtStatusLabel(durum: string): string {
  const map: Record<string, string> = {
    BEKLIYOR: 'Bekliyor',
    KISMI: 'Kısmi Ödendi',
    ODENDI: 'Ödendi',
    GECIKTI: 'Gecikmiş',
  }
  return map[durum] ?? durum
}
