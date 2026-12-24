"use client";

import QR from "qrcode";
import { type HTMLAttributes, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type QRCodeProps = HTMLAttributes<HTMLDivElement> & {
  data: string;
  foreground?: string;
  background?: string;
  robustness?: "L" | "M" | "Q" | "H";
};

export const qrOptions = {
  color: { dark: "#18231d", light: "#ffffff" },
  margin: 4,
  scale: 12,
  errorCorrectionLevel: "M",
} as const;
export const QRCode = ({
  data,
  foreground = qrOptions.color.dark,
  background = qrOptions.color.light,
  robustness = "M",
  className,
  ...props
}: QRCodeProps) => {
  const [svg, setSVG] = useState("");
  useEffect(() => {
    let live = true;
    const size = QR.create(data, { errorCorrectionLevel: robustness }).modules
      .size;
    QR.toString(data, {
      ...qrOptions,
      type: "svg",
      color: { dark: foreground, light: background },
      errorCorrectionLevel: robustness,
      width: (size + 2 * qrOptions.margin) * qrOptions.scale,
    }).then((value) => {
      if (live) setSVG(value);
    });
    return () => {
      live = false;
    };
  }, [data, foreground, background, robustness]);
  if (!svg) {
    return null;
  }

  return (
    <div
      className={cn("size-full", "[&_svg]:size-full", className)}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: "Required for SVG"
      dangerouslySetInnerHTML={{ __html: svg }}
      {...props}
    />
  );
};
