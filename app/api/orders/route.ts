import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getAdminSession } from '@/lib/auth'
import { nanoid } from 'nanoid'

export async function GET() {
  const isAdmin = await getAdminSession()
  if (!isAdmin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 401 })

  const { data, error } = await supabaseAdmin
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const isAdmin = await getAdminSession()
  if (!isAdmin) return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 401 })

  const { customer_name, order_description } = await request.json()

  if (!customer_name || !order_description) {
    return NextResponse.json({ error: 'اطلاعات ناقص است' }, { status: 400 })
  }

  const tracking_code = nanoid(12) // کد تصادفی مثل: dfjsk3kL9mQp

  const { data, error } = await supabaseAdmin
    .from('orders')
    .insert({
      customer_name,
      order_description,
      tracking_code,
      status: 'در حال ثبت سفارش',
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}