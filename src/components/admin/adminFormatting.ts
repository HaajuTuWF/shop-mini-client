import { formatPrice } from "../../utils/format";

export const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Chờ xử lý" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "shipping", label: "Đang giao" },
  { value: "completed", label: "Hoàn tất" },
  { value: "cancelled", label: "Đã hủy" },
] as const;

export function orderStatusLabel(status: string) {
  return (
    ORDER_STATUS_OPTIONS.find((option) => option.value === status)?.label ||
    status
  );
}

export function formatAdminDate(value: string) {
  return new Date(value).toLocaleString("vi-VN");
}

export { formatPrice };
