import Link from "next/link"

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="mb-4 font-display text-5xl font-bold">Page Not Found</h1>
        <p className="mb-8 text-stone-600">
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/"
          className="rounded-md bg-forest-700 px-6 py-3 font-medium text-white hover:bg-forest-600"
        >
          Go to Home
        </Link>
      </div>
    </div>
  )
}
