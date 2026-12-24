"use client";
import { useContext, useState, useMemo } from "react";
import { Create, Direct } from "@/components/actions";
import { Account } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DataGrid,
  dataGridFeatures,
} from "@/components/reui/data-grid/data-grid";
import { DataGridTable } from "@/components/reui/data-grid/data-grid-table";
import {
  Filters,
  type FilterQuery,
  type FilterField,
} from "@/components/reui/filters/filters";
import { useTable } from "@tanstack/react-table";
import {
  Batch,
  veg,
  grades,
  states,
  Flag,
  Status,
  useRead,
  Loading,
} from "@/components/common";
const fields: FilterField[] = [
  ["status", "Trạng thái", states],
  ["aiGrade", "Hạng AI", grades],
  ["overrideFlagged", "Cảnh báo", { true: "OVERRIDE_FLAGGED" }],
].map(([id, label, list]) => ({
  id: String(id),
  label: String(label),
  type: "select",
  operators: [{ value: "is", label: "là" }],
  options: Object.entries(list).map(([value, label]) => ({ value, label })),
}));
const cell = (
  header: string,
  id: string,
  render: (b: Batch) => React.ReactNode,
  size = 160,
) => ({
  header,
  id,
  size,
  cell: ({ row }: { row: { original: Batch } }) => render(row.original),
});
const columns = [
  cell(
    "Mã lô",
    "batchId",
    (b) => (
      <a
        className="text-primary font-medium hover:underline"
        href={"/batches/" + b.batchId}
      >
        {b.batchId}
      </a>
    ),
    250,
  ),
  cell("Rau củ", "veg", (b) => veg[b.vegetableType], 125),
  cell("Trạng thái", "status", (b) => <Status b={b} />),
  cell(
    "Hạng AI",
    "grade",
    (b) => grades[b.qualityGrade?.aiGrade || ""] || "—",
    100,
  ),
  cell("Đơn vị nhận", "unit", (b) => b.targetUnitId || "—", 125),
  cell("Hậu kiểm", "flag", (b) => (b.overrideFlagged ? <Flag /> : "—"), 195),
];
function Grid({ data }: { data: Batch[] }) {
  const table = useTable({
    features: dataGridFeatures,
    columns,
    data,
    manualPagination: true,
  });
  return (
    <div className="rounded-xl border overflow-x-auto">
      <div className="min-w-[970px]">
        <DataGrid table={table} recordCount={data.length}>
          <DataGridTable />
        </DataGrid>
      </div>
    </div>
  );
}
export default function List() {
  const user = useContext(Account),
    [search, setSearch] = useState("RC-"),
    [query, setQuery] = useState<FilterQuery>({
      id: "root",
      type: "group",
      combinator: "and",
      rules: [],
    }),
    [creating, toggle] = useState(false);
  const { data, error } = useRead<Batch[]>(
    "/batches?search=" + encodeURIComponent(search.trim()),
  );
  const rows = useMemo(
    () =>
      data
        ?.filter((b) =>
          query.rules.every((r) => {
            if (r.type !== "rule" || !r.value) return true;
            const actual =
              r.path[0] === "status"
                ? b.status
                : r.path[0] === "aiGrade"
                  ? b.qualityGrade?.aiGrade
                  : String(b.overrideFlagged);
            return (actual === r.value) !== !!r.negated;
          }),
        )
        .sort((a, b) => a.batchId.localeCompare(b.batchId)),
    [data, query],
  );
  return (
    <>
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <h1>Quản lý lô rau</h1>
        {user.orgMsp === "CoopOrgMSP" && (
          <Button onClick={() => toggle(!creating)}>
            {creating ? "Đóng biểu mẫu" : "Tạo lô mới"}
          </Button>
        )}
      </div>
      {creating && <Create />}
      {user.orgMsp === "SupplyOrgMSP" && <Direct />}
      <div className="flex gap-3 items-center flex-wrap">
        <Input
          className="max-w-xs"
          aria-label="Tìm mã lô"
          placeholder="Tìm mã lô"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Filters
          fields={fields}
          query={query}
          onQueryChange={setQuery}
          labels={{
            addFilter: "Thêm bộ lọc",
            clearAll: "Xóa bộ lọc",
            searchFields: "Tìm tiêu chí",
            searchOptions: "Tìm giá trị",
            searchOperators: "Tìm điều kiện",
          }}
        />
        <span className="ml-auto text-muted-foreground">
          {rows?.length ?? "…"} lô
        </span>
      </div>
      {!rows ? (
        <Loading error={error} />
      ) : rows.length ? (
        <Grid data={rows} />
      ) : (
        <p>Không có lô phù hợp.</p>
      )}
    </>
  );
}
