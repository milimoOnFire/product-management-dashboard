type SpinnerSize = 'sm' | 'md' | 'lg';

interface LoadingSpinnerProps {
  label?: string;
  size?: SpinnerSize;
}

const RING_SIZES: Record<SpinnerSize, string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-9 w-9 border-[3px]',
};

const WRAPPER_SIZES: Record<SpinnerSize, string> = {
  sm: 'gap-2 py-0 text-xs',
  md: 'gap-2.5 py-6 text-sm',
  lg: 'gap-3 py-12 text-sm',
};

export function LoadingSpinner({
  label = 'Loading...',
  size = 'md',
}: LoadingSpinnerProps) {
  return (
    <div
      className={`flex items-center justify-center ${WRAPPER_SIZES[size]}`}
      role="status"
    >
      <span
        aria-hidden="true"
        className={`inline-block animate-spin rounded-full border-slate-200 border-t-primary ${RING_SIZES[size]}`}
      />
      <span className="text-slate-500">{label}</span>
    </div>
  );
}
