import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

export function MediaImage({
  src,
  alt,
  className,
  priority,
  sizes,
  fill = true,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fill?: boolean;
}) {
  if (!src) {
    return <div className={cn("bg-[#ebe8e2]", className)} aria-hidden />;
  }
  const imageProps = {
    src,
    alt,
    className: cn("object-cover", className),
    priority,
    sizes,
    unoptimized: src.startsWith("/api/") || src.startsWith("https://") || src.startsWith("http://"),
  } satisfies Partial<ImageProps>;
  if (fill) return <Image {...imageProps} alt={alt} fill />;
  return <Image {...imageProps} alt={alt} width={1200} height={1600} />;
}
