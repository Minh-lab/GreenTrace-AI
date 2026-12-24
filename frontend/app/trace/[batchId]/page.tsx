import { RecordView } from "@/components/record";
import Link from "next/link";
export default function Trace() {
  return (
    <>
      <RecordView publicView />
      <Link className="block text-primary underline" href="/trace">
        Tra cứu lô khác
      </Link>
    </>
  );
}
