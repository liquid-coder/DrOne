import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="text-5xl font-bold text-primary">404</p>
      <p className="text-text-muted">পেজটি পাওয়া যায়নি · Page not found</p>
      <Link href="/" className="font-semibold text-primary underline-offset-4 hover:underline">
        Home
      </Link>
    </main>
  );
}
