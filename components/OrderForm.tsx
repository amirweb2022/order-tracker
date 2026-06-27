'use client'

import { useState } from 'react'

export default function OrderForm({ onSuccess }: { onSuccess: () => void }) {
  const [customerName, setCustomerName] = useState('')
  const [orderDescription, setOrderDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: customerName,
        order_description: orderDescription,
      }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'خطا در ثبت سفارش')
      setLoading(false)
      return
    }

    setCustomerName('')
    setOrderDescription('')
    setLoading(false)
    onSuccess()
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
      <h2 className="font-semibold text-gray-900 mb-5">ثبت سفارش جدید</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">نام مشتری</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
              placeholder="مثلاً: علی رضایی"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">شرح سفارش</label>
            <input
              type="text"
              value={orderDescription}
              onChange={(e) => setOrderDescription(e.target.value)}
              required
              placeholder="مثلاً: ۱۰ عدد لپ‌تاپ"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm transition"
            />
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-500">
          وضعیت پیش‌فرض: <span className="font-medium text-gray-700">در حال ثبت سفارش</span>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3">{error}</div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-gray-900 text-white px-6 py-2.5 cursor-pointer rounded-xl text-sm font-medium hover:bg-gray-800 transition disabled:opacity-50"
          >
            {loading ? 'در حال ثبت...' : 'تایید و ثبت سفارش'}
          </button>
        </div>
      </form>
    </div>
  )
}