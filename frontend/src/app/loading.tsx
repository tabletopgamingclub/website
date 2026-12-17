export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="flex flex-1 justify-center px-4 py-16 sm:px-6">
      <div className="w-full max-w-3xl animate-pulse space-y-4">
        <div className="h-4 w-28 rounded bg-muted" />
        <div className="h-9 w-64 rounded bg-muted" />
        <div className="h-24 rounded-xl bg-muted" />
        <span className="sr-only">Cargando contenido…</span>
      </div>
    </div>
  );
}
