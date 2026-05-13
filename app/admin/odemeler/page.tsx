import { Header } from '@/components/layout/Header'
import { OdemelerList } from '@/components/admin/OdemelerList'
import { requireAdmin } from '@/lib/dal'

export default async function OdemelerPage() {
  await requireAdmin()
  return (
    <div className="flex flex-col flex-1">
      <Header baslik="Ödemeler" />
      <div className="flex-1 p-6">
        <OdemelerList />
      </div>
    </div>
  )
}
