"use client";
import { useEffect, useState } from "react";
import { session } from "@/lib/api";
import Link from "next/link";
import { Sprout } from "lucide-react";
export default function TraceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [signedIn, setSignedIn] = useState<boolean>();
  useEffect(() => {
    const refresh = () => setSignedIn(Boolean(session()?.accessToken));
    refresh();
    window.addEventListener("pageshow", refresh);
    return () => window.removeEventListener("pageshow", refresh);
  }, []);
  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-5 pb-8 space-y-2 lg:space-y-4">
      <header className="flex items-center justify-between gap-2 flex-wrap border-b py-2 lg:py-4">
        <Link
          href="/trace"
          className="flex items-center gap-1 font-semibold text-primary sm:text-lg"
        >
          <Sprout />
          GreenTrace AI
        </Link>
        {signedIn !== undefined && (
          <Link
            href={signedIn ? "/batches/overview" : "/login"}
            className="text-xs font-medium text-primary hover:underline"
          >
            {signedIn ? "Về bảng điều khiển" : "Đăng nhập tổ chức"}
          </Link>
        )}
      </header>
      {children}
    </main>
  );
}
