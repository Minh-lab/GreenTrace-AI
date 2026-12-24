"use client";
import { useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
export const unitNames: Record<string, string> = {
  COOP_01: "HTX Rau An Toàn Đông Anh",
  SOCHE_A: "Cơ sở Sơ chế & Đóng gói A",
  SOCHE_B: "Cơ sở Sơ chế & Đóng gói B",
  REG_01: "Chi cục Kiểm định Chất lượng",
};
export const publicGrades: Record<string, string> = {
  LOAI_1: "Tốt",
  LOAI_2: "Trung bình",
  LOAI_BO: "Hỏng (Không đạt)",
};
export const flagLabel = "Cần hậu kiểm (Đã nâng hạng)";
export const veg: Record<string, string> = {
    tomato: "Cà chua",
    cucumber: "Dưa chuột",
    potato: "Khoai tây",
    capsicum: "Ớt chuông",
  },
  grades: Record<string, string> = {
    LOAI_1: "Tốt (Loại 1)",
    LOAI_2: "Trung bình (Loại 2)",
    LOAI_BO: "Hỏng (Loại bỏ)",
  },
  states: Record<string, string> = {
    CULTIVATING: "Đang canh tác",
    PENDING_HANDOVER: "Chờ bàn giao",
    RECEIVED: "Đã tiếp nhận",
    GRADED: "Đã phân loại đạt",
    PACKED: "Đã đóng gói",
    ON_SALE: "Đang bày bán",
    REJECTED: "Đã loại bỏ",
    RECALLED: "Đang thu hồi",
  };
export type Grade = {
  aiGrade: string;
  confidence: number;
  qualityScore: number;
  modelVersion: string;
  finalGrade: string;
  imageCid: string;
  gradcamCid: string;
  detailHash: string;
  overrideReason?: string;
  isOverridden: boolean;
};
export type Batch = {
  batchId: string;
  coopUnitId: string;
  status: string;
  vegetableType: string;
  originLocation: string;
  targetUnitId?: string;
  currentOwnerUnitId: string;
  harvestWeightKg?: number;
  overrideFlagged: boolean;
  qualityGrade?: Grade;
  events: {
    eventType: string;
    txId: string;
    timestamp: string;
    unitId: string;
    eventHash?: string;
    reason?: string;
    accepted?: boolean;
    certNumber?: string;
    harvestDate?: string;
  }[];
  gardenImageCid: string;
  integrityStatus: string;
  tamperedFields: string[];
  cultivationHash: string;
  detail?: {
    sowingDate: string;
    fertilizerLog: string;
    pesticideWaitDays: number;
    notes: string;
  };
  eventDetails: {
    eventType: string;
    payloadJson: {
      temperatureC: number;
      durationHours: number;
      retailLocation: string;
      notes?: string;
    };
  }[];
  certificates: {
    certType: string;
    certNumber: string;
    validUntil: string;
    pdfCid: string;
    certHash: string;
  }[];
  certificateDetails: { certNumber: string; notes: string }[];
  recall?: { reason: string; reportCid: string; recallHash: string };
  packageCount?: number;
  weightPerPackageKg?: number;
  packedWeightKg?: number;
};
export function useRead<T>(path: string): { data?: T; error?: string } {
  const [state, set] = useState<{ path: string; data?: T; error?: string }>();
  useEffect(() => {
    let live = true;
    api(path)
      .then((data) => {
        if (live) set({ path, data });
      })
      .catch((e) => {
        if (live) set({ path, error: String(e) });
      });
    return () => {
      live = false;
    };
  }, [path]);
  return state?.path === path ? state : {};
}
export function Panel({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}
export function Status({ b }: { b: Batch }) {
  return (
    <Badge
      variant="secondary"
      className={
        ["RECALLED", "REJECTED"].includes(b.status)
          ? "bg-red-50 text-red-800"
          : ["ON_SALE", "GRADED", "PACKED"].includes(b.status)
            ? "bg-emerald-50 text-emerald-800"
            : ""
      }
    >
      {states[b.status]}
    </Badge>
  );
}
export function Flag() {
  return (
    <Badge
      data-testid="override-flagged"
      className="bg-orange-100 text-orange-900"
    >
      {flagLabel}
    </Badge>
  );
}
export function Loading({ error }: { error?: string }) {
  return error ? (
    <p role="alert" className="text-destructive">
      {error}
    </p>
  ) : (
    <p>Đang tải hồ sơ…</p>
  );
}
