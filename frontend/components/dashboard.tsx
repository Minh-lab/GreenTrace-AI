"use client";
import { Suspense, Fragment, useEffect, useState, createContext } from "react";
import { User, session, logout } from "@/lib/api";
import { Sprout, SearchCode, LogOut, Building2 } from "lucide-react";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenuBadge,
  SidebarGroupLabel,
  useSidebar,
  SidebarRail,
  SidebarMenu,
  SidebarGroup,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
export const Account = createContext<User>({
  unitId: "",
  unitName: "",
  orgMsp: "",
});
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { unitNames, type Batch, useRead, Loading } from "./common";
import {
  type Queue,
  queues,
  selected,
  overview,
  all,
  home,
  list,
} from "./queues";
export const BatchList = createContext<{
  data?: Batch[];
  error?: string;
  current?: Queue;
}>({});
const roles: Record<string, string> = {
  CoopOrgMSP: "Hợp tác xã",
  SupplyOrgMSP: "Sơ chế & Phân phối",
  RegulatorOrgMSP: "Cơ quan kiểm định",
};
function Menu({
  title,
  items,
  active,
  data,
}: {
  title: string;
  items: Queue[];
  active: string;
  data?: Batch[];
}) {
  const { setOpenMobile } = useSidebar();
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{title}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map(({ label, icon: Icon, href, match, tone }) => {
          const count = match ? data?.filter(match).length : undefined;
          return (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton
                className="text-[13px]"
                tooltip={label}
                isActive={href === active}
                asChild
              >
                <Link
                  href={href}
                  onClick={() => setOpenMobile(false)}
                  className={count || href === list ? "pr-10" : ""}
                >
                  <Icon />
                  <span>{label}</span>
                </Link>
              </SidebarMenuButton>
              {count !== undefined && (count > 0 || href === list) && (
                <SidebarMenuBadge className={tone}>{count}</SidebarMenuBadge>
              )}
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
function Shell({ user, children }: { user: User; children: React.ReactNode }) {
  const path = usePathname(),
    params = useSearchParams(),
    result = useRead<Batch[]>("/batches");
  const current = path === list ? selected(user, params) : undefined;
  const active = current?.href ?? (path === home ? home : list);
  const [, , id, grade] = path.split("/");
  const crumbs =
    path === home
      ? [overview]
      : path === list
        ? [overview, all, ...(current ? [current] : [])]
        : [
            all,
            { label: decodeURIComponent(id), href: list + "/" + id },
            ...(grade ? [{ label: "Phân loại AI", href: path }] : []),
          ];
  const role = roles[user.orgMsp];
  return (
    <SidebarProvider
      style={{ "--sidebar-width": "17rem" } as React.CSSProperties}
    >
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="GreenTrace AI" asChild>
                <Link href={home}>
                  <span className="bg-primary text-white flex size-8 shrink-0 items-center justify-center rounded-lg">
                    <Sprout />
                  </span>
                  <strong className="text-base group-data-[collapsible=icon]:hidden">
                    GreenTrace AI
                  </strong>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <Menu
            title="Tổng quan"
            items={[overview, all]}
            active={active}
            data={result.data}
          />
          <Menu
            title="Hàng đợi công việc"
            items={queues(user)}
            active={active}
            data={result.data}
          />
          <SidebarGroup>
            <SidebarGroupLabel>Tiện ích</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Tra cứu công khai (QR)" asChild>
                  <Link href="/trace">
                    <SearchCode />
                    <span>Tra cứu công khai (QR)</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip={`${role} · ${user.unitName}`}
                className="h-auto"
                asChild
              >
                <div>
                  <Building2 />
                  <div className="min-w-0 text-xs group-data-[collapsible=icon]:hidden">
                    <b>{role}</b>
                    <p className="text-muted-foreground">
                      {unitNames[user.unitId] ?? user.unitName}
                    </p>
                  </div>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Đăng xuất" onClick={logout}>
                <LogOut />
                <span>Đăng xuất</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="flex items-center gap-2 px-4 py-4">
          <SidebarTrigger />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb className="min-w-0">
            <BreadcrumbList>
              {crumbs.map(({ label, href }, i) => (
                <Fragment key={href}>
                  {i > 0 && <BreadcrumbSeparator />}
                  <BreadcrumbItem className="min-w-0 break-all">
                    {i === crumbs.length - 1 ? (
                      <BreadcrumbPage>{label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link href={href}>{label}</Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0">
          <Account.Provider value={user}>
            <BatchList.Provider key={active} value={{ ...result, current }}>
              {children}
            </BatchList.Provider>
          </Account.Provider>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function Page({ children }: { children: React.ReactNode }) {
  const [user, set] = useState<User>();
  useEffect(() => {
    const s = session();
    if (!s) logout();
    else set(s.user);
  }, []);
  if (!user) return null;
  return (
    <Suspense fallback={<Loading />}>
      <Shell user={user}>{children}</Shell>
    </Suspense>
  );
}
