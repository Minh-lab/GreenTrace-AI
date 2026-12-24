"use client";
import { serviceOrigin } from "@/lib/api";
import { Card } from "./ui/card";
import { useParams } from "next/navigation";
import {
  Batch,
  states,
  veg,
  unitNames,
  Flag,
  Status,
  Panel,
  Loading,
  useRead,
} from "./common";
import {
  Timeline,
  TimelineDate,
  TimelineItem,
  TimelineHeader,
  TimelineTitle,
  TimelineIndicator,
  TimelineSeparator,
  TimelineContent,
} from "./reui/timeline";
import {
  Stepper,
  StepperNav,
  StepperItem,
  StepperTitle,
  StepperIndicator,
  StepperSeparator,
} from "./reui/stepper";
import { Alert, AlertTitle, AlertDescription } from "./ui/alert";
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  FileBadge,
  Leaf,
} from "lucide-react";
import { Evidence } from "./evidence";
import { Actions } from "./actions";
import { Button } from "./ui/button";
const labels: Record<string, string> = {
  CREATE: "Khởi tạo lô",
  HARVEST: "Thu hoạch",
  HANDOVER: "Bàn giao",
  QUALITY_GRADE: "Kiểm tra chất lượng",
  PACK: "Đóng gói",
  SHIP_RETAIL: "Vận chuyển & bày bán",
  CERTIFICATE: "Cấp chứng nhận",
  RECALL: "Thu hồi",
};
function Steps({ b }: { b: Batch }) {
  const steps = Object.keys(states).slice(0, 6);
  if (b.status === "REJECTED") steps.splice(3, 3, b.status);
  if (b.status === "RECALLED") return null;
  return (
    <Stepper
      className="min-w-0 max-w-full overflow-x-auto py-2"
      value={steps.indexOf(b.status) + 1}
    >
      <StepperNav className="min-w-max">
        {steps.map((s, i) => (
          <StepperItem
            className="flex items-center gap-2 last:flex-none"
            key={s}
            step={i + 1}
          >
            <StepperIndicator>{i + 1}</StepperIndicator>
            <StepperTitle className="whitespace-nowrap">
              {states[s]}
            </StepperTitle>
            {i < steps.length - 1 && (
              <StepperSeparator className="data-[state=completed]:bg-primary" />
            )}
          </StepperItem>
        ))}
      </StepperNav>
    </Stepper>
  );
}
function Journey({ b }: { b: Batch }) {
  return (
    <Panel title="Hành trình lô rau">
      <Timeline value={b.events.length}>
        {b.events.map((e, i) => {
          const info = b.eventDetails.find(
            (d) => d.eventType === e.eventType,
          )?.payloadJson;
          return (
            <TimelineItem key={e.txId} step={i + 1}>
              <TimelineHeader>
                <TimelineSeparator />
                <TimelineIndicator />
                <TimelineDate>
                  {new Date(e.timestamp).toLocaleString("vi-VN")}
                </TimelineDate>
                <TimelineTitle>
                  {e.accepted === false ? "Từ chối nhận" : labels[e.eventType]}{" "}
                  · {unitNames[e.unitId]}
                </TimelineTitle>
              </TimelineHeader>
              <TimelineContent>
                {e.reason || e.certNumber}
                {e.eventType === "HARVEST" &&
                  `${e.harvestDate} · ${b.harvestWeightKg} kg → ${unitNames[b.targetUnitId!]}`}
                {e.eventType === "PACK" &&
                  `${b.packageCount} × ${b.weightPerPackageKg} kg = ${b.packedWeightKg} kg`}
                {info?.retailLocation &&
                  `${info.retailLocation} · ${info.temperatureC} °C · ${info.durationHours} giờ`}
                {info?.notes}
              </TimelineContent>
            </TimelineItem>
          );
        })}
      </Timeline>
    </Panel>
  );
}
export function RecordView({ publicView = false }: { publicView?: boolean }) {
  const { batchId } = useParams<{ batchId: string }>();
  const { data: b, error } = useRead<Batch>(
    (publicView ? "/public/trace/" : "/batches/") + encodeURIComponent(batchId),
  );
  if (!b) return <Loading error={error} />;
  return (
    <>
      <Banner b={b} />
      <div className="flex min-w-0 items-center flex-wrap gap-1.5 lg:gap-3">
        <h1 className="min-w-0 break-all text-base sm:text-2xl">
          {veg[b.vegetableType]} · {b.batchId}
        </h1>
        <Status b={b} />
        {b.overrideFlagged && <Flag />}
        {!publicView && (
          <Button className="ml-auto" asChild variant="outline">
            <a href={"/trace/" + b.batchId}>Tra cứu công khai</a>
          </Button>
        )}
      </div>
      <p className="text-xs sm:text-sm">
        {unitNames[b.coopUnitId]} · {b.originLocation}
      </p>
      {!publicView && <Steps b={b} />}
      {!publicView && <Actions b={b} />}
      <Dossier key={b.batchId} publicView={publicView} b={b} />
    </>
  );
}

const ipfs = (cid: string) =>
  serviceOrigin(8080) + "/ipfs/" + encodeURIComponent(cid);
function Banner({ b }: { b: Batch }) {
  return b.status === "RECALLED" ? (
    <Alert className="max-sm:px-2 max-sm:py-2 max-sm:text-xs max-sm:[&_[data-slot=alert-description]]:text-xs bg-red-50 border-red-300 text-red-900">
      <ShieldX />
      <AlertTitle className="line-clamp-none font-semibold">
        CẢNH BÁO THU HỒI · Không sử dụng sản phẩm này
      </AlertTitle>
      <AlertDescription className="text-red-900">
        {b.recall?.reason}
        {b.recall && (
          <a
            className="underline"
            target="_blank"
            rel="noreferrer"
            href={ipfs(b.recall.reportCid)}
          >
            Xem biên bản thu hồi
          </a>
        )}
      </AlertDescription>
    </Alert>
  ) : b.integrityStatus !== "VALID" ? (
    <Alert className="max-sm:px-2 max-sm:py-2 max-sm:text-xs max-sm:[&_[data-slot=alert-description]]:text-xs bg-orange-50 border-orange-300 text-orange-900">
      <ShieldAlert />
      <AlertTitle className="line-clamp-none font-semibold">
        Cảnh báo: Hồ sơ có dấu hiệu bị chỉnh sửa
      </AlertTitle>
      <AlertDescription className="text-orange-900">
        Mục không khớp: {b.tamperedFields.map(fieldName).join(", ")}
      </AlertDescription>
    </Alert>
  ) : (
    <Alert className="max-sm:px-2 max-sm:py-2 max-sm:text-xs max-sm:[&_[data-slot=alert-description]]:text-xs bg-emerald-50 border-emerald-300 text-emerald-900">
      <ShieldCheck />
      <AlertTitle className="line-clamp-none font-semibold">
        Thông tin đã xác thực · Chưa bị chỉnh sửa
      </AlertTitle>
      <AlertDescription className="text-emerald-800">
        Hồ sơ nguồn gốc và hình ảnh khớp với dữ liệu gốc đã lưu.
      </AlertDescription>
    </Alert>
  );
}
function fieldName(key: string) {
  if (/cultivation|garden/i.test(key)) return "Nhật ký canh tác";
  if (/cert/i.test(key)) return "Chứng nhận";
  if (/grade|quality|image|gradcam/i.test(key)) return "Đánh giá chất lượng";
  if (/recall/i.test(key)) return "Biên bản thu hồi";
  return "Hành trình lô rau";
}
function Attachment({
  cid,
  children,
}: {
  cid: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={ipfs(cid)}
      className="text-primary underline underline-offset-2 font-medium"
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );
}
function Verification({ b }: { b: Batch }) {
  const q = b.qualityGrade;
  const files = [
    [b.gardenImageCid, "Ảnh vườn trồng"],
    [q?.imageCid, "Ảnh sản phẩm"],
    [q?.gradcamCid, "Grad-CAM"],
    [b.recall?.reportCid, "Biên bản thu hồi"],
    ...b.certificates.map((c) => [c.pdfCid, c.certNumber]),
  ];
  return (
    <details className="rounded-xl border bg-muted/30 p-4">
      <summary className="font-medium">
        Thông tin xác thực kỹ thuật (Blockchain & Lưu trữ phân tán)
      </summary>
      <div className="space-y-3 mt-4 text-sm [overflow-wrap:anywhere]">
        {q && (
          <p>
            Mô hình AI {q.modelVersion} · Độ chắc chắn{" "}
            {(q.confidence * 100).toFixed(2)}%
          </p>
        )}
        {b.tamperedFields.length > 0 && (
          <p>Sai lệch: {b.tamperedFields.join(", ")}</p>
        )}
        <h3 className="font-semibold">Mã kiểm chứng SHA-256</h3>
        <p>
          Canh tác: <code>{b.cultivationHash}</code>
        </p>
        {q && (
          <p>
            Phân loại: <code>{q.detailHash}</code>
          </p>
        )}
        {b.certificates.map((c) => (
          <p key={c.certHash}>
            Chứng nhận {c.certNumber}: <code>{c.certHash}</code>
          </p>
        ))}
        {b.recall && (
          <p>
            Thu hồi: <code>{b.recall.recallHash}</code>
          </p>
        )}
        <h3 className="font-semibold">Giao dịch Hyperledger Fabric</h3>
        {b.events.map((e) => (
          <div key={e.txId}>
            {labels[e.eventType]} · Transaction ID: <code>{e.txId}</code>
            {e.eventHash && (
              <p>
                SHA-256: <code>{e.eventHash}</code>
              </p>
            )}
          </div>
        ))}
        <h3 className="font-semibold">Tệp gốc trên IPFS</h3>
        {files.map(
          ([cid, label]) =>
            cid && (
              <p key={label}>
                <Attachment cid={cid}>
                  {label} · {cid}
                </Attachment>
              </p>
            ),
        )}
      </div>
    </details>
  );
}
function Dossier({ b, publicView }: { b: Batch; publicView: boolean }) {
  const q = b.qualityGrade,
    d = b.detail;
  return (
    <>
      <Evidence
        publicView={publicView}
        q={q}
        original={ipfs(q?.imageCid || b.gardenImageCid)}
        cam={q && ipfs(q.gradcamCid)}
      >
        <Card className="gap-1 p-3 lg:gap-3 lg:p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <FileBadge size={18} />
            Chứng nhận an toàn thực phẩm
          </h2>
          {b.certificates.length ? (
            b.certificates.map((c) => (
              <div className="text-xs sm:text-sm space-y-1" key={c.certHash}>
                <p>
                  <b>{c.certType}</b> · {c.certNumber}
                </p>
                <p>
                  Hạn đến {c.validUntil} · Kết quả:{" "}
                  {b.certificateDetails.find(
                    (i) => i.certNumber === c.certNumber,
                  )?.notes || "Chưa có ghi chú"}
                </p>
                <Attachment cid={c.pdfCid}>Xem giấy chứng nhận</Attachment>
              </div>
            ))
          ) : (
            <p className="text-xs sm:text-sm">
              Chưa có chứng nhận kiểm định đính kèm.
            </p>
          )}
        </Card>
      </Evidence>
      <div className="grid items-start gap-4 lg:grid-cols-2 [overflow-wrap:anywhere]">
        <Journey b={b} />
        <Panel
          title={
            <>
              <Leaf size={18} />
              Nhật ký canh tác
            </>
          }
        >
          {d && (
            <>
              <p>Ngày gieo trồng: {d.sowingDate}</p>
              <p>
                Thời gian cách ly thuốc bảo vệ thực vật: {d.pesticideWaitDays}{" "}
                ngày
              </p>
              <p>Phân bón: {d.fertilizerLog}</p>
              {d.notes && <p>Ghi chú: {d.notes}</p>}
            </>
          )}
          <Attachment cid={b.gardenImageCid}>Xem ảnh vườn trồng</Attachment>
        </Panel>
      </div>
      <Verification b={b} />
    </>
  );
}
