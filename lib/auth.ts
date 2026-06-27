import { cookies } from 'next/headers'

const SESSION_COOKIE = 'admin_session'
const SECRET = process.env.ADMIN_SESSION_SECRET!

export async function setAdminSession() {
  const cookieStore = await cookies()
  const token = Buffer.from(SECRET + Date.now()).toString('base64')
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 8, // 8 ساعت
    path: '/',
  })
  return token
}

export async function getAdminSession(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return false
  // بررسی اینکه توکن با سکرت ما شروع میشه
  const decoded = Buffer.from(token, 'base64').toString('utf-8')
  return decoded.startsWith(SECRET)
}

export async function clearAdminSession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}