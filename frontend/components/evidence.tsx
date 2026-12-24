import { Panel, Grade, grades } from "./common";
import { ScanEye } from "lucide-react";
export function Evidence({
  q,
  original,
  cam,
}: {
  q?: Grade;
  original?: string;
  cam?: string;
}) {
  return (
    <Panel
      title={
        <>
          <ScanEye size={19} />
          Phân loại ngoại quan bằng AI
        </>
      }
    >
      <p className="text-muted-foreground">
        Chỉ đánh giá ngoại quan, không thay thế kiểm nghiệm an toàn thực phẩm.
      </p>
      {q ? (
        <>
          <div className="grid grid-cols-2 gap-4">
            {[original, cam].map((url, i) => (
              <a key={i} target="_blank" rel="noreferrer" href={url}>
                <img
                  className="w-full h-48 object-contain bg-muted rounded-lg mb-2"
                  src={url}
                  alt={i ? "Grad-CAM" : "Ảnh gốc"}
                />
                {i ? "Grad-CAM" : "Ảnh gốc"}
              </a>
            ))}
          </div>
          <div className="flex flex-wrap gap-6">
            {[
              ["AI đề xuất", grades[q.aiGrade]],
              ["Điểm chất lượng", q.qualityScore + "/100"],
              ["Độ tin cậy", (100 * q.confidence).toFixed(2) + "%"],
              ["Mô hình", q.modelVersion],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-muted-foreground text-xs">{k}</p>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          {q.finalGrade && (
            <p>
              Chốt: <b>{grades[q.finalGrade]}</b> ·{" "}
              {q.isOverridden ? "Đã ghi đè" : "Không ghi đè"} {q.overrideReason}
            </p>
          )}
          {q.detailHash && (
            <details>
              <summary>SHA-256 · Phân loại</summary>
              <code className="break-all">{q.detailHash}</code>
            </details>
          )}
        </>
      ) : (
        <p>Chưa phân loại.</p>
      )}
    </Panel>
  );
}
