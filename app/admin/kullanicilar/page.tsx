import { Header } from '@/components/layout/Header'
import { KullanicilarPanel } from '@/components/admin/KullanicilarPanel'
import { requireAdmin } from '@/lib/dal'

export default async function KullanicilarPage() {
  await requireAdmin()
  return (
    <div className="flex flex-col flex-1">
      <Header baslik="Kullanıcılar" />
      <div className="flex-1 p-6">
        <KullanicilarPanel />
      </div>
    </div>
  )
}
