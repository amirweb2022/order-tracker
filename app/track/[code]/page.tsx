"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const STATUSES = [
  "در حال ثبت سفارش",
  "در حال بارگیری",
  "پشت فنس",
  "ترخیص شده",
  "تحویل داده شده",
];

const STATUS_COLORS: Record<string, string> = {
  "در حال ثبت سفارش": "#3B82F6",
  "در حال بارگیری": "#F59E0B",
  "پشت فنس": "#F97316",
  "ترخیص شده": "#8B5CF6",
  "تحویل داده شده": "#10B981",
};
export type Order = {
  status: string;
  tracking_code: string;
  customer_name: string;
  order_description: string;
  updated_at: string;
};
export default function TrackPage() {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();
  const code = params.code;
  const fetchOneOrder = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/orders/${code}`);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setOrder(data);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchOneOrder();
  }, []);
  if (loading) return <div>در حال بارگذاری...</div>;
  if (!order) return <div>سفارشی پیدا نشد</div>;
  const currentIndex = STATUSES.indexOf(order.status);
  const progress = ((currentIndex + 1) / STATUSES.length) * 100;
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* هدر */}
        <div className="text-center mb-8">
          <p className="text-xs text-gray-400 mb-1">کد پیگیری</p>
          <p className="font-mono text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg inline-block">
            {order.tracking_code}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">
          {/* اطلاعات مشتری */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">نام مشتری</span>
              <span className="font-medium text-gray-900">
                {order.customer_name}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">شرح سفارش</span>
              <span className="font-medium text-gray-900">
                {order.order_description}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">وضعیت فعلی</span>
              <span
                className="text-sm font-semibold px-3 py-1 rounded-lg"
                style={{
                  backgroundColor: `${STATUS_COLORS[order.status]}15`,
                  color: STATUS_COLORS[order.status],
                }}
              >
                {order.status}
              </span>
            </div>
          </div>

          {/* پروگرس بار */}
          <div className="space-y-3">
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${progress}%`,
                  backgroundColor: STATUS_COLORS[order.status] || "#6B7280",
                }}
              />
            </div>
            <div className="flex justify-between">
              {STATUSES.map((status, i) => (
                <div
                  key={status}
                  className="flex flex-col items-center gap-1"
                  style={{ width: `${100 / STATUSES.length}%` }}
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full border-2"
                    style={{
                      backgroundColor:
                        i <= currentIndex
                          ? STATUS_COLORS[order.status]
                          : "#E5E7EB",
                      borderColor:
                        i <= currentIndex
                          ? STATUS_COLORS[order.status]
                          : "#E5E7EB",
                    }}
                  />
                  <span
                    className="text-center leading-tight"
                    style={{
                      fontSize: "9px",
                      color:
                        i === currentIndex
                          ? STATUS_COLORS[order.status]
                          : "#9CA3AF",
                    }}
                  >
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-gray-400">
            آخرین بروزرسانی:{" "}
            {new Date(order.updated_at).toLocaleDateString("fa-IR")}
          </p>
        </div>
      </div>
    </div>
  );
}
