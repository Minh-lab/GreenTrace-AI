"use client";
import { useParams } from "next/navigation";
import {
  Batch,
  states,
  veg,
  grades,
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
  QUALITY_GRADE: "Phân loại ngoại quan",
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
      className="overflow-x-auto py-2"
      value={steps.indexOf(b.status) + 1}
    >
      <StepperNav>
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
            {i < steps.length - 1 && <StepperSeparator />}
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
                  · {e.unitId}
                </TimelineTitle>
              </TimelineHeader>
              <TimelineContent>
                {e.reason || e.certNumber}
                {e.eventType === "HARVEST" &&
                  `${e.harvestDate} · ${b.harvestWeightKg} kg → ${b.targetUnitId}`}
                {e.eventType === "PACK" &&
                  `${b.packageCount} × ${b.weightPerPackageKg} kg = ${b.packedWeightKg} kg`}
                {info?.retailLocation &&
                  `${info.retailLocation} · ${info.temperatureC} °C · ${info.durationHours} giờ`}
                {info?.notes}
                <details className="text-xs mt-1">
                  <summary>Transaction ID</summary>
                  <code className="break-all">{e.txId}</code>
                  {e.eventHash && (
                    <p className="break-all">SHA-256: {e.eventHash}</p>
                  )}
                </details>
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
      <div className="flex items-center flex-wrap gap-3">
        <h1 className="break-all">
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
      <p>
        {b.originLocation} · {b.currentOwnerUnitId}
      </p>
      {!publicView && <Steps b={b} />}
      {!publicView && <Actions b={b} />}
      <Dossier b={b} />
    </>
  );
}

const ipfs = (cid: string) =>
  "http://localhost:8080/ipfs/" + encodeURIComponent(cid);
function Banner({ b }: { b: Batch }) {
  return b.status === "RECALLED" ? (
    <Alert className="bg-red-50 border-red-300 text-red-900">
      <ShieldX />
      <AlertTitle>LÔ HÀNG ĐANG THU HỒI</AlertTitle>
      <AlertDescription className="text-red-900">
        {b.recall?.reason}
        {b.recall && (
          <a
            className="underline"
            target="_blank"
            rel="noreferrer"
            href={ipfs(b.recall.reportCid)}
          >
            Biên bản thu hồi · IPFS
          </a>
        )}
      </AlertDescription>
    </Alert>
  ) : b.integrityStatus !== "VALID" ? (
    <Alert className="bg-orange-50 border-orange-300 text-orange-900">
      <ShieldAlert />
      <AlertTitle>
        Dữ liệu ngoài chuỗi bị chỉnh sửa — Lệch mã băm SHA-256
      </AlertTitle>
      <AlertDescription className="text-orange-900">
        Mục không khớp: {b.tamperedFields.join(", ")}
      </AlertDescription>
    </Alert>
  ) : (
    <Alert className="bg-emerald-50 border-emerald-300 text-emerald-900">
      <ShieldCheck />
      <AlertTitle>Hợp lệ · Dữ liệu nguyên vẹn</AlertTitle>
      <AlertDescription className="text-emerald-800">
        Mã băm SHA-256 và tệp IPFS khớp với sổ cái Hyperledger Fabric.
      </AlertDescription>
    </Alert>
  );
}
function Dossier({ b }: { b: Batch }) {
  const q = b.qualityGrade,
    d = b.detail;
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="space-y-4 min-w-0 lg:col-span-2">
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
            <p>
              Gieo ngày {d.sowingDate} · Cách ly {d.pesticideWaitDays} ngày
              <br />
              {d.fertilizerLog}
              <br />
              {d.notes}
            </p>
          )}
          <a
            className="text-primary underline"
            href={ipfs(b.gardenImageCid)}
            target="_blank"
            rel="noreferrer"
          >
            Ảnh vườn · IPFS
          </a>
          <details className="break-all">
            <summary>SHA-256 · Canh tác</summary>
            <code>{b.cultivationHash}</code>
          </details>
        </Panel>
      </div>
      <div className="space-y-4 min-w-0 lg:col-span-3">
        <Evidence
          q={q}
          original={q && ipfs(q.imageCid)}
          cam={q && ipfs(q.gradcamCid)}
        />
        <Panel
          title={
            <>
              <FileBadge size={19} />
              Chứng nhận an toàn thực phẩm
            </>
          }
        >
          <p className="text-muted-foreground">Cơ quan kiểm định</p>
          {b.certificates.length
            ? b.certificates.map((c) => (
                <div className="space-y-2" key={c.certHash}>
                  <a
                    href={ipfs(c.pdfCid)}
                    className="text-primary font-medium underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {c.certType} · {c.certNumber} · IPFS
                  </a>
                  <p>
                    Hạn đến {c.validUntil} ·{" "}
                    {
                      b.certificateDetails.find(
                        (i) => i.certNumber === c.certNumber,
                      )?.notes
                    }
                  </p>
                  <details className="break-all">
                    <summary>SHA-256 · Chứng nhận</summary>
                    <code>{c.certHash}</code>
                  </details>
                </div>
              ))
            : "Chưa có chứng nhận."}
        </Panel>
      </div>
    </div>
  );
}
