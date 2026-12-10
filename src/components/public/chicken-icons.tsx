import type { SVGProps } from "react"
import { cn } from "@/lib/utils"

type IconProps = SVGProps<SVGSVGElement>

/**
 * Custom illustrated poultry icons tailored for VICKEM Farms Ltd.
 */
export function HenIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-6 w-6", className)}
      {...props}
    >
      <path
        d="M17.5 6.5c0-1.4 1.1-2.5 2.4-2.5.8 0 1.4.4 1.8 1 .4-.5 1-.8 1.7-.8 1.2 0 2.1 1 2.1 2.2 0 .5-.1.9-.4 1.3.7.3 1.2 1 1.2 1.8 0 1.1-.9 2-2 2h-6.8V6.5z"
        fill="currentColor"
        opacity="0.22"
      />
      <path
        d="M18.2 9.2c-.3-1.4.6-2.8 1.9-3 .7-.1 1.3.2 1.7.6.4-.8 1.2-1.3 2.1-1.1 1 .2 1.6 1.1 1.4 2.1.7.4 1.1 1.1 1 1.9-.1.9-.9 1.6-1.9 1.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.2 12.2l3.3 1.3-3.1 1.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24.2 15.8c0 1.2-.8 2.1-1.7 2.1-.8 0-1.4-.7-1.4-1.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M19.5 10.5c-1.8 0-3.2 1.3-3.5 3-.4 2-2.2 3-4.6 2.6-2.4-.4-5.2-2.6-6.9-4.1-.4 2-.2 4 .6 5.6-1 .2-1.9.7-2.6 1.5 1.3.7 2.2 1.2 3.1 1.8 1.4 3.4 4.7 5.6 8.9 5.6 5.4 0 9.6-3.7 10.4-8.9.4-2.8-.8-7.1-5.4-7.1z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 19.2c1.9 2.3 5.2 2.9 7.8 1.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="22.1" cy="12.3" r="1" fill="currentColor" />
      <path
        d="M13.5 26.5V29m0 0l-1.8 1m1.8-1l1.8 1M18 26.2V29m0 0l-1.6 1m1.6-1l1.8 1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function RoosterIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-6 w-6", className)}
      {...props}
    >
      <path
        d="M8.5 17.5C5.2 14.5 4 10.2 6.8 6.8c2-.4 3.8.8 4.4 2.7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M7 18.8C3.8 17.4 2.5 14 4.2 11.1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M18.8 8.3c-.2-1.8 1-3.3 2.6-3.3.7 0 1.4.4 1.8 1 .5-.7 1.3-1.1 2.2-.8 1 .3 1.6 1.4 1.3 2.5.7.5 1 1.4.6 2.2-.3.7-1 1.1-1.8 1.1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M20.2 10.4c-2 0-3.4 1.6-3.8 3.6-.6 2.6-2.8 4-5.9 3.6-1.6-.2-3-.9-3.9-2-.3 2.1.4 4.4 2 6.2 2.1 2.4 5.4 3.7 8.9 3.4 4.8-.4 8.2-4.1 8.2-8.7 0-3.2-2.1-6.1-5.5-6.1z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M25.5 12.6l3.2 1.1-3 1.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22.8" cy="12.7" r="1" fill="currentColor" />
      <path
        d="M13 19.6c2.2 1.8 5.2 1.7 7.1-.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M14.5 25.2V29m0 0l-1.7 1m1.7-1l1.6 1M19 24.8V29m0 0l-1.5 1m1.5-1l1.8 1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ChickIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-6 w-6", className)}
      {...props}
    >
      <path
        d="M16.2 7.5c.4-1.3 1.4-2.2 2.5-2.5-.2 1.1.1 2.1.7 2.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23.5 14c0-3.3-2.5-6-5.7-6-2.8 0-5 2-5.5 4.7-.3 1.3-1.3 2.1-2.6 2.1-1.3 0-2.5-.6-3.3-1.4-.4 1.5-.1 3 .7 4.2-.8.5-1.4 1.2-1.7 2.1 1 .2 1.8.6 2.5 1.3 1.6 2.9 4.7 4.7 8.3 4.7 5.1 0 9.1-3.7 9.1-8.4 0-1.2-.6-2.4-1.8-3.3z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23.5 14.3l3.1 1.1-3 1.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20.2" cy="13.2" r="1" fill="currentColor" />
      <path
        d="M12.2 19.2c1.8 1.5 4.4 1.4 6.1-.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M14.2 25.7V29m0 0l-1.5 1m1.5-1l1.5 1M18.4 25.5V29m0 0l-1.4 1m1.4-1l1.6 1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function EggBasketIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-6 w-6", className)}
      {...props}
    >
      <path
        d="M10.8 15.5c0-3.1 2-6.3 4.2-6.3s4.2 3.2 4.2 6.3"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M17.2 15.5c.3-2.4 1.8-4.7 3.6-4.7 1.9 0 3.5 2.5 3.6 4.7"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M7.6 15.5c.2-2.1 1.5-4.1 3.1-4.1 1 0 1.9.7 2.6 1.8"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M5 15.5h22l-2.3 9.2a2.5 2.5 0 0 1-2.4 1.8H9.7a2.5 2.5 0 0 1-2.4-1.8L5 15.5z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M6.4 20.5h19.2M12.5 15.5l1 11M19.5 15.5l-1 11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  )
}

export function FarmCoopIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-6 w-6", className)}
      {...props}
    >
      <path
        d="M4 15.2L16 6l12 9.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 13.5V26h18V13.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 26v-6.5a2.5 2.5 0 0 1 5 0V26"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="14"
        y="10.5"
        width="4"
        height="3.5"
        rx="0.7"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

/**
 * Large sculptural rooster crest silhouette designed to blend cleanly into 3D backgrounds.
 */
export function SculpturalRoosterBackdrop({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 360 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-72 w-72", className)}
      {...props}
    >
      {/* Sunburst halo echoing the VICKEM crest */}
      <path
        d="M44 218C44 128 110 56 196 56c86 0 140 72 132 162"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        opacity="0.22"
      />
      {/* Rooster body & proud breast */}
      <path
        d="M214 96c-20 0-34 15-39 36-7 28-30 44-63 40-18-2-36-11-48-24-4 24 4 50 22 70 24 26 60 40 99 36 53-5 92-45 92-96 0-35-24-62-63-62z"
        fill="currentColor"
        opacity="0.16"
      />
      {/* Sculpted comb */}
      <path
        d="M196 95c-4-20 10-37 28-38 8 0 16 4 21 11 6-8 15-12 25-9 11 4 17 16 14 28 8 6 11 16 7 25-4 8-12 13-22 13"
        fill="currentColor"
        opacity="0.26"
      />
      {/* Tail feathers */}
      <path
        d="M96 190c-38-30-52-78-22-118 22-4 42 9 48 31M78 206c-36-16-50-54-30-86M68 222c-28-6-42-32-34-60"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.3"
      />
      {/* Beak & wattle */}
      <path
        d="M276 126l38 14-36 18z"
        fill="currentColor"
        opacity="0.32"
      />
      <path
        d="M262 164c0 16-10 27-22 27-10 0-18-9-18-21"
        fill="currentColor"
        opacity="0.24"
      />
      {/* Wing flourish */}
      <path
        d="M138 202c26 24 64 24 88-2"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.34"
      />
      {/* Leaf & egg crest base */}
      <path
        d="M98 288c32-28 74-36 112-20 26 11 48 24 80 18"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.22"
      />
      <ellipse
        cx="210"
        cy="296"
        rx="20"
        ry="26"
        transform="rotate(-10 210 296)"
        fill="currentColor"
        opacity="0.2"
      />
      <ellipse
        cx="248"
        cy="300"
        rx="18"
        ry="24"
        transform="rotate(8 248 300)"
        fill="currentColor"
        opacity="0.16"
      />
    </svg>
  )
}

/**
 * Large sculptural laying hen + basket of eggs silhouette for blended backgrounds.
 */
export function SculpturalHenEggsBackdrop({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-64 w-64", className)}
      {...props}
    >
      <path
        d="M196 108c-19 0-34 14-38 32-5 22-24 32-50 28-26-4-56-28-74-45-5 22-2 44 7 62-11 2-21 8-29 17 14 7 24 13 34 20 15 37 52 62 98 62 60 0 106-41 115-98 5-31-9-78-63-78z"
        fill="currentColor"
        opacity="0.14"
      />
      <path
        d="M182 95c-3-16 7-31 21-33 8-1 15 2 19 7 4-9 13-14 23-12 11 2 18 12 15 23 8 4 12 12 11 21"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.28"
      />
      <path
        d="M256 126l34 14-32 16"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.3"
      />
      <path
        d="M108 198c22 26 58 32 86 14"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.28"
      />
      <ellipse cx="76" cy="248" rx="18" ry="24" fill="currentColor" opacity="0.2" />
      <ellipse cx="108" cy="254" rx="18" ry="24" fill="currentColor" opacity="0.16" />
    </svg>
  )
}

type BackdropVariant = "hero" | "mint" | "cream" | "forest" | "workspace" | "cta"

const backdropThemes: Record<
  BackdropVariant,
  {
    meshOpacity: string
    roosterClass: string
    henClass: string
    blendMode: string
    orbWarm: string
    orbForest: string
    ringBorder: string
  }
> = {
  hero: {
    meshOpacity: "opacity-55",
    roosterClass: "text-forest-900/[0.08]",
    henClass: "text-harvest-700/[0.09]",
    blendMode: "mix-blend-multiply",
    orbWarm: "rgba(217, 164, 65, 0.28)",
    orbForest: "rgba(23, 61, 43, 0.16)",
    ringBorder: "border-forest-800/10",
  },
  mint: {
    meshOpacity: "opacity-45",
    roosterClass: "text-forest-900/[0.08]",
    henClass: "text-leaf-700/[0.11]",
    blendMode: "mix-blend-multiply",
    orbWarm: "rgba(217, 164, 65, 0.22)",
    orbForest: "rgba(109, 141, 83, 0.22)",
    ringBorder: "border-forest-800/10",
  },
  cream: {
    meshOpacity: "opacity-40",
    roosterClass: "text-forest-900/[0.075]",
    henClass: "text-harvest-700/[0.09]",
    blendMode: "mix-blend-multiply",
    orbWarm: "rgba(217, 164, 65, 0.24)",
    orbForest: "rgba(23, 61, 43, 0.13)",
    ringBorder: "border-forest-800/10",
  },
  forest: {
    meshOpacity: "opacity-25",
    roosterClass: "text-harvest-300/[0.14]",
    henClass: "text-cream-100/[0.10]",
    blendMode: "mix-blend-screen",
    orbWarm: "rgba(217, 164, 65, 0.22)",
    orbForest: "rgba(109, 141, 83, 0.25)",
    ringBorder: "border-cream-100/10",
  },
  cta: {
    meshOpacity: "opacity-25",
    roosterClass: "text-harvest-300/[0.16]",
    henClass: "text-cream-100/[0.10]",
    blendMode: "mix-blend-screen",
    orbWarm: "rgba(217, 164, 65, 0.26)",
    orbForest: "rgba(109, 141, 83, 0.22)",
    ringBorder: "border-cream-100/15",
  },
  workspace: {
    meshOpacity: "opacity-25",
    roosterClass: "text-forest-900/[0.045]",
    henClass: "text-harvest-700/[0.04]",
    blendMode: "mix-blend-multiply",
    orbWarm: "rgba(217, 164, 65, 0.12)",
    orbForest: "rgba(23, 61, 43, 0.08)",
    ringBorder: "border-forest-800/[0.06]",
  },
}

/**
 * Branded VICKEM Farms Ltd 3D architectural backdrop:
 * - Tilted 3D perspective mesh & ambient layered depth rings
 * - Multi-layered volumetric forest + harvest gold light orbs
 * - Large blended chicken silhouettes fused seamlessly into the background
 */
export function Backdrop3D({
  variant = "hero",
  className,
}: {
  variant?: BackdropVariant
  className?: string
}) {
  const theme = backdropThemes[variant]
  const isCompact = variant === "workspace"

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    >
      {/* 3D Perspective Grid Floor */}
      <div
        className={cn(
          "backdrop-3d-mesh absolute -inset-x-16 -top-12 h-[125%]",
          theme.meshOpacity
        )}
      />

      {/* Tilted 3D Glass Architectural Planes (decorative, skipped in the workspace
          so the app stays smooth on low-end field devices) */}
      {!isCompact && (
        <>
          <div
            className={cn(
              "animate-float-slow absolute -right-20 top-8 h-72 w-72 rounded-[2.5rem] border bg-gradient-to-br from-white/20 to-transparent shadow-inner backdrop-blur-[1px] sm:h-96 sm:w-96",
              theme.ringBorder
            )}
            style={{ transform: "perspective(1000px) rotateX(18deg) rotateY(-18deg) rotate(12deg)" }}
          />
          <div
            className={cn(
              "animate-float-delayed absolute -left-24 bottom-6 hidden h-64 w-64 rounded-[2rem] border bg-gradient-to-tr from-white/15 to-transparent sm:block",
              theme.ringBorder
            )}
            style={{ transform: "perspective(1000px) rotateX(-14deg) rotateY(16deg) rotate(-10deg)" }}
          />
        </>
      )}

      {/* Volumetric Ambient Light Spheres (Forest Green + Harvest Gold).
          The workspace uses static, filter-free gradients to avoid repaint cost. */}
      <div
        className={cn(
          "absolute -right-24 -top-24 h-80 w-80 rounded-full sm:h-[30rem] sm:w-[30rem]",
          !isCompact && "animate-orbit-glow blur-3xl"
        )}
        style={{
          background: `radial-gradient(circle at 35% 35%, ${theme.orbWarm}, transparent 72%)`,
        }}
      />
      <div
        className={cn(
          "absolute -bottom-28 -left-20 h-72 w-72 rounded-full sm:h-[26rem] sm:w-[26rem]",
          !isCompact && "animate-float-delayed blur-3xl"
        )}
        style={{
          background: `radial-gradient(circle at 60% 45%, ${theme.orbForest}, transparent 75%)`,
        }}
      />

      {/* BIG Chicken Silhouettes Seamlessly Blended into Background */}
      <div
        className={cn(
          "absolute -bottom-10 -right-10 sm:-bottom-8 sm:right-[2%] lg:right-[4%]",
          !isCompact && "animate-breathe-3d",
          theme.blendMode,
          theme.roosterClass
        )}
        style={{
          maskImage:
            "radial-gradient(circle at 52% 50%, rgba(0,0,0,0.95) 42%, rgba(0,0,0,0.35) 68%, transparent 88%)",
          WebkitMaskImage:
            "radial-gradient(circle at 52% 50%, rgba(0,0,0,0.95) 42%, rgba(0,0,0,0.35) 68%, transparent 88%)",
        }}
      >
        <SculpturalRoosterBackdrop
          className={cn(
            isCompact
              ? "h-64 w-64 sm:h-80 sm:w-80 lg:h-96 lg:w-96"
              : "h-64 w-64 sm:h-80 sm:w-80 lg:h-[28rem] lg:w-[28rem]"
          )}
        />
      </div>

      {!isCompact && (
        <div
          className={cn(
            "animate-float-delayed absolute -left-14 top-6 hidden sm:block",
            theme.blendMode,
            theme.henClass
          )}
          style={{
            maskImage:
              "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.9) 35%, rgba(0,0,0,0.3) 65%, transparent 86%)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.9) 35%, rgba(0,0,0,0.3) 65%, transparent 86%)",
          }}
        >
          <SculpturalHenEggsBackdrop className="h-56 w-56 lg:h-72 lg:w-72" />
        </div>
      )}
    </div>
  )
}
