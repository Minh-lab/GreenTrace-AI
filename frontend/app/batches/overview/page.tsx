"use client";
import { Fragment, useContext, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Scale,
  Store,
  ChartNoAxesCombined,
  ArrowUpRight,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, PieChart, Pie } from "recharts";
import { Account, BatchList } from "@/components/dashboard";
import {
  Loading,
  Flag,
  grades,
  veg,
  states,
  type Batch,
} from "@/components/common";
import {
  all,
  flag,
  issues,
  list,
  queues,
  statusQueue,
  type Queue,
} from "@/components/queues";
import { Card, CardContent, CardTitle, CardHeader } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { User } from "@/lib/api";
const color = (n: number) => `var(--chart-${n})`;
const stages = [
  ["CULTIVATING", "Đang canh tác", "Hợp tác xã", 5],
  ["PENDING_HANDOVER", "Chờ bàn giao", "Bàn giao sơ chế", 3],
  ["RECEIVED", "Đã tiếp nhận", "Cơ sở sơ chế", 2],
  ["GRADED", "Phân loại đạt (AI)", "Kiểm tra chất lượng AI", 1],
  ["PACKED", "Đã đóng gói & QR", "Cơ sở sơ chế", 2],
  ["ON_SALE", "Đang bày bán", "Bán lẻ / QR", 1],
  ["REJECTED", "Đã loại bỏ (Không đạt)", "", 4],
  ["RECALLED", "Đang thu hồi sự cố", "", 4],
] as const;
function metrics(user: User, data: Batch[], work: Queue[]) {
  const metric = (q: Queue, label = q.label, tone = "") => {
    const value = data.filter(q.match!).length;
    return { ...q, label, value, tone: value ? tone : "", note: "" };
  };
  const sale = statusQueue(user, "ON_SALE", undefined, Store);
  if (user.orgMsp === "CoopOrgMSP")
    return [
      metric(all, "Tổng lô đã tạo"),
      {
        ...metric(all, "Tổng sản lượng thu hoạch"),
        icon: Scale,
        value:
          data
            .reduce((sum, b) => sum + Number(b.harvestWeightKg ?? 0), 0)
            .toLocaleString("vi-VN") + " kg",
      },
      metric(work[1]),
      metric(sale),
    ];
  if (user.orgMsp === "SupplyOrgMSP") {
    const graded = data.filter((b) => b.qualityGrade),
      pass = graded.filter(
        (b) => b.qualityGrade?.finalGrade !== "LOAI_BO",
      ).length;
    return [
      ...work.slice(0, 3).map((q) => metric(q)),
      {
        ...metric(all, "Tỷ lệ đạt chuẩn AI"),
        icon: ChartNoAxesCombined,
        value: graded.length
          ? Math.round((pass * 100) / graded.length) + "%"
          : "—",
        note: `${pass}/${graded.length} lô`,
      },
    ];
  }
  return [
    metric(all, "Tổng lô toàn chuỗi"),
    metric(sale, "Đang lưu thông (Bày bán)"),
    metric(flag, flag.label, "text-orange-700"),
    metric(issues, "Thu hồi & Loại bỏ", "text-destructive"),
  ];
}
function Composition({ data }: { data: Batch[] }) {
  const [ai, setAI] = useState(true);
  const labels = ai ? { ...grades, none: "Chưa phân loại" } : veg;
  const slices = Object.entries(labels).map(([key, name], i) => ({
    name,
    fill: color((ai ? [1, 3, 4, 5] : [4, 1, 3, 5])[i]),
    count: data.filter(
      (b) =>
        (ai ? (b.qualityGrade?.aiGrade ?? "none") : b.vegetableType) === key,
    ).length,
  }));
  const scores = data.flatMap((b) =>
    b.qualityGrade ? [Number(b.qualityGrade.qualityScore)] : [],
  );
  return (
    <Card className="min-w-0 gap-3">
      <CardHeader className="flex flex-wrap gap-2 items-center justify-between">
        <CardTitle>Cơ cấu lô rau</CardTitle>
        <div className="flex gap-1">
          {["Kết quả AI", "Loại rau củ"].map((text, i) => (
            <Button
              key={text}
              size="sm"
              aria-pressed={ai === (i === 0)}
              variant={ai === (i === 0) ? "default" : "outline"}
              onClick={() => setAI(i === 0)}
            >
              {text}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center justify-evenly gap-2">
          <ChartContainer
            className="aspect-square w-[190px] max-w-full"
            config={{ count: { label: "Số lô" } }}
          >
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Pie
                data={slices}
                dataKey="count"
                nameKey="name"
                innerRadius="62%"
                outerRadius="96%"
                isAnimationActive={false}
              />
            </PieChart>
          </ChartContainer>
          <ul className="min-w-36 space-y-3 text-xs">
            {slices.map((x) => (
              <li key={x.name} className="flex items-center gap-2">
                <span
                  className="size-2.5 rounded-sm"
                  style={{ background: x.fill }}
                />
                {x.name}
                <b className="ml-auto tabular-nums">{x.count}</b>
              </li>
            ))}
          </ul>
        </div>
        {ai && (
          <div className="mt-3 flex flex-wrap justify-between gap-2 border-t pt-3 text-xs">
            <b>
              Điểm TB:{" "}
              {scores.length
                ? Math.round(
                    scores.reduce((a, b) => a + b, 0) / scores.length,
                  ) + "/100"
                : "—"}
            </b>
            <span className="text-orange-800">
              Cần hậu kiểm (nâng hạng):{" "}
              {data.filter((b) => b.overrideFlagged).length} lô
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
function Priority({ data, work }: { data: Batch[]; work: Queue[] }) {
  const tasks = work.filter((q) => q.action && q.match);
  const rows = tasks
    .flatMap((q) =>
      data
        .filter((b) => tasks.find((t) => t.match!(b)) === q)
        .map((b) => ({ b, q })),
    )
    .slice(0, 5);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Việc cần xử lý ưu tiên</CardTitle>
      </CardHeader>
      <CardContent className="divide-y">
        {rows.length
          ? rows.map(({ b, q }) => (
              <Link
                className="flex flex-wrap items-center gap-2 py-3 hover:bg-accent"
                key={b.batchId}
                href={`${list}/${encodeURIComponent(b.batchId)}${b.status === "RECEIVED" && q.href.endsWith("=RECEIVED") ? "/grade" : ""}`}
              >
                <b className="break-all">{b.batchId}</b>
                {veg[b.vegetableType]}
                {b.overrideFlagged && <Flag />}
                <span className="ml-auto flex items-center gap-1 text-primary">
                  {q.action}
                  <ArrowUpRight size={16} />
                </span>
              </Link>
            ))
          : "Không có lô tồn đọng cần xử lý ngay."}
      </CardContent>
    </Card>
  );
}
export default function Overview() {
  const user = useContext(Account),
    { data, error } = useContext(BatchList);
  if (!data) return <Loading error={error} />;
  const work = queues(user);
  const flow = stages.map(([key, label, org, n]) => {
    const q = statusQueue(user, key);
    return {
      name: states[key],
      label,
      org,
      fill: color(n),
      href: q.href,
      count: data.filter(q.match!).length,
    };
  });
  return (
    <>
      <h1>Bảng điều khiển</h1>
      <section
        aria-label="Chỉ số"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics(user, data, work).map(
          ({ label, href, value, tone, note, icon: Icon }) => (
            <Link key={label} href={href}>
              <Card className="h-full py-4 gap-2 hover:border-primary">
                <CardHeader className="flex justify-between gap-2 text-muted-foreground text-[13px] font-medium">
                  {label}
                  <Icon className="size-4 shrink-0 text-primary" />
                </CardHeader>
                <CardContent className="flex flex-wrap items-baseline gap-2">
                  <strong className={"text-2xl tabular-nums " + tone}>
                    {value}
                  </strong>
                  <span className="text-xs text-muted-foreground">{note}</span>
                </CardContent>
              </Card>
            </Link>
          ),
        )}
      </section>
      <Card className="min-w-0 gap-4">
        <CardHeader>
          <CardTitle>Tiến độ dòng chảy lô rau trên chuỗi cung ứng</CardTitle>
        </CardHeader>
        <CardContent className="min-w-0">
          <div className="flex items-center gap-1 overflow-x-auto scroll-smooth pb-2">
            {flow.slice(0, 6).map(({ label, org, href, count, fill }, i) => (
              <Fragment key={href}>
                {i > 0 && (
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                )}
                <Link
                  href={href}
                  className="flex flex-1 min-w-32 flex-col gap-1 items-center rounded-lg border p-2 hover:border-primary text-xs"
                >
                  <span className="text-muted-foreground">{org}</span>
                  <b className="text-xl" style={{ color: fill }}>
                    {count}
                  </b>
                  <span className="font-medium">{label}</span>
                </Link>
              </Fragment>
            ))}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {flow.slice(6).map((x) => (
              <Link
                key={x.href}
                href={x.href}
                className="flex items-center justify-between gap-2 rounded-md bg-red-50 px-3 py-2 text-xs text-red-900 hover:underline"
              >
                {x.label}
                <Badge variant="outline" className="bg-white text-red-900">
                  {x.count}
                </Badge>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Phân bố lô theo trạng thái vòng đời</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              className="h-60 w-full"
              config={{ count: { label: "Số lô" } }}
            >
              <BarChart layout="vertical" data={flow}>
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  interval={0}
                  width={114}
                  tickLine={false}
                  axisLine={false}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="count"
                  radius={4}
                  barSize={16}
                  isAnimationActive={false}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Composition data={data} />
      </section>
      <Priority data={data} work={work} />
    </>
  );
}
