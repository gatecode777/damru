import manifest from "@/lib/imageManifest.json";
import ResponsiveImageView from "./ResponsiveImageView";

// Server component: the manifest lookup stays out of the client bundle.
const files = manifest as Record<string, { w: number; h: number; widths: number[] }>;
const enc = (p: string) => p.split("/").map(encodeURIComponent).join("/");

type Props = {
  /** Local asset path, e.g. "/assets/images/pizza1.jpg". External URLs fall back to a plain <img>. */
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  /** Above-the-fold/LCP image only: eager + high fetch priority. */
  priority?: boolean;
  widths?: number[];
};

export default function ResponsiveImage({ src, alt, width, height, className, sizes = "100vw", priority = false, widths = [400, 800, 1200] }: Props) {
  const meta = files[src];
  if (!meta) return <ResponsiveImageView src={src} alt={alt} className={className} sizes={sizes} priority={priority} width={width} height={height} />;

  // Only widths the script actually generated, plus the original width.
  const usable = [...new Set([...widths.filter(w => meta.widths.includes(w)), meta.w])].sort((a, b) => a - b);
  const base = enc(src.replace(/\.[^./]+$/, ""));
  const set = (ext: string) => usable.map(w => `${base}-${w}w.${ext} ${w}w`).join(", ");
  return (
    <ResponsiveImageView
      src={src} alt={alt} className={className} sizes={sizes} priority={priority}
      width={width} height={height} aspect={meta.w / meta.h}
      avif={set("avif")} webp={set("webp")}
    />
  );
}
