import { Button } from './Button';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorMessageProps) {
  return (
    <div
      className="flex items-start gap-4 rounded-lg border border-red-200 bg-red-50 p-5"
      role="alert"
    >
      <div
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600 font-bold text-white"
      >
        !
      </div>
      <div>
        <h3 className="m-0 text-base font-bold text-red-800">{title}</h3>
        <p className="mb-3 mt-1 text-sm text-red-800/90">{message}</p>
        {onRetry && <Button onClick={onRetry}>Try again</Button>}
      </div>
    </div>
  );
}
