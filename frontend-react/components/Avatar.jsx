import Image from "next/image";
import { AVATAR_FALLBACK } from "@/lib/config";

export default function Avatar({ src, alt, size = 40 }) {
  const dimension = typeof size === "number" ? size : 40;

  return (
    <Image
      src={src || AVATAR_FALLBACK}
      alt={alt || "Avatar"}
      width={dimension}
      height={dimension}
      className="rounded-full object-cover"
    />
  );
}
