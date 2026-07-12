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
  // شناسه سفارشی که مودال ویرایش برایش باز است (null یعنی مودال بسته است)
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editData, setEditData] = useState({
    customer_name: "",
    order_description: "",
  });
  const [editSaving, setEditSaving] = useState(false);

  // به جای یک لودینگ سراسری، هر عملیات را جدا برای هر سفارش دنبال می‌کنیم
  // تا فقط ردیف/کارت مربوطه غیرفعال شود، نه کل جدول
  const [actionState, setActionState] = useState<
    Record<string, "delete" | "status" | undefined>
  >({});
  const [statusSelections, setStatusSelections] = useState<
    Record<string, string>
  >({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const setBusy = (id: string, kind: "delete" | "status" | undefined) =>
    setActionState((prev) => ({ ...prev, [id]: kind }));

  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setBusy(id, "delete");
    try {
      await fetch(`/api/orders/${id}`, { method: "DELETE" });
      onRefresh();
    } finally {
      setBusy(id, undefined);
      setDeleteTarget(null);
    }
  };

  const openEdit = (order: Order) => {
    setEditingOrder(order);
    setEditData({
      customer_name: order.customer_name,
      order_description: order.order_description,
    });
  };

  const closeEdit = () => {
    if (editSaving) return;
    setEditingOrder(null);
  };

  const handleEditSave = async () => {
    if (!editingOrder) return;
    setEditSaving(true);
    try {
      await fetch(`/api/orders/${editingOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData),
      });
      onRefresh();
      setEditingOrder(null);
    } finally {
      setEditSaving(false);
    }
  };

  const handleStatusChange = async (id: string, currentStatus: string) => {
    const newStatus = statusSelections[id] ?? currentStatus;
    if (newStatus === currentStatus) return;
    setBusy(id, "status");
    try {
      await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      onRefresh();
    } finally {
      setBusy(id, undefined);
    }
  };

  const handleCopyLink = (order: Order) => {
    const url = `${origin}/track/${order.tracking_code}`;
    navigator.clipboard.writeText(url);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId((prev) => (prev === order.id ? null : prev)), 1800);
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

      {/* نمای جدول - فقط از سایز md به بالا */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs">
              <th className="text-right px-4 py-3 font-medium">نام مشتری</th>
              <th className="text-right px-4 py-3 font-medium">شرح سفارش</th>
              <th className="text-right px-4 py-3 font-medium">وضعیت فعلی</th>
              <th className="text-right px-4 py-3 font-medium">تغییر وضعیت</th>
              <th className="text-right px-4 py-3 font-medium">لینک پیگیری</th>
              <th className="text-right px-4 py-3 font-medium">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.map((order) => {
              const busy = actionState[order.id];
              const hasStatusChange =
                (statusSelections[order.id] ?? order.status) !== order.status;
              return (
                <tr key={order.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-4 py-4">
                    <span className="font-medium text-gray-900">
                      {order.customer_name}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span className="text-gray-700">
                      {order.order_description}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600"}`}
                    >
                      {order.status}
                    </span>
                  </td>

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
                        disabled={!!busy}
                        className="border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white disabled:opacity-50"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleStatusChange(order.id, order.status)}
                        disabled={!!busy || !hasStatusChange}
                        className="text-xs bg-gray-900 text-white px-3 py-1.5 rounded-lg cursor-pointer hover:bg-gray-800 transition whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {busy === "status" ? "در حال ثبت..." : "تایید"}
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <button
                      onClick={() => handleCopyLink(order)}
                      className="text-xs cursor-pointer px-3 py-1.5 bg-blue-50 text-blue-600 hover:scale-95 rounded-md transition min-w-[84px]"
                    >
                      {copiedId === order.id ? "کپی شد ✓" : "کپی لینک"}
                    </button>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEdit(order)}
                        disabled={!!busy}
                        className="text-xs bg-orange-50 text-orange-600 px-3 py-1.5 rounded-md cursor-pointer hover:scale-95 font-medium disabled:opacity-50"
                      >
                        ویرایش
                      </button>
                      <button
                        onClick={() => setDeleteTarget(order)}
                        disabled={!!busy}
                        className="text-xs bg-red-50 px-3 py-1.5 text-red-600 hover:scale-95 cursor-pointer font-medium rounded-md disabled:opacity-50"
                      >
                        {busy === "delete" ? "در حال حذف..." : "حذف"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* نمای کارتی - فقط زیر md، برای موبایل */}
      <div className="md:hidden divide-y divide-gray-50">
        {orders.map((order) => {
          const busy = actionState[order.id];
          const hasStatusChange =
            (statusSelections[order.id] ?? order.status) !== order.status;
          return (
            <div key={order.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-gray-900">
                    {order.customer_name}
                  </div>
                  <div className="text-gray-500 text-sm mt-0.5">
                    {order.order_description}
                  </div>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600"}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={statusSelections[order.id] ?? order.status}
                  onChange={(e) =>
                    setStatusSelections({
                      ...statusSelections,
                      [order.id]: e.target.value,
                    })
                  }
                  disabled={!!busy}
                  className="flex-1 border border-gray-200 rounded-lg px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-gray-900 bg-white disabled:opacity-50"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handleStatusChange(order.id, order.status)}
                  disabled={!!busy || !hasStatusChange}
                  className="text-xs bg-gray-900 text-white px-3 py-2 rounded-lg cursor-pointer hover:bg-gray-800 transition whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {busy === "status" ? "در حال ثبت..." : "تایید"}
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => handleCopyLink(order)}
                  className="flex-1 text-xs cursor-pointer px-3 py-2 bg-blue-50 text-blue-600 active:scale-95 rounded-md transition"
                >
                  {copiedId === order.id ? "کپی شد ✓" : "کپی لینک"}
                </button>
                <button
                  onClick={() => openEdit(order)}
                  disabled={!!busy}
                  className="flex-1 text-xs bg-orange-50 text-orange-600 px-3 py-2 rounded-md cursor-pointer active:scale-95 font-medium disabled:opacity-50"
                >
                  ویرایش
                </button>
                <button
                  onClick={() => setDeleteTarget(order)}
                  disabled={!!busy}
                  className="flex-1 text-xs bg-red-50 px-3 py-2 text-red-600 active:scale-95 cursor-pointer font-medium rounded-md disabled:opacity-50"
                >
                  {busy === "delete" ? "در حال حذف..." : "حذف"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* مودال ویرایش */}
      {editingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={closeEdit}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900">ویرایش سفارش</h3>
              <button
                onClick={closeEdit}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none cursor-pointer"
                aria-label="بستن"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  نام مشتری
                </label>
                <input
                  autoFocus
                  value={editData.customer_name}
                  onChange={(e) =>
                    setEditData({ ...editData, customer_name: e.target.value })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  شرح سفارش
                </label>
                <textarea
                  rows={3}
                  value={editData.order_description}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      order_description: e.target.value,
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 resize-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 mt-6">
              <button
                onClick={handleEditSave}
                disabled={
                  editSaving || !editData.customer_name.trim()
                }
                className="flex-1 bg-gray-900 text-white text-sm py-2.5 rounded-lg cursor-pointer hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
              </button>
              <button
                onClick={closeEdit}
                disabled={editSaving}
                className="px-4 py-2.5 text-sm text-gray-500 hover:text-gray-700 cursor-pointer disabled:opacity-50"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}

      {/* مودال تایید حذف */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-semibold text-gray-900 mb-2">حذف سفارش</h3>
            <p className="text-sm text-gray-500 mb-6">
              آیا مطمئن هستید که می‌خواهید سفارش «{deleteTarget.customer_name}»
              را حذف کنید؟ این عملیات قابل بازگشت نیست.
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDeleteConfirmed}
                disabled={actionState[deleteTarget.id] === "delete"}
                className="flex-1 bg-red-600 text-white text-sm py-2.5 rounded-lg cursor-pointer hover:bg-red-700 transition disabled:opacity-50"
              >
                {actionState[deleteTarget.id] === "delete"
                  ? "در حال حذف..."
                  : "بله، حذف شود"}
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={actionState[deleteTarget.id] === "delete"}
                className="px-4 py-2.5 text-sm text-gray-500 hover:text-gray-700 cursor-pointer disabled:opacity-50"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}