import Link from "next/link";
import Image from "next/image";

type Size = "sm" | "md" | "lg";

const MARK_H: Record<Size, string> = {
  sm: "h-7",
  md: "h-9",
  lg: "h-11",
};
const TEXT: Record<Size, string> = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-3xl",
};

export default function Logo({
  size = "md",
  variant = "compact",
  className = "",
}: {
  size?: Size;
  variant?: "compact" | "full";
  className?: string;
}) {
  if (variant === "full") {
    return (
      <Link href="/" className={`inline-block ${className}`}>
        <Image
          src="/brand/logo-gold.png"
          alt="نصلة"
          width={533}
          height={1027}
          priority
          className="h-auto w-full"
        />
      </Link>
    );
  }

  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`}>
      <Image
        src="/brand/mark-gold.png"
        alt=""
        width={274}
        height={891}
        priority
        className={`${MARK_H[size]} w-auto`}
      />
      <span
        className={`${TEXT[size]} font-display font-bold gold-text leading-none`}
      >
        نصلة
      </span>
    </Link>
  );
}
