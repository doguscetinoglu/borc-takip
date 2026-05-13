'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Users, CreditCard, UserCog,
  TrendingUp, LogOut, ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  rol: 'ADMIN' | 'TEMSILCI'
  ad: string
  email: string
}

const adminNavItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'Genel Bakış' },
  { href: '/admin/musteriler', icon: Users, label: 'Müşteriler' },
  { href: '/admin/odemeler', icon: CreditCard, label: 'Ödemeler' },
  { href: '/admin/kullanicilar', icon: UserCog, label: 'Kullanıcılar' },
]

const temsilciNavItems = [
  { href: '/temsilci', icon: LayoutDashboard, label: 'Borç Takip' },
]

export function Sidebar({ rol, ad, email }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const navItems = rol === 'ADMIN' ? adminNavItems : temsilciNavItems

  async function handleCikis() {
    await fetch('/api/auth/cikis', { method: 'POST' })
    router.push('/giris')
    router.refresh()
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen border-r border-border bg-card">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-border">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shrink-0 shadow-md">
          <TrendingUp className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-foreground">Vade Takip</p>
          <p className="text-[10px] text-muted-foreground">
            {rol === 'ADMIN' ? 'Yönetici Paneli' : 'Temsilci Paneli'}
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(item => {
          const active = pathname === item.href
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group',
                  active
                    ? 'bg-indigo-500/15 text-indigo-400 dark:text-indigo-300'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <item.icon className={cn('w-4 h-4 shrink-0', active && 'text-indigo-400 dark:text-indigo-300')} />
                <span className="flex-1">{item.label}</span>
                {active && <ChevronRight className="w-3 h-3 text-indigo-400 dark:text-indigo-300" />}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      {/* User + logout */}
      <div className="px-3 py-4 border-t border-border space-y-1">
        <div className="px-3 py-2">
          <p className="text-sm font-medium text-foreground truncate">{ad}</p>
          <p className="text-xs text-muted-foreground truncate">{email}</p>
        </div>
        <button
          onClick={handleCikis}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-red-500/10 hover:text-red-400 transition-all duration-150"
        >
          <LogOut className="w-4 h-4" />
          Çıkış Yap
        </button>
      </div>
    </aside>
  )
}
