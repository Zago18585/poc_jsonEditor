import Link from "next/link";

export default function Navbar() {
  return (
    <header className="w-full border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
      <nav className="mx-auto flex h-14 max-w-5xl items-center justify-end gap-6 px-6">
        <Link
          href="/json-editor"
          className="text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors"
        >
          JSON Editor
        </Link>
        <Link
          href="/login"
          className="rounded-full bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors"
        >
          Register
        </Link>
      </nav>
    </header>
  );
}
