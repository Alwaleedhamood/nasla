import { formatPrice } from "@/lib/format";
import { RiyalIcon } from "./icons";

export default function Price({
  value,
  oldValue,
  className = "",
}: {
  value: number;
  oldValue?: number;
  className?: string;
}) {
  return (
    <span className={`flex items-baseline gap-2 ${className}`}>
      <span className="font-bold text-gold-dark">
        {formatPrice(value)} <RiyalIcon className="opacity-80" />
      </span>
      {oldValue && oldValue > value ? (
        <span className="text-xs text-navy-300 line-through">
          {formatPrice(oldValue)}
        </span>
      ) : null}
    </span>
  );
}
