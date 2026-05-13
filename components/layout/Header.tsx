import { ThemeToggle } from './ThemeToggle'
import { Bell } from 'lucide-react'

type Props = {
  baslik: string
  gecikmisSayisi?: number
}

export function Header({ baslik, gecikmisSayisi }: Props) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
      <h1 className="text-lg font-semibold text-foreground">{baslik}</h1>
      <div className="flex items-center gap-2">
        {gecikmisSayisi != null && gecikmisSayisi > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20">
            <Bell className="w-3.5 h-3.5 text-red-400 alarm-pulse" />
            <span className="text-xs font-medium text-red-400">{gecikmisSayisi} Gecikmiş</span>
          </div>
        )}
        <ThemeToggle />
      </div>
    </header>
  )
}
