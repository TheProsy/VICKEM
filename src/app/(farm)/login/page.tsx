"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, ShieldCheck } from "lucide-react"
import { Backdrop3D, HenIcon } from "@/components/public/chicken-icons"
import { useFarm } from "@/lib/store"
import { useToast } from "@/components/ui/toast"
import { ROLE_HOME, ROLE_LABELS } from "@/lib/permissions"
import type { Role } from "@/lib/types"
import { cn } from "@/lib/utils"

const ROLES: Array<{ role: Role; description: string }> = [
  { role: "owner", description: "Full access to every module, finances and staff." },
  { role: "manager", description: "Runs daily operations, reviews records and reports." },
  { role: "attendant", description: "Records eggs, feed, mortality, health and egg sales." },
  { role: "storekeeper", description: "Manages feed, inventory, suppliers and purchases." },
  { role: "sales", description: "Handles customers, sales, payments and receipts." },
]

function LoginForm() {
  const { ready, session, cloudStatus, supabaseConfigured, actions } = useFarm()
  const { toast } = useToast()
  const router = useRouter()

  const allowLocalMode =
    process.env.NODE_ENV !== "production" ||
    !supabaseConfigured ||
    cloudStatus === "schema_pending"

  const [tab, setTab] = useState<"signin" | "signup" | "demo">(
    supabaseConfigured ? "signin" : "demo"
  )
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [busy, setBusy] = useState(false)
  const [recoveryMode, setRecoveryMode] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [demoName, setDemoName] = useState("")
  const [demoRole, setDemoRole] = useState<Role>("owner")

  useEffect(() => {
    if (typeof window === "undefined") return
    const hash = window.location.hash
    if (
      hash.includes("type=recovery") ||
      window.location.search.includes("type=recovery")
    ) {
      setRecoveryMode(true)
    }
  }, [])

  useEffect(() => {
    if (ready && session && !recoveryMode) router.replace(ROLE_HOME[session.role])
  }, [ready, session, router, recoveryMode])

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      toast({
        title: "Enter your credentials",
        description: "Please provide both email and password.",
        variant: "destructive",
      })
      return
    }
    setBusy(true)
    try {
      await actions.signInWithEmail(email, password)
      toast({ title: "Signed in", description: "Welcome back to VICKEM Farms Ltd." })
    } catch (error) {
      toast({
        title: "Sign in failed",
        description:
          error instanceof Error
            ? error.message
            : "We could not sign you in. Check your details or reset your password.",
        variant: "destructive",
      })
    } finally {
      setBusy(false)
    }
  }

  const handleSignUp = async () => {
    setBusy(true)
    try {
      const result = await actions.signUpWithEmail(fullName, email, password)
      if (result.needsConfirmation) {
        toast({
          title: "Account created",
          description: "Your account is ready. Please sign in to continue.",
        })
        setTab("signin")
      } else {
        toast({
          title: "Account created",
          description: `Signed in as ${ROLE_LABELS[result.role ?? "attendant"]}.`,
        })
      }
    } catch (error) {
      toast({
        title: "Could not create account",
        description: error instanceof Error ? error.message : "Check the form details.",
        variant: "destructive",
      })
    } finally {
      setBusy(false)
    }
  }

  const handleReset = async () => {
    try {
      await actions.resetPassword(email)
      toast({
        title: "Password reset sent",
        description: `Check ${email} for a recovery link. Open it to set a new password.`,
      })
    } catch (error) {
      toast({
        title: "Could not send reset email",
        description: error instanceof Error ? error.message : "Enter a valid email address.",
        variant: "destructive",
      })
    }
  }

  const handleChangePassword = async () => {
    if (newPassword.length < 8) {
      toast({
        title: "Password too short",
        description: "Use at least 8 characters.",
        variant: "destructive",
      })
      return
    }
    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Re-enter the same new password in both fields.",
        variant: "destructive",
      })
      return
    }
    setBusy(true)
    try {
      await actions.changePassword(newPassword)
      toast({
        title: "Password updated",
        description: "Use your new password the next time you sign in.",
      })
      setNewPassword("")
      setConfirmPassword("")
      setRecoveryMode(false)
      if (session) router.replace(ROLE_HOME[session.role])
    } catch (error) {
      toast({
        title: "Could not update password",
        description:
          error instanceof Error
            ? error.message
            : "Open the recovery link from your email and try again.",
        variant: "destructive",
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-cream-50">
      <Backdrop3D variant="cream" />
      <div className="relative z-10 mx-auto grid min-h-screen max-w-5xl items-center gap-10 px-6 py-12 lg:grid-cols-2">
        <div className="animate-fade-up">
          <Link href="/" className="inline-block" aria-label="VICKEM Farms Ltd home">
            <Image
              src="/brand/vickem-logo.png"
              alt="VICKEM Farms Ltd — Healthy Birds. Fresh Food."
              width={220}
              height={146}
              className="h-auto w-44 rounded-2xl border border-stone-200 bg-white p-2 shadow-sm"
              priority
            />
          </Link>
          <p className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-forest-200 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-forest-800">
            <HenIcon className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
            Farm Operations Portal
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold text-forest-900">
          Sign in to the Farm Manager
        </h1>
        <p className="mt-4 max-w-md text-stone-600">
          Private operations workspace for VICKEM Farms Ltd, a registered limited liability
          company (RC 1445968), Golden Quarry Road, Elaite, Ajaokuta LGA, Kogi State.
        </p>
        <div className="mt-6 space-y-2.5 text-sm text-stone-600">
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-forest-600" />
            Role-based access enforced per staff account.
          </p>
          {supabaseConfigured ? (
            cloudStatus === "schema_pending" && (
              <p className="text-xs text-harvest-800">
                The online service is still being set up. Please try again shortly.
              </p>
            )
          ) : (
            <p className="text-xs text-stone-400">
              Offline mode — records are saved on this device only.
            </p>
          )}
        </div>
      </div>

      <div
        className="card-3d animate-rise-in rounded-2xl border border-stone-200 bg-white/95 p-6 shadow-xl backdrop-blur-sm"
        style={{ animationDelay: "120ms" }}
      >
        <div className="mb-5 flex gap-1 rounded-lg border border-stone-200 bg-stone-50 p-1 text-xs font-medium">
          {!recoveryMode && supabaseConfigured && (
            <>
              <button
                type="button"
                onClick={() => setTab("signin")}
                className={cn(
                  "flex-1 rounded-md px-3 py-2 transition-colors",
                  tab === "signin" ? "bg-white text-forest-900 shadow-sm" : "text-stone-600"
                )}
              >
                Staff sign in
              </button>
              <button
                type="button"
                onClick={() => setTab("signup")}
                className={cn(
                  "flex-1 rounded-md px-3 py-2 transition-colors",
                  tab === "signup" ? "bg-white text-forest-900 shadow-sm" : "text-stone-600"
                )}
              >
                Create account
              </button>
            </>
          )}
          {!recoveryMode && allowLocalMode && (
            <button
              type="button"
              onClick={() => setTab("demo")}
              className={cn(
                "flex-1 rounded-md px-3 py-2 transition-colors",
                tab === "demo" ? "bg-white text-forest-900 shadow-sm" : "text-stone-600"
              )}
            >
              Local access
            </button>
          )}
          {recoveryMode && (
            <p className="flex-1 px-3 py-2 font-semibold text-forest-900">
              Set a new password
            </p>
          )}
        </div>

        {recoveryMode && (
          <div key="recovery" className="animate-rise-in space-y-4">
            <p className="rounded-lg bg-mint-50 px-3 py-2 text-xs text-forest-800">
              Choose a new password for your staff account. Use at least 8 characters and
              do not reuse a password from another website.
            </p>
            <label className="block text-sm font-medium text-stone-700">
              New password
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200"
              />
            </label>
            <label className="block text-sm font-medium text-stone-700">
              Confirm new password
              <input
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleChangePassword()}
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200"
              />
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={handleChangePassword}
              className="inline-flex w-full items-center justify-center rounded-md bg-forest-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-forest-600 disabled:opacity-50"
            >
              {busy ? "Updating…" : "Update password"} <ArrowRight className="ml-1 h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setRecoveryMode(false)
                setNewPassword("")
                setConfirmPassword("")
              }}
              className="w-full text-center text-xs text-stone-500 underline hover:text-forest-800"
            >
              Back to sign in
            </button>
          </div>
        )}

        {!recoveryMode && tab === "signin" && (
          <div key="signin" className="animate-rise-in space-y-4">
            <label className="block text-sm font-medium text-stone-700">
              Email address
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vickemcom@gmail.com"
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200"
              />
            </label>
            <label className="block text-sm font-medium text-stone-700">
              Password
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSignIn()}
                placeholder="Enter your password"
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200"
              />
            </label>
            <button
              type="button"
              disabled={!ready || busy}
              onClick={handleSignIn}
              className="inline-flex w-full items-center justify-center rounded-md bg-forest-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-forest-600 disabled:opacity-50"
            >
              {busy ? "Signing in…" : "Sign in"} <ArrowRight className="ml-1 h-4 w-4" />
            </button>
            <div className="flex items-center justify-between text-xs text-stone-500">
              <button
                type="button"
                onClick={handleReset}
                className="underline hover:text-forest-800"
              >
                Forgot password?
              </button>
              <Link href="/" className="hover:text-forest-800">
                Back to website
              </Link>
            </div>
          </div>
        )}

        {!recoveryMode && tab === "signup" && (
          <div key="signup" className="animate-rise-in space-y-4">
            <p className="rounded-lg bg-mint-50 px-3 py-2 text-xs text-forest-800">
              The first user who creates an account automatically becomes{" "}
              <strong>Owner / Admin</strong>. Subsequent accounts start as{" "}
              <strong>Farm Attendant</strong> until updated in Employees.
            </p>
            <label className="block text-sm font-medium text-stone-700">
              Full name
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Victor Kem"
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200"
              />
            </label>
            <label className="block text-sm font-medium text-stone-700">
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vickemcom@gmail.com"
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200"
              />
            </label>
            <label className="block text-sm font-medium text-stone-700">
              Password (min 8 characters)
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200"
              />
            </label>
            <button
              type="button"
              disabled={!ready || busy}
              onClick={handleSignUp}
              className="inline-flex w-full items-center justify-center rounded-md bg-forest-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-forest-600 disabled:opacity-50"
            >
              {busy ? "Creating account…" : "Create account"} <ArrowRight className="ml-1 h-4 w-4" />
            </button>
          </div>
        )}

        {!recoveryMode && tab === "demo" && allowLocalMode && (
          <div key="demo" className="animate-rise-in">
            <label className="block text-sm font-medium text-stone-700">
              Your name
              <input
                value={demoName}
                onChange={(event) => setDemoName(event.target.value)}
                placeholder="e.g. Victor"
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-200"
              />
            </label>

            <p className="mt-5 mb-2 text-sm font-medium text-stone-700">Choose a role</p>
            <div className="grid gap-2">
              {ROLES.map((entry) => (
                <button
                  key={entry.role}
                  type="button"
                  onClick={() => setDemoRole(entry.role)}
                  className={cn(
                    "rounded-lg border px-4 py-3 text-left transition-colors",
                    demoRole === entry.role
                      ? "border-forest-600 bg-forest-50"
                      : "border-stone-200 hover:border-stone-300"
                  )}
                >
                  <span className="block text-sm font-semibold text-stone-900">
                    {ROLE_LABELS[entry.role]}
                  </span>
                  <span className="mt-0.5 block text-xs text-stone-500">
                    {entry.description}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-forest-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-forest-600 disabled:opacity-50"
              disabled={!ready || !demoName.trim()}
              onClick={() => {
                try {
                  actions.login(demoName, demoRole)
                } catch (error) {
                  toast({
                    title: "Sign in failed",
                    description:
                      error instanceof Error
                        ? error.message
                        : "We could not sign you in.",
                    variant: "destructive",
                  })
                }
              }}
            >
              Enter local workspace <ArrowRight className="ml-1 h-4 w-4" />
            </button>
            <p className="mt-3 text-center text-xs text-stone-400">
              Saves locally on this device until cloud database tables are activated.
            </p>
          </div>
        )}
      </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return <LoginForm />
}
