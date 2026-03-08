export default function Loading() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-10 h-10 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin"
          aria-hidden
        />
        <p className="text-slate-600 text-sm">Загрузка...</p>
      </div>
    </div>
  );
}
