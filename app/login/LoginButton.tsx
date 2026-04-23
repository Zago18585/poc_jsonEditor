"use client";

export default function LoginButton() {
  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    const form = e.currentTarget.closest("form");
    if (!form) return;
    const data = new FormData(form);
    const identifier = data.get("identifier") as string;
    const password = data.get("password") as string;
    // TODO: implement authentication logic
  }

  return (
    <button
      type="submit"
      onClick={handleClick}
      className="mt-1 w-full rounded-full bg-zinc-900 dark:bg-zinc-50 px-4 py-2.5 text-sm font-medium text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-200 transition-colors"
    >
      Sign in
    </button>
  );
}
