import type { User } from "@/lib/api";
import { states, type Batch } from "./common";
import {
  PlusCircle,
  Sprout,
  Send,
  AlertTriangle,
  PackageCheck,
  ScanSearch,
  QrCode,
  Truck,
  ShieldAlert,
  OctagonAlert,
  Ban,
  FileWarning,
  Boxes,
  LayoutDashboard,
  type LucideIcon,
} from "lucide-react";
export const home = "/batches/overview",
  list = "/batches";
export const statusLink = (s: string) => list + "?status=" + s;
export type Queue = {
  label: string;
  href: string;
  icon: LucideIcon;
  match?: (b: Batch) => boolean;
  tone?: string;
  action?: string;
};
export const overview = {
  label: "Bảng điều khiển",
  href: home,
  icon: LayoutDashboard,
};
export const all = {
  label: "Quản lý lô rau",
  href: list,
  icon: Boxes,
  match: () => true,
};
export const issues: Queue = {
  label: "Loại bỏ / Thu hồi",
  href: list + "?group=issues",
  icon: AlertTriangle,
  match: (b) => ["REJECTED", "RECALLED"].includes(b.status),
};
export const flag: Queue = {
  label: "Cảnh báo nâng hạng AI",
  href: list + "?flag=1",
  icon: ShieldAlert,
  match: (b) => b.overrideFlagged === true,
  tone: "bg-orange-100 text-orange-800!",
  action: "Kiểm tra",
};
const uncertified: Queue = {
  label: "Chưa gắn chứng nhận",
  href: list + "?uncertified=1",
  icon: FileWarning,
  match: (b) => !b.certificates.length && b.status !== "RECALLED",
  action: "Gắn chứng nhận / Kiểm tra",
};
const distribution: Queue = {
  label: "Vận chuyển & bày bán",
  href: list + "?group=distribution",
  icon: Truck,
  match: (b) => ["PACKED", "ON_SALE"].includes(b.status),
};
export function statusQueue(
  user: User,
  status: string,
  label = states[status],
  icon: LucideIcon = Boxes,
  action?: string,
): Queue {
  return {
    label,
    href: statusLink(status),
    icon,
    action,
    match: (b) => {
      if (b.status !== status) return false;
      if (user.orgMsp !== "SupplyOrgMSP") return true;
      if (status === "PENDING_HANDOVER") return b.targetUnitId === user.unitId;
      return (
        !["RECEIVED", "GRADED"].includes(status) ||
        b.currentOwnerUnitId === user.unitId
      );
    },
  };
}
export function queues(user: User): Queue[] {
  switch (user.orgMsp) {
    case "CoopOrgMSP":
      return [
        { label: "Tạo lô rau mới", href: list + "?create=1", icon: PlusCircle },
        statusQueue(
          user,
          "CULTIVATING",
          "Đang canh tác",
          Sprout,
          "Ghi thu hoạch",
        ),
        statusQueue(user, "PENDING_HANDOVER", "Chờ đối tác nhận", Send),
        issues,
      ];
    case "SupplyOrgMSP":
      return [
        statusQueue(
          user,
          "PENDING_HANDOVER",
          "Chờ xác nhận bàn giao",
          PackageCheck,
          "Xác nhận nhận",
        ),
        statusQueue(
          user,
          "RECEIVED",
          "Chờ phân loại AI",
          ScanSearch,
          "Phân loại AI",
        ),
        statusQueue(
          user,
          "GRADED",
          "Chờ đóng gói & in QR",
          QrCode,
          "Đóng gói & QR",
        ),
        distribution,
        issues,
      ];
    case "RegulatorOrgMSP":
      return [
        flag,
        {
          ...statusQueue(user, "RECALLED", "Lô đang thu hồi", OctagonAlert),
          tone: "bg-red-100 text-red-800!",
        },
        statusQueue(user, "REJECTED", "Lô bị loại bỏ (AI)", Ban),
        uncertified,
      ];
    default:
      return [];
  }
}
export function selected(user: User, params: URLSearchParams) {
  return [
    ...queues(user),
    issues,
    distribution,
    flag,
    uncertified,
    ...Object.keys(states).map((s) => statusQueue(user, s)),
  ].find((q) => {
    const [key, value] = q.href.split("?")[1].split("=");
    return params.get(key) === value;
  });
}
