"use client";
import { RecordView } from "@/components/record";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sprout } from "lucide-react";
export default function Trace() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-6 space-y-5">
      <header className="flex items-center justify-between gap-3 flex-wrap border-b pb-5">
        <div className="flex items-center text-lg gap-2 font-semibold">
          <Sprout className="text-primary" />
          GreenTrace AI
        </div>
        <Form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            location.assign(
              "/trace/" +
                encodeURIComponent(
                  String(new FormData(e.currentTarget).get("code")).trim(),
                ),
            );
          }}
        >
          <Input
            name="code"
            aria-label="Mã lô"
            placeholder="Nhập mã lô khác"
            required
            pattern="[A-Za-z0-9_\-]{1,80}"
          />
          <Button>Tra cứu</Button>
        </Form>
      </header>
      <RecordView publicView />
    </main>
  );
}
