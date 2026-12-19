"use client";
import { useEffect, useRef } from "react";
import "@/styles/website/responsive-image.css";

export type ResponsiveImageViewProps = {
  src: string; alt: string; className?: string; sizes: string; priority: boolean;
  width?: number; height?: number; aspect?: number;
  /** Ready-made srcSet strings; absent for images without generated variants (plain <img>). */
  avif?: string; webp?: string;
};

export default function ResponsiveImageView({ src, alt, className, sizes, priority, width, height, aspect, avif, webp }: ResponsiveImageViewProps) {
  const ref = useRef<HTMLImageElement>(null);
  // Image may finish loading before hydration, so onLoad would never fire for it.
  useEffect(() => { if (ref.current?.complete) ref.current.dataset.loaded = "1"; }, []);
  const done = (e: React.SyntheticEvent<HTMLImageElement>) => { e.currentTarget.dataset.loaded = "1"; };

  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- this component is the optimized <img> wrapper
    <img
      ref={ref}
      src={src}
      alt={alt}
      className={`rimg${className ? ` ${className}` : ""}`}
      width={width}
      height={height}
      // Reserves space before load without forcing a height on CSS-sized images.
      style={aspect && !height ? { aspectRatio: String(aspect) } : undefined}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : undefined}
      onLoad={done}
      onError={done}
    />
  );
  if (!avif && !webp) return img;
  return (
    <picture className="rimg-pic">
      {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}
      {webp && <source type="image/webp" srcSet={webp} sizes={sizes} />}
      {img}
    </picture>
  );
}
