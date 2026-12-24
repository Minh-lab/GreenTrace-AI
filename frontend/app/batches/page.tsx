"use client";
import { useContext, useState, useMemo } from "react";
import { Ellipsis, Eye, SearchCode, ScanSearch, QrCode } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Create, Direct } from "@/components/actions";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Account, BatchList } from "@/components/dashboard";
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
  unitNames,
  flagLabel,
  grades,
  states,
  Flag,
  Status,
  Loading,
} from "@/components/common";
const fields: FilterField[] = [
  ["status", "Trạng thái", states],
  ["aiGrade", "Hạng AI", grades],
  ["overrideFlagged", "Cảnh báo", { true: flagLabel }],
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
function RowActions({ batch }: { batch: Batch }) {
  const user = useContext(Account);
  const id = encodeURIComponent(batch.batchId);
  const path = "/batches/" + id;
  const owner =
    user.orgMsp === "SupplyOrgMSP" && user.unitId === batch.currentOwnerUnitId;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="mx-auto flex size-7"
          aria-label={`Thao tác cho ${batch.batchId}`}
        >
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <a href={path}>
            <Eye />
            Xem chi tiết
          </a>
        </DropdownMenuItem>
        {owner && batch.status === "RECEIVED" && (
          <DropdownMenuItem asChild>
            <a href={path + "/grade"}>
              <ScanSearch />
              Phân loại AI
            </a>
          </DropdownMenuItem>
        )}
        {owner && ["PACKED", "ON_SALE"].includes(batch.status) && (
          <DropdownMenuItem asChild>
            <a href={path + "#label"}>
              <QrCode />
              Xem tem QR
            </a>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <a href={"/trace/" + id}>
            <SearchCode />
            Tra cứu công khai
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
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
    165,
  ),
  cell(
    "Đơn vị nhận",
    "unit",
    (b) => unitNames[b.targetUnitId ?? ""] ?? "—",
    235,
  ),
  cell("Hậu kiểm", "flag", (b) => (b.overrideFlagged ? <Flag /> : "—"), 245),
  cell("Thao tác", "actions", (b) => <RowActions batch={b} />, 104),
];
function Grid({ data }: { data: Batch[] }) {
  const table = useTable({
    features: dataGridFeatures,
    columns,
    data,
    manualPagination: true,
  });
  return (
    <div
      role="region"
      aria-label="Danh sách lô rau"
      className="rounded-xl border overflow-x-auto"
    >
      <div className="min-w-[1320px]">
        <DataGrid table={table} recordCount={data.length}>
          <DataGridTable />
        </DataGrid>
      </div>
    </div>
  );
}
export default function List() {
  const { data, error, current } = useContext(BatchList);
  const user = useContext(Account),
    [search, setSearch] = useState(""),
    [query, setQuery] = useState<FilterQuery>({
      id: "root",
      type: "group",
      combinator: "and",
      rules: [],
    }),
    [creating, toggle] = useState(current?.href === "/batches?create=1");
  const rows = useMemo(
    () =>
      data
        ?.filter(
          (b) =>
            (current?.match?.(b) ?? true) &&
            b.batchId.toUpperCase().includes(search.trim().toUpperCase()) &&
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
    [data, query, search, current],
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
      {current && (
        <div className="flex flex-wrap gap-3">
          <Badge variant="secondary">Đang xem: {current.label}</Badge>
          <Link className="text-primary underline" href="/batches">
            Xem tất cả
          </Link>
        </div>
      )}
      {creating && <Create />}
      {user.orgMsp === "SupplyOrgMSP" && <Direct />}
      <div className="flex gap-3 items-center flex-wrap">
        <Input
          className="max-w-xs"
          aria-label="Tìm mã lô"
          placeholder="Tìm mã lô (VD: RC-...)"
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
