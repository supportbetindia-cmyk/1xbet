'use client';

import { useTransition } from 'react';

export function DeleteButton({
  id,
  action,
}: {
  id: string;
  action: (id: string) => Promise<void>;
}) {
  const [pending, start] = useTransition();

  return (
    <button
      onClick={() => {
        if (confirm('Delete this post? This cannot be undone.')) {
          start(() => action(id));
        }
      }}
      disabled={pending}
      className="px-2 py-1 text-xs text-red-400 hover:text-red-300 transition-colors disabled:opacity-50 cursor-pointer"
    >
      {pending ? '…' : 'Delete'}
    </button>
  );
}

export function SignOutButton({ action }: { action: () => Promise<void> }) {
  return (
    <form action={action}>
      <button
        type="submit"
        className="px-3 py-1.5 text-sm text-[#8ba4c0] hover:text-white transition-colors cursor-pointer"
      >
        Sign Out
      </button>
    </form>
  );
}
