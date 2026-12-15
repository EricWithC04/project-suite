export function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-6 text-ink">
      <section className="w-full max-w-xl rounded-xl border border-border-subtle bg-surface-raised p-8 shadow-sm">
        <p className="text-sm font-medium text-accent">
          Fase 0 · Validación técnica
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Suite Project
        </h1>
        <p className="mt-3 text-ink-muted">
          Base de Electron, React y Tailwind lista para la suite de
          herramientas.
        </p>

        <ul className="mt-6 space-y-2 text-sm text-ink-muted">
          <li>React montado sobre Vite con TypeScript.</li>
          <li>Estilos con Tailwind y tokens de tema.</li>
          <li>Ventana endurecida y persistencia local verificada.</li>
        </ul>

        <p className="mt-6 flex items-center gap-2 text-sm font-medium text-accent-strong">
          <span
            aria-hidden="true"
            className="inline-block size-2 rounded-full bg-accent"
          />
          En validación
        </p>
      </section>
    </main>
  );
}
