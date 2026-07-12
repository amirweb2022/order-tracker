"use client";

import { Order } from "@/app/dashboard/page";
import { useEffect, useState } from "react";

type Props = {
  order: Order | null;
  open: boolean;
  loading: boolean;
  onClose: () => void;
  onSave: (
    id: string,
    data: {
      customer_name: string;
      order_description: string;
    },
  ) => void;
  editData: {
    customer_name: string;
    order_description: string;
  };

  setEditData: React.Dispatch<
    React.SetStateAction<{
      customer_name: string;
      order_description: string;
    }>
  >;
};

export default function EditOrderModal({
  order,
  open,
  loading,
  onClose,
  onSave,
  editData,
  setEditData,
}: Props) {
  const [formData, setFormData] = useState({
    customer_name: "",
    order_description: "",
  });
  useEffect(() => {
    if (order) {
      setCustomerName(order.customer_name);
      setDescription(order.order_description);
    }
  }, [order]);

  if (!open || !order) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-5">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6">
        <h2 className="text-xl font-semibold">ویرایش سفارش</h2>
        <div className="space-y-4 mt-6">
          <div>
            <label className="text-sm text-gray-600">نام مشتری</label>

            <input
              value={editData.customer_name}
              onChange={(e) =>
                setEditData((prev) => ({
                  ...prev,
                  customer_name: e.target.value,
                }))
              }
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div>
            <label className="text-sm text-gray-600">شرح سفارش</label>

            <textarea
              rows={4}
              value={editData.order_description}
              onChange={(e) =>
                setEditData((prev) => ({
                  ...prev,
                  order_description: e.target.value,
                }))
              }
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gray-100"
          >
            لغو
          </button>

          <button
            disabled={loading}
            onClick={() => onSave(order.id, editData)}
            className="px-5 py-2 rounded-xl bg-black text-white"
          >
            {loading ? "درحال ذخیره..." : "ذخیره"}
          </button>
        </div>
      </div>
    </div>
  );
}
