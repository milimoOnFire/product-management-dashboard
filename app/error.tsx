'use client';

import { ErrorMessage } from '@/components/ui/ErrorMessage';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl p-8">
      <ErrorMessage
        title="Unexpected error"
        message={error.message}
        onRetry={reset}
      />
    </div>
  );
}
