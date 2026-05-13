import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'

export default async function Home() {
  const session = await getSession()
  if (!session) redirect('/giris')
  if (session.rol === 'ADMIN') redirect('/admin')
  redirect('/temsilci')
}
