import { requireTemsilci } from '@/lib/dal'
import { Sidebar } from '@/components/layout/Sidebar'

export default async function TemsilciLayout({ children }: { children: React.ReactNode }) {
  const session = await requireTemsilci()

  return (
    <div className="flex min-h-screen">
      <Sidebar rol={session.rol} ad={session.ad} email={session.email} />
      <main className="flex-1 flex flex-col min-w-0">{children}</main>
    </div>
  )
}
