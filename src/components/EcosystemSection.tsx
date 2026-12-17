import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ECOSYSTEM_CRATES, type CrateEntry } from '../data/rustData';

type CategoryFilter = 'Todos' | CrateEntry['category'];

const CATEGORIES: CategoryFilter[] = ['Todos', 'Web y Async', 'Datos y CLI', 'Motores y UI'];

export function EcosystemSection() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Todos');
  const [selectedCrateId, setSelectedCrateId] = useState<string>(ECOSYSTEM_CRATES[0].id);
  const [copiedToml, setCopiedToml] = useState(false);

  const visibleCrates =
    selectedCategory === 'Todos'
      ? ECOSYSTEM_CRATES
      : ECOSYSTEM_CRATES.filter((c) => c.category === selectedCategory);

  const activeCrate =
    visibleCrates.find((c) => c.id === selectedCrateId) ?? visibleCrates[0] ?? ECOSYSTEM_CRATES[0];

  const handleCategoryChange = (cat: CategoryFilter) => {
    setSelectedCategory(cat);
    const firstMatch =
      cat === 'Todos' ? ECOSYSTEM_CRATES[0] : ECOSYSTEM_CRATES.find((c) => c.category === cat);
    if (firstMatch) {
      setSelectedCrateId(firstMatch.id);
    }
  };

  const handleCopyToml = async () => {
    try {
      await navigator.clipboard.writeText(activeCrate.cargoToml);
      setCopiedToml(true);
      window.setTimeout(() => setCopiedToml(false), 1800);
    } catch {
      setCopiedToml(false);
    }
  };

  return (
    <section id="ecosistema" className="border-b border-[#22252A]">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#EA580C]">
              03. Ecosistema Cargo y Crates
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Bibliotecas listas para producción con un solo comando
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#9CA3AF]">
              Cargo unifica gestión de dependencias, compilación cruzada, pruebas unitarias y
              documentación en una sola herramienta estándar.
            </p>
          </div>

          {/* Interactive Category Filter */}
          <div
            role="group"
            aria-label="Filtrar crates por categoría"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-[#22252A] bg-[#131519] p-1 shrink-0"
          >
            {CATEGORIES.map((category) => {
              const active = category === selectedCategory;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'bg-[#EA580C] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Crate Selector List + Detail Code Inspector */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Interactive Crate Directory */}
          <div className="divide-y divide-[#22252A] overflow-hidden rounded-lg border border-[#22252A] bg-[#131519] lg:col-span-5">
            {visibleCrates.map((crate) => {
              const isSelected = crate.id === activeCrate.id;
              return (
                <button
                  key={crate.id}
                  type="button"
                  onClick={() => setSelectedCrateId(crate.id)}
                  className={`flex w-full flex-col gap-1.5 p-5 text-left transition-colors duration-150 ${
                    isSelected ? 'bg-[#1B1E24]' : 'hover:bg-[#171A1F]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                      {crate.name}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF] tabular-nums">
                      v{crate.version} · {crate.downloads}
                    </span>
                  </div>
                  <p className="text-sm text-[#9CA3AF]">{crate.tagline}</p>
                  <p className="pt-1 text-xs text-[#6B7280]">
                    <span>{crate.category}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>Licencia {crate.license}</span>
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Active Crate Specification & Code Snippet */}
          <div className="flex flex-col justify-between rounded-lg border border-[#22252A] bg-[#131519] p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#22252A] pb-5">
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                    {activeCrate.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    <span>{activeCrate.category}</span>
                    <span aria-hidden="true" className="mx-2 text-[#4B5563]">
                      ·
                    </span>
                    <span className="tabular-nums">Versión {activeCrate.version}</span>
                    <span aria-hidden="true" className="mx-2 text-[#4B5563]">
                      ·
                    </span>
                    <span className="tabular-nums">{activeCrate.downloads} descargas</span>
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#D1D5DB] sm:text-base">
                {activeCrate.description}
              </p>

              {/* Cargo.toml line */}
              <div className="mt-6">
                <div className="flex items-center justify-between gap-3 pb-2">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF]">
                    Cargo.toml
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyToml}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D1D5DB] transition-colors hover:text-white"
                  >
                    {copiedToml ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copiar dependencia</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-md border border-[#22252A] bg-[#0B0C0E] px-4 py-3 font-[family-name:var(--font-mono)] text-xs text-[#F59E0B]">
                  <code>{activeCrate.cargoToml}</code>
                </pre>
              </div>

              {/* Example Usage */}
              <div className="mt-6">
                <p className="pb-2 font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF]">
                  Ejemplo idiomático en Rust
                </p>
                <pre className="overflow-x-auto rounded-md border border-[#22252A] bg-[#0B0C0E] p-4 font-[family-name:var(--font-mono)] text-xs leading-6 text-[#E5E7EB]">
                  <code>{activeCrate.exampleCode}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
