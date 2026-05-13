import { Header } from '@/components/layout/Header'
import { AdminDashboard } from '@/components/admin/AdminDashboard'
import { requireAdmin } from '@/lib/dal'

export default async function AdminPage() {
  await requireAdmin()
  return (
    <div className="flex flex-col flex-1">
      <Header baslik="Genel Bakış" />
      <div className="flex-1 p-6">
        <AdminDashboard />
      </div>
    </div>
  )
}
