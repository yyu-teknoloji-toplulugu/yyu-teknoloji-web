interface AdminErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function AdminErrorState({
  title = "Veriler yüklenemedi",
  message,
  onRetry,
}: AdminErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-5 text-[#F5F9FF]"
    >
      <p className="text-sm font-semibold text-[#FCA5A5]">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-[#E2E8F0]">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex items-center rounded-lg border border-[#EF4444]/40 bg-[#0D192B] px-3 py-1.5 text-xs font-medium text-[#F5F9FF] transition-colors duration-200 hover:bg-[#162742]"
        >
          Tekrar Dene
        </button>
      ) : null}
    </div>
  );
}
