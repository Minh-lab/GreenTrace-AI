"use client";
import { useState, useContext, useEffect, ReactNode } from "react";
import QR from "qrcode";
import { QRCode, qrOptions } from "./kibo/qr-code";
import { Upload } from "lucide-react";
import { Form } from "./ui/form";
import { Field, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import { NativeSelect } from "./ui/native-select";
import { Button } from "./ui/button";
import { Dropzone } from "./kibo/dropzone";
import { Account } from "./dashboard";
import { api } from "@/lib/api";
import { unitNames, Batch, Panel, veg, useRead, Loading } from "./common";
export function Entry({
  name,
  label,
  options,
  change,
  ...props
}: {
  name: string;
  label: string;
  options?: Record<string, string>;
  change?: (v: string) => void;
} & React.ComponentProps<"input">) {
  const id = "input-" + name;
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {options ? (
        <NativeSelect
          required
          id={id}
          name={name}
          defaultValue={String(props.defaultValue || "")}
          onChange={(e) => change?.(e.target.value)}
        >
          <option disabled value="">
            Chọn…
          </option>
          {Object.entries(options).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </NativeSelect>
      ) : (
        <Input required id={id} name={name} {...props} />
      )}
    </Field>
  );
}
export function Action({
  label,
  upload,
  children,
  submit,
  danger = false,
  reset,
}: {
  label: string;
  upload?: string;
  children?: ReactNode;
  submit: (data: FormData) => Promise<void>;
  danger?: boolean;
  reset?: () => void;
}) {
  const [file, setFile] = useState<File>(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <Form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const data = new FormData(e.currentTarget);
        if (upload && !file) {
          setError("Vui lòng chọn tệp.");
          return;
        }
        if (file) data.set("file", file);
        setError("");
        setBusy(true);
        try {
          await submit(data);
        } catch (err) {
          setError(String(err));
        } finally {
          setBusy(false);
        }
      }}
    >
      <fieldset disabled={busy} className="space-y-4">
        {children}
        {upload && (
          <Dropzone
            multiple={false}
            maxSize={10485760}
            accept={{
              "image/jpeg": [],
              "image/png": [],
              "image/webp": [],
              ...(upload.includes("PDF") ? { "application/pdf": [] } : {}),
            }}
            onError={() => {
              reset?.();
              setFile(undefined);
              setError("Tệp không hợp lệ hoặc lớn hơn 10 MB.");
            }}
            onDrop={([f]) => {
              reset?.();
              setError("");
              setFile(f);
            }}
          >
            <Upload />
            <span className="truncate max-w-full">{file?.name || upload}</span>
            <span className="text-xs text-muted-foreground">
              Chọn hoặc kéo thả · tối đa 10 MB
            </span>
          </Dropzone>
        )}
      </fieldset>
      {error && (
        <p role="alert" className="text-destructive break-words">
          {error}
        </p>
      )}
      <Button
        disabled={busy}
        type="submit"
        variant={danger ? "destructive" : "default"}
      >
        {busy ? "Đang xử lý…" : label}
      </Button>
    </Form>
  );
}
export const route = (id: string) => "/batches/" + encodeURIComponent(id);
export async function write(path: string, body: object) {
  const result = await api(path, body);
  location.assign(route(result.batchId));
}
export function Create() {
  return (
    <Panel title="Nhật ký canh tác">
      <Action
        label="Lưu lô"
        upload="Ảnh vườn rau"
        submit={(d) => write("/batches", d)}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Entry name="batchId" label="Mã lô" pattern="[A-Za-z0-9_\-]{1,80}" />
          <Entry name="vegetableType" label="Loại rau củ" options={veg} />
          <Entry name="originLocation" label="Vùng trồng" />
          <Entry name="sowingDate" type="date" label="Ngày gieo trồng" />
          <Entry name="fertilizerLog" label="Nhật ký phân bón" />
          <Entry
            name="pesticideWaitDays"
            type="number"
            min={0}
            label="Thời gian cách ly (ngày)"
          />
          <Entry name="notes" label="Ghi chú (tùy chọn)" required={false} />
        </div>
      </Action>
    </Panel>
  );
}
export function Direct() {
  return (
    <Panel title="Xác nhận bàn giao theo mã lô">
      <Action
        label="Nhận theo mã"
        submit={(d) =>
          write(route(String(d.get("directId")).trim()) + "/handover/confirm", {
            accepted: true,
          })
        }
      >
        <Entry
          name="directId"
          label="Mã lô cần nhận"
          pattern="[A-Za-z0-9_\-]{1,80}"
        />
      </Action>
    </Panel>
  );
}
function Harvest({ path }: { path: string }) {
  const { data, error } =
    useRead<{ unitId: string; unitName: string }[]>("/auth/units");
  return (
    <Panel title="Ghi nhận thu hoạch">
      {!data ? (
        <Loading error={error} />
      ) : (
        <Action
          label="Đề nghị bàn giao"
          submit={(d) =>
            write(path + "/harvest", {
              ...Object.fromEntries(d),
              harvestWeightKg: Number(d.get("harvestWeightKg")),
            })
          }
        >
          <Entry name="harvestDate" type="date" label="Ngày thu hoạch" />
          <Entry
            name="harvestWeightKg"
            type="number"
            min="0.001"
            step="any"
            label="Khối lượng (kg)"
          />
          <Entry
            name="targetUnitId"
            label="Đơn vị nhận"
            options={Object.fromEntries(
              data.map((u) => [u.unitId, unitNames[u.unitId] ?? u.unitName]),
            )}
          />
        </Action>
      )}
    </Panel>
  );
}
export function Actions({ b }: { b: Batch }) {
  const user = useContext(Account),
    path = route(b.batchId);
  if (b.status === "RECALLED") return null;
  if (user.orgMsp === "CoopOrgMSP" && b.status === "CULTIVATING")
    return <Harvest path={path} />;
  if (user.orgMsp === "RegulatorOrgMSP") return <Regulate path={path} />;
  if (user.orgMsp !== "SupplyOrgMSP") return null;
  if (b.status === "PENDING_HANDOVER" && b.targetUnitId === user.unitId)
    return (
      <Panel
        title={`Tiếp nhận ${b.harvestWeightKg} kg · ${unitNames[b.targetUnitId!]}`}
      >
        <Action
          label="Xác nhận nhận hàng"
          submit={() => write(path + "/handover/confirm", { accepted: true })}
        />
        <details>
          <summary>Từ chối bàn giao</summary>
          <Action
            danger
            label="Từ chối nhận"
            submit={(d) =>
              write(path + "/handover/confirm", {
                accepted: false,
                reason: d.get("reason"),
              })
            }
          >
            <Entry name="reason" label="Lý do từ chối" />
          </Action>
        </details>
      </Panel>
    );
  if (b.currentOwnerUnitId !== user.unitId) return null;
  if (b.status === "GRADED") return <Pack b={b} />;
  if (["PACKED", "ON_SALE"].includes(b.status)) return <Packed b={b} />;
  if (b.status === "RECEIVED")
    return (
      <Button asChild>
        <a href={path + "/grade"}>Phân loại bằng AI</a>
      </Button>
    );
  return null;
}
function Regulate({ path }: { path: string }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2 items-start">
      <Panel title="Chứng nhận của cơ quan kiểm định">
        <Action
          label="Gắn chứng nhận"
          upload="Tệp chứng nhận PDF hoặc ảnh"
          submit={(d) => write(path + "/certificates", d)}
        >
          <Entry
            name="certType"
            label="Loại chứng nhận"
            options={{
              VietGAP: "VietGAP",
              "Phiếu kiểm nghiệm mẫu": "Phiếu kiểm nghiệm mẫu",
            }}
          />
          <Entry name="certNumber" label="Số hiệu" />
          <Entry name="validUntil" type="date" label="Ngày hết hạn" />
          <Entry name="notes" label="Kết quả" />
        </Action>
      </Panel>
      <Panel title="Thu hồi sự cố">
        <p className="text-destructive">
          Thu hồi sẽ khóa vĩnh viễn mọi cập nhật của lô.
        </p>
        <Action
          label="Kích hoạt thu hồi"
          danger
          upload="Biên bản PDF hoặc ảnh"
          submit={(d) => write(path + "/recall", d)}
        >
          <Entry name="reason" label="Lý do thu hồi" />
        </Action>
      </Panel>
    </div>
  );
}
function Pack({ b }: { b: Batch }) {
  const [kg, setKg] = useState(0);
  return (
    <Panel title="Đóng gói thành phẩm">
      <Action
        label="Đóng gói"
        submit={(d) =>
          write(route(b.batchId) + "/pack", {
            packageCount: Number(d.get("packageCount")),
            weightPerPackageKg: Number(d.get("weightPerPackageKg")),
          })
        }
      >
        <div
          className="grid sm:grid-cols-2 gap-4"
          onChange={(e) => {
            const data = new FormData((e.target as HTMLInputElement).form!);
            setKg(
              Number(data.get("packageCount")) *
                Number(data.get("weightPerPackageKg")),
            );
          }}
        >
          <Entry
            name="packageCount"
            label="Số lượng gói"
            type="number"
            min="1"
          />
          <Entry
            name="weightPerPackageKg"
            label="Khối lượng mỗi gói (kg)"
            type="number"
            min="0.001"
            step="any"
          />
        </div>
        <p className={kg > (b.harvestWeightKg || 0) ? "text-destructive" : ""}>
          Tổng khối lượng: {kg.toLocaleString("vi-VN")} kg · Thu hoạch:{" "}
          {b.harvestWeightKg} kg
        </p>
      </Action>
    </Panel>
  );
}
function Packed({ b }: { b: Batch }) {
  useEffect(() => {
    if (window.location.hash === "#label") {
      document.getElementById("label")?.scrollIntoView({ block: "center" });
    }
  }, [b.batchId]);
  const data = window.location.origin + "/trace/" + b.batchId;
  async function png() {
    const link = document.createElement("a");
    link.download = b.batchId + ".png";
    link.href = await QR.toDataURL(data, qrOptions);
    link.click();
  }
  function download() {
    const svg = document.querySelector("#label svg");
    if (!svg) return;
    const link = document.createElement("a");
    link.download = b.batchId + ".svg";
    link.href =
      "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(new XMLSerializer().serializeToString(svg));
    link.click();
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2 items-start">
      <Panel title="Tem truy xuất nguồn gốc">
        <div id="label" className="w-fit text-center">
          <QRCode data={data} className="size-60 mx-auto" />
          <p>{b.batchId}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={download}>Tải mã QR</Button>
          <Button variant="outline" onClick={png}>
            Tải ảnh PNG
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            In tem
          </Button>
        </div>
      </Panel>
      {b.status === "PACKED" && (
        <Panel title="Vận chuyển & bán lẻ">
          <Action
            label="Cập nhật bày bán"
            submit={(d) =>
              write(route(b.batchId) + "/ship-retail", {
                ...Object.fromEntries(d),
                temperatureC: Number(d.get("temperatureC")),
                durationHours: Number(d.get("durationHours")),
              })
            }
          >
            <Entry
              name="temperatureC"
              label="Nhiệt độ bảo quản (°C)"
              type="number"
              step="any"
            />
            <Entry
              name="durationHours"
              label="Thời gian vận chuyển (giờ)"
              type="number"
              step="any"
              min="0"
            />
            <Entry name="retailLocation" label="Điểm bán lẻ" />
          </Action>
        </Panel>
      )}
    </div>
  );
}
