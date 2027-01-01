import Image from "next/image";

const REMOTE = /^https:\/\/(utfs\.io|uploadthing\.com|[^/]+\.ufs\.sh)\//i;

/** A content image. Local files and known upload hosts go through next/image. */
export function Shot({
  src,
  alt,
  width,
  height,
  priority = false,
  sizes,
  className,
  "data-person": dataPerson,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  sizes?: string;
  className?: string;
  "data-person"?: string;
}) {
  const optimizable = src.startsWith("/") || REMOTE.test(src);
  if (!optimizable) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        data-person={dataPerson}
        loading={priority ? undefined : "lazy"}
        decoding="async"
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      sizes={sizes}
      className={className}
      data-person={dataPerson}
    />
  );
}
