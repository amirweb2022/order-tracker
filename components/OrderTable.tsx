"use client";

import { useState } from "react";
import { Order } from "@/app/dashboard/page";

const STATUSES = [
  "در حال ثبت سفارش",
  "در حال بارگیری",
  "پشت فنس",
  "ترخیص شده",
  "تحویل داده شده",
];

const STATUS_COLORS: Record<string, string> = {
  "در حال ثبت سفارش": "bg-blue-50 text-blue-700",
  "در حال بارگیری": "bg-yellow-50 text-yellow-700",
  "پشت فنس": "bg-orange-50 text-orange-700",
  "ترخیص شده": "bg-purple-50 text-purple-700",
  "تحویل داده شده": "bg-green-50 text-green-700",
};

type Props = {
  orders: Order[];
  onRefresh: () => void;
};

export default function OrderTable({ orders, onRefresh }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({
    customer_name: "",
    order_description: "",
  });
  const [statusSelections, setStatusSelections] = useState<
    Record<string, string>
  >({});

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`آیا مطمئن هستید که می‌خواهید سفارش «${name}» را حذف کنید؟`))
      return;

    await fetch(`/api/orders/${id}`, { method: "DELETE" });
    onRefresh();
  };

  const handleEdit = (order: Order) => {
    setEditingId(order.id);
    setEditData({
      customer_name: order.customer_name,
      order_description: order.order_description,
    });
  };

  const handleEditSave = async (id: string) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editData),
    });
    setEditingId(null);
    onRefresh();
  };
  const handleStatusChange = async (id: string, currentStatus: string) => {
    const newStatus = statusSelections[id] ?? currentStatus;
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    onRefresh();
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
        هنوز هیچ سفارشی ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-gray-50">
        <h2 className="font-semibold text-gray-900">
          لیست سفارشات ({orders.length})
        </h2>
      </div>
      <div className="overflow-x-auto">
        {orders.length > 0 ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs">
                <th className="text-right px-4 py-3 font-medium">نام مشتری</th>
                <th className="text-right px-4 py-3 font-medium">شرح سفارش</th>
                <th className="text-right px-4 py-3 font-medium">وضعیت فعلی</th>
                <th className="text-right px-4 py-3 font-medium">
                  تغییر وضعیت
                </th>
                <th className="text-right px-4 py-3 font-medium">
                  لینک پیگیری
                </th>
                <th className="text-right px-4 py-3 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders?.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/50 transition">
                  {/* نام مشتری */}
                  <td className="px-4 py-4">
                    {editingId === order.id ? (
                      <input
                        value={editData.customer_name}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            customer_name: e.target.value,
                          })
                        }
                        className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                      />
                    ) : (
                      <span className="font-medium text-gray-900">
                        {order.customer_name}
                      </span>
                    )}
                  </td>

                  {/* شرح سفارش */}
                  <td className="px-4 py-4">
                    {editingId === order.id ? (
                      <input
                        value={editData.order_description}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            order_description: e.target.value,
                          })
                        }
                        className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                      />
                    ) : (
                      <span className="text-gray-700">
                        {order.order_description}
                      </span>
                    )}
                  </td>

                  {/* وضعیت */}
                  <td className="px-4 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600"}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  {/* تغییر وضعیت */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <select
                        value={statusSelections[order.id] ?? order.status}
                        onChange={(e) =>
                          setStatusSelections({
                            ...statusSelections,
                            [order.id]: e.target.value,
                          })
                        }
                        className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() =>
                          handleStatusChange(order.id, order.status)
                        }
                        className="text-xs bg-gray-900 text-white px-3 py-1.5 rounded-lg hover:bg-gray-800 transition whitespace-nowrap"
                      >
                        تایید
                      </button>
                    </div>
                  </td>

                  {/* لینک پیگیری */}
                  <td className="px-4 py-4">
                    <button
                      onClick={() => {
                        const url = `${origin}/track/${order.tracking_code}`;
                        navigator.clipboard.writeText(url);
                        alert("لینک کپی شد!");
                      }}
                      className="text-xs text-blue-600 hover:text-blue-800 underline underline-offset-2 transition"
                    >
                      کپی لینک
                    </button>
                  </td>

                  {/* عملیات */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      {editingId === order.id ? (
                        <>
                          <button
                            onClick={() => handleEditSave(order.id)}
                            className="text-xs text-green-600 hover:text-green-800 font-medium"
                          >
                            ذخیره
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="text-xs text-gray-400 hover:text-gray-600"
                          >
                            لغو
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEdit(order)}
                            className="text-xs text-gray-600 hover:text-gray-900 font-medium"
                          >
                            ویرایش
                          </button>
                          <button
                            onClick={() =>
                              handleDelete(order.id, order.customer_name)
                            }
                            className="text-xs text-red-500 hover:text-red-700 font-medium"
                          >
                            حذف
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          "چیزی یافت نشد!"
        )}
      </div>
    </div>
  );
}
