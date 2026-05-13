import { Header } from '@/components/layout/Header'
import { MusterilerList } from '@/components/admin/MusterilerList'
import { requireAdmin } from '@/lib/dal'

export default async function MusterilerPage() {
  await requireAdmin()
  return (
    <div className="flex flex-col flex-1">
      <Header baslik="Müşteriler" />
      <div className="flex-1 p-6">
        <MusterilerList />
      </div>
    </div>
  )
}
