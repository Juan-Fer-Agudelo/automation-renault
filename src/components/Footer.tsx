export function Footer() {
  return (
    <footer className="bg-[#0B0C0E]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-12 sm:flex-row sm:items-center lg:px-10">
        <div>
          <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-white">
            Rust
          </span>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            Guía técnica interactiva sobre ingeniería de sistemas y memoria segura.
          </p>
        </div>

        <nav aria-label="Enlaces del pie de página" className="flex flex-wrap items-center gap-6 text-xs text-[#9CA3AF]">
          <a href="#fundamentos" className="transition-colors hover:text-white">
            Fundamentos
          </a>
          <a href="#laboratorio" className="transition-colors hover:text-white">
            Laboratorio
          </a>
          <a href="#ecosistema" className="transition-colors hover:text-white">
            Ecosistema
          </a>
          <a href="#rendimiento" className="transition-colors hover:text-white">
            Rendimiento
          </a>
          <a href="#instalacion" className="transition-colors hover:text-white">
            Instalación
          </a>
        </nav>
      </div>
    </footer>
  );
}
