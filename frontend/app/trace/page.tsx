"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, Upload, Search, ArrowRight } from "lucide-react";
import { Dropzone } from "@/components/kibo/dropzone";
import { Panel } from "@/components/common";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const unreadable =
  "Không nhận diện được mã QR trong ảnh. Vui lòng chọn ảnh rõ nét hơn.";
const unavailable =
  "Không thể mở camera. Hãy cấp quyền trên localhost hoặc chọn Tải ảnh tem QR.";
const samples = [
  ["01", "Đang bày bán · Đạt chuẩn"],
  ["04", "Đã nâng hạng · Cần hậu kiểm"],
  ["05", "Đang thu hồi"],
];
function decode(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement | HTMLVideoElement,
) {
  const [w, h] =
    image instanceof HTMLVideoElement
      ? [image.videoWidth, image.videoHeight]
      : [image.naturalWidth, image.naturalHeight];
  if (!w || !h) return;
  const ratio = Math.min(
    1200 / Math.max(w, h),
    Math.max(1, 400 / Math.min(w, h)),
  );
  const width = Math.max(1, Math.round(w * ratio)),
    height = Math.max(1, Math.round(h * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);
  const text = jsQR(
    ctx.getImageData(0, 0, width, height).data,
    width,
    height,
  )?.data.trim();
  if (!text) return;
  // Only use the identifier; never navigate to a QR-supplied host.
  return text.match(
    /(?:^|\/trace\/)([A-Za-z0-9_-]{1,80})(?:\/?[?#].*|\/?)$/,
  )?.[1];
}
function CameraScan() {
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    if (!active) return;
    let stopped = false,
      stream: MediaStream | undefined,
      frame = 0,
      last = -Infinity;
    const player = video.current!,
      canvas = document.createElement("canvas");
    function stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
      player.srcObject = null;
    }
    function fail() {
      stop();
      setError(unavailable);
      setActive(false);
    }
    function scan(time: number) {
      if (stopped) return;
      if (time - last >= 180 && player.readyState >= 2) {
        last = time;
        try {
          const id = decode(canvas, player);
          if (id) {
            stop();
            location.assign("/trace/" + id);
            return;
          }
        } catch {
          fail();
          return;
        }
      }
      frame = requestAnimationFrame(scan);
    }
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (stopped) {
          stop();
          return;
        }
        player.srcObject = stream;
        await player.play();
        if (!stopped) frame = requestAnimationFrame(scan);
      } catch {
        if (!stopped) fail();
      }
    }
    start();
    return stop;
  }, [active]);
  return (
    <div className="space-y-3">
      <video
        ref={video}
        muted
        playsInline
        hidden={!active}
        className="w-full rounded-xl"
      />
      <Button
        onClick={() => {
          setError("");
          setActive(!active);
        }}
      >
        <Camera />
        {active ? "Tắt camera" : "Bật camera quét mã"}
      </Button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
function UploadScan() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function scan([file]: File[]) {
    if (!file) return;
    setBusy(true);
    setError("");
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (!mounted.current) return;
      const id = decode(document.createElement("canvas"), image);
      if (id) location.assign("/trace/" + id);
      else setError(unreadable);
    } catch {
      setError(unreadable);
    } finally {
      URL.revokeObjectURL(url);
      setBusy(false);
    }
  }
  return (
    <>
      <Dropzone
        disabled={busy}
        multiple={false}
        maxSize={10 * 1024 * 1024}
        accept={{
          "image/png": [".png"],
          "image/jpeg": [".jpg", ".jpeg"],
          "image/webp": [".webp"],
          "image/svg+xml": [".svg"],
        }}
        onDrop={scan}
        onError={() =>
          setError("Chọn một ảnh PNG, JPG, WebP hoặc SVG tối đa 10 MB.")
        }
        className="border-dashed bg-muted/30 whitespace-normal"
      >
        <Upload className="size-7 text-primary" />
        {busy ? "Đang đọc ảnh…" : "Chọn ảnh hoặc kéo thả tem QR"}
        <span className="text-muted-foreground text-xs">
          PNG, JPG, WebP, SVG · Tối đa 10 MB
        </span>
      </Dropzone>
      {error && (
        <p className="text-destructive" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
export default function TraceSearch() {
  const [camera, setCamera] = useState(false);
  return (
    <div className="space-y-5 py-5">
      <h1>Tra cứu nguồn gốc</h1>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title={
            <>
              <Search size={18} />
              Tra cứu theo mã lô
            </>
          }
        >
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              location.assign(
                "/trace/" +
                  encodeURIComponent(
                    String(new FormData(e.currentTarget).get("code")),
                  ),
              );
            }}
          >
            <Input
              required
              name="code"
              aria-label="Mã lô"
              placeholder="Nhập mã lô trên tem"
              pattern="[A-Za-z0-9_\-]{1,80}"
              maxLength={80}
            />
            <Button>Tra cứu</Button>
          </form>
          <p className="text-muted-foreground text-xs">
            Tra cứu nhanh các lô mẫu
          </p>
          <div className="divide-y">
            {samples.map(([n, label]) => {
              const code = "RC-COOP01-20261115-" + n;
              return (
                <Link
                  key={code}
                  href={"/trace/" + code}
                  className="flex items-center justify-between gap-2 py-3 hover:text-primary"
                >
                  <span>
                    <b>{code}</b>
                    <span className="block text-xs text-muted-foreground">
                      {label}
                    </span>
                  </span>
                  <ArrowRight size={16} />
                </Link>
              );
            })}
          </div>
        </Panel>
        <Panel
          title={
            <>
              <Camera size={18} />
              Quét mã QR
            </>
          }
        >
          <div className="flex gap-1 flex-wrap">
            {["Tải ảnh tem QR", "Quét bằng camera"].map((label, i) => (
              <Button
                size="sm"
                key={label}
                variant={camera === !!i ? "default" : "outline"}
                aria-pressed={camera === !!i}
                onClick={() => setCamera(!!i)}
              >
                {label}
              </Button>
            ))}
          </div>
          {camera ? <CameraScan /> : <UploadScan />}
          <p className="text-xs text-muted-foreground">
            Ảnh và video được đọc ngay trên thiết bị của bạn.
          </p>
        </Panel>
      </div>
    </div>
  );
}
