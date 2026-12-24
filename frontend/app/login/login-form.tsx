"use client";
import { useState } from "react";
import Link from "next/link";
import { Sprout } from "lucide-react";
import { api } from "@/lib/api";
import { Form } from "@/components/ui/form";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [username, setUser] = useState(""),
    [password, setPass] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>
            <span className="flex gap-2 items-center text-xl">
              <Sprout className="text-primary" />
              GreenTrace AI
            </span>
          </CardTitle>
          <CardDescription>Đăng nhập bằng tài khoản tổ chức</CardDescription>
        </CardHeader>
        <CardContent>
          <Form
            className="space-y-6"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                sessionStorage.setItem(
                  "session",
                  JSON.stringify(
                    await api("/auth/login", { username, password }),
                  ),
                );
                location.assign("/batches/overview");
              } catch (err) {
                setError(String(err));
                setBusy(false);
              }
            }}
          >
            <Field>
              <FieldLabel htmlFor="username">Tên đăng nhập</FieldLabel>
              <Input
                required
                id="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUser(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
              <Input
                required
                id="password"
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(e) => setPass(e.target.value)}
              />
            </Field>
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <Button className="w-full" disabled={busy}>
              Đăng nhập
            </Button>
            <div className="border-t pt-5">
              <p className="text-muted-foreground mb-3 text-xs">
                Chọn nhanh tài khoản thử nghiệm
              </p>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries({
                  COOP_01: "Hợp tác xã",
                  REG_01: "Cơ quan kiểm định",
                  SOCHE_A: "Sơ chế & Đóng gói A",
                  SOCHE_B: "Sơ chế & Đóng gói B",
                }).map(([id, role]) => (
                  <Button
                    type="button"
                    variant="outline"
                    key={id}
                    aria-label={id}
                    className="h-auto min-w-0 flex-col gap-1 px-1 py-2 whitespace-normal"
                    onClick={() => {
                      setUser(id.toLowerCase());
                      setPass("Demo@123");
                      setError("");
                    }}
                  >
                    <span className="text-xs text-muted-foreground font-normal">
                      {role}
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          </Form>
          <p className="mt-5 text-center text-sm">
            Bạn là người tiêu dùng?
            <Link
              className="block font-semibold text-primary underline underline-offset-4"
              href="/trace"
            >
              Tra cứu nguồn gốc bằng mã QR
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
