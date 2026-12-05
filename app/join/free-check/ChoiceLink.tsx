'use client';

import { useRouter } from 'next/navigation';

/**
 * Counts the choice, then moves on without reloading the page, so a partner who sent this visit is still known
 * at sign-up. Without scripts it is an ordinary link.
 */
export default function ChoiceLink({ to, className, children }: { to: 'go' | 'free'; className: string; children: React.ReactNode }) {
  const router = useRouter();
  const href = `/api/plan-choice?to=${to}`;
  return (
    <a
      href={href}
      className={className}
      onClick={async (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        await fetch(href, { redirect: 'manual' }).catch(() => null);
        router.push(to === 'go' ? '/join?plan=year' : '/join?plan=free');
      }}
    >
      {children}
    </a>
  );
}
