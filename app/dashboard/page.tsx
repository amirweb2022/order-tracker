"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import OrderForm from "../../components/OrderForm";
import OrderTable from "../../components/OrderTable";

export type Order = {
  id: string;
  tracking_code: string;
  customer_name: string;
  order_description: string;
  status: string;
  created_at: string;
};

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const router = useRouter();
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/orders");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchOrders();
  }, []);
  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* هدر */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            داشبورد مدیریت سفارشات
          </h1>
          <button
            onClick={handleLogout}
            className="cursor-pointer px-3 py-1.5 rounded-md hover:scale-95 transition bg-red-100 text-red-600"
          >
            خروج
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* دکمه اضافه کردن سفارش */}
        <div className="flex justify-end">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-gray-900 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-800 transition cursor-pointer"
          >
            {showForm ? "× بستن فرم" : "+ افزودن سفارش"}
          </button>
        </div>

        {/* فرم */}
        {showForm && (
          <OrderForm
            onSuccess={() => {
              fetchOrders();
              setShowForm(false);
            }}
          />
        )}

        {/* جدول */}
        {loading ? (
          <div className="text-center text-gray-400 py-12">
            در حال بارگذاری...
          </div>
        ) : (
          <OrderTable orders={orders} onRefresh={fetchOrders} />
        )}
      </main>
    </div>
  );
}
