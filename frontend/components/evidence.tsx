"use client";
import { useState, type ReactNode } from "react";
import { type Grade, grades, publicGrades } from "./common";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
const tones: Record<string, string> = {
  LOAI_1: "text-primary",
  LOAI_2: "text-amber-700",
  LOAI_BO: "text-destructive",
};
export function Evidence({
  q,
  original,
  cam,
  children,
  publicView = false,
}: {
  q?: Grade;
  original: string;
  cam?: string;
  children?: ReactNode;
  publicView?: boolean;
}) {
  const [heat, setHeat] = useState(false);
  const src = heat && cam ? cam : original;
  const names = publicView ? publicGrades : grades;
  return (
    <div className="grid gap-2 lg:gap-4 lg:grid-cols-12 items-start">
      <div className="min-w-0 lg:col-span-5 space-y-1.5">
        <a target="_blank" rel="noreferrer" href={src}>
          <img
            className="aspect-[4/3] w-full rounded-xl object-cover bg-muted max-h-[23svh] lg:max-h-none"
            src={src}
            alt={
              heat ? "Vùng AI kiểm tra" : q ? "Ảnh sản phẩm" : "Ảnh vườn trồng"
            }
          />
        </a>
        {cam ? (
          <>
            <div className="flex gap-2">
              {["Ảnh sản phẩm", "Vùng AI kiểm tra"].map((label, i) => (
                <Button
                  key={label}
                  type="button"
                  size="sm"
                  variant={heat === !!i ? "default" : "outline"}
                  aria-pressed={heat === !!i}
                  onClick={() => setHeat(!!i)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Vùng màu nổi bật cho biết nơi hệ thống phát hiện vết dập, úa nếu
              có.
            </p>
          </>
        ) : (
          <p>Ảnh vườn trồng</p>
        )}
      </div>
      <div className="lg:col-span-7 min-w-0 space-y-2 lg:space-y-4">
        <Card className="p-3 gap-1 lg:p-5 lg:gap-3">
          <h2 className="font-semibold">Đánh giá độ tươi bên ngoài (AI)</h2>
          {q ? (
            <>
              <div
                className={
                  "flex flex-wrap gap-x-4 items-center justify-between " +
                  tones[q.aiGrade]
                }
              >
                <strong className="text-xl lg:text-2xl">
                  {names[q.aiGrade]}
                </strong>
                <span>
                  Độ tươi tốt: <b>{q.qualityScore}/100</b>
                </span>
              </div>
              <div
                role="meter"
                aria-label="Độ tươi tốt"
                aria-valuenow={q.qualityScore}
                aria-valuemin={0}
                aria-valuemax={100}
                className="bg-muted rounded-full h-2 overflow-hidden"
              >
                <div
                  className={"bg-current h-full " + tones[q.aiGrade]}
                  style={{ width: `${q.qualityScore}%` }}
                />
              </div>
              {q.finalGrade ? (
                <p className="text-xs sm:text-sm">
                  {q.isOverridden ? (
                    <>
                      Đã được cơ sở điều chỉnh lại: <b>{names[q.finalGrade]}</b>
                    </>
                  ) : (
                    "Giữ nguyên kết quả AI"
                  )}
                  {q.overrideReason && ` · ${q.overrideReason}`}
                </p>
              ) : (
                <p>Độ tin cậy: {(q.confidence * 100).toFixed(2)}%</p>
              )}
            </>
          ) : (
            <p>Chưa phân loại.</p>
          )}
          <p className="text-xs text-muted-foreground">
            Chỉ đánh giá hình thức bề ngoài, không thay thế kiểm nghiệm an toàn
            thực phẩm.
          </p>
        </Card>
        {children}
      </div>
    </div>
  );
}
