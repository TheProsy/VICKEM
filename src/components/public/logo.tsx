import Image from "next/image"
import Link from "next/link"

export function Logo({
  light = false,
  variant = "compact",
}: {
  light?: boolean
  variant?: "compact" | "full"
}) {
  if (variant === "full") {
    return (
      <Link href="/" className="inline-block" aria-label="VICKEM Farms Ltd home">
        <Image
          src="/brand/vickem-logo.png"
          alt="VICKEM Farms Ltd — Healthy Birds. Fresh Food."
          width={220}
          height={146}
          className="h-auto w-44 rounded-xl bg-white p-1.5"
          priority
        />
      </Link>
    )
  }

  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="VICKEM Farms Ltd home">
      <Image
        src="/icons/vicfarm-icon.png"
        alt=""
        width={36}
        height={36}
        priority
        className="h-9 w-9 rounded-xl border border-forest-200/70 bg-white object-contain shadow-sm"
        aria-hidden="true"
      />
      <span
        className={
          light
            ? "font-display text-lg font-extrabold tracking-tight text-cream-100 sm:text-xl"
            : "font-display text-lg font-extrabold tracking-tight text-forest-900 sm:text-xl"
        }
      >
        VICKEM Farms
      </span>
    </Link>
  )
}
