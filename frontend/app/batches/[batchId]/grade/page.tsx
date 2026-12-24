"use client";
import { useState, useEffect, useContext } from "react";
import { useParams } from "next/navigation";
import { Account } from "@/components/dashboard";
import { Entry, Action, write, route } from "@/components/actions";
import {
  Panel,
  useRead,
  Batch,
  Grade,
  veg,
  grades,
  Loading,
} from "@/components/common";
import { api } from "@/lib/api";
import { Evidence } from "@/components/evidence";
type Preview = Grade & {
  previewToken: string;
  gradcamPngBase64: string;
  original: string;
};
export default function GradePage() {
  const user = useContext(Account),
    { batchId } = useParams<{ batchId: string }>(),
    path = route(batchId),
    { data: b, error } = useRead<Batch>(path),
    [preview, set] = useState<Preview>(),
    [final, setFinal] = useState("");
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview.original);
    },
    [preview],
  );
  if (!b) return <Loading error={error} />;
  if (
    user.orgMsp !== "SupplyOrgMSP" ||
    user.unitId !== b.currentOwnerUnitId ||
    b.status !== "RECEIVED"
  )
    return <Loading error="Lô không đủ điều kiện phân loại." />;
  const required =
    preview && (preview.aiGrade !== final || preview.confidence < 0.8);
  return (
    <>
      <a className="text-primary" href={path}>
        ← {batchId}
      </a>
      <h1>Phân loại chất lượng AI</h1>
      <div className="grid gap-4 lg:grid-cols-3 items-start">
        <Panel title="Ảnh mẫu">
          <Action
            label="Phân tích ảnh"
            upload="Ảnh JPEG, PNG hoặc WebP"
            reset={() => set(undefined)}
            submit={async (d) => {
              set(undefined);
              const result = await api(path + "/ai-preview", d);
              set({
                ...result,
                original: URL.createObjectURL(d.get("file") as File),
              });
              setFinal(result.aiGrade);
            }}
          >
            <Entry
              name="vegetableType"
              label="Loại rau củ"
              options={veg}
              defaultValue={b.vegetableType}
              change={() => set(undefined)}
            />
          </Action>
        </Panel>
        {preview && (
          <div className="lg:col-span-2 space-y-4">
            <Evidence
              q={preview}
              original={preview.original}
              cam={"data:image/png;base64," + preview.gradcamPngBase64}
            />
            <Panel title="Xác nhận kết quả">
              <Action
                label="Chốt hạng"
                submit={async (d) => {
                  const overrideReason = String(
                    d.get("overrideReason") || "",
                  ).trim();
                  if (required && !overrideReason)
                    throw Error(
                      "Cần nhập lý do khi đổi hạng hoặc độ tin cậy dưới 80%.",
                    );
                  await write(path + "/grade", {
                    previewToken: preview.previewToken,
                    finalGrade: final,
                    ...(overrideReason ? { overrideReason } : {}),
                  });
                }}
              >
                <Entry
                  name="finalGrade"
                  label="Kết quả xác nhận"
                  options={grades}
                  defaultValue={preview.aiGrade}
                  change={setFinal}
                />
                {required && (
                  <Entry
                    name="overrideReason"
                    label="Lý do điều chỉnh / rà soát (bắt buộc)"
                    required={false}
                  />
                )}
              </Action>
            </Panel>
          </div>
        )}
      </div>
    </>
  );
}
