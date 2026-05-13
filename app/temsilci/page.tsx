import { Header } from '@/components/layout/Header'
import { BorcTakip } from '@/components/temsilci/BorcTakip'
import { requireTemsilci } from '@/lib/dal'

export default async function TemsilciPage() {
  await requireTemsilci()
  return (
    <div className="flex flex-col flex-1">
      <Header baslik="Borç Takip" />
      <div className="flex-1 p-6">
        <BorcTakip />
      </div>
    </div>
  )
}
