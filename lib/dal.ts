import { getSession } from './session'
import { redirect } from 'next/navigation'

export async function requireAdmin() {
  const session = await getSession()
  if (!session) redirect('/giris')
  if (session.rol !== 'ADMIN') redirect('/temsilci')
  return session
}

export async function requireTemsilci() {
  const session = await getSession()
  if (!session) redirect('/giris')
  return session
}

export async function requireAuth() {
  const session = await getSession()
  if (!session) redirect('/giris')
  return session
}
