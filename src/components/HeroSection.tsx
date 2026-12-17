import { useState } from 'react';
import { ArrowRight, Cpu } from 'lucide-react';

const HERO_IMAGE = '/src/assets/images/hero_rust_architecture_1797526675856.jpg';

const METRICS_STRIP = [
  {
    value: '0 ms',
    label: 'Pausas de recolección',
    detail: 'Liberación determinista de memoria mediante alcance léxico (RAII).',
  },
  {
    value: '100 %',
    label: 'Seguridad verificada',
    detail: 'Ausencia de punteros nulos y condiciones de carrera al compilar.',
  },
  {
    value: '140 000+',
    label: 'Crates publicados',
    detail: 'Ecosistema unificado con Cargo para compilación, pruebas y docs.',
  },
  {
    value: '2024',
    label: 'Edición vigente',
    detail: 'Evolución continua sin romper compatibilidad con código anterior.',
  },
];

export function HeroSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="border-b border-[#22252A]">
      <div className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:px-10 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Value proposition & primary CTA */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#9CA3AF]">
                <span>Edición 2024</span>
                <span aria-hidden="true" className="mx-2 text-[#4B5563]">
                  ·
                </span>
                <span>Sistemas y WebAssembly</span>
                <span aria-hidden="true" className="mx-2 text-[#4B5563]">
                  ·
                </span>
                <span>Sin recolector de basura</span>
              </p>

              <h1 className="mt-5 font-[family-name:var(--font-display)] text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.08] font-bold tracking-tight text-white">
                Software fiable y veloz, garantizado al compilar.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
                Rust combina el control directo del hardware de C y C++ con un sistema de tipos que
                demuestra la seguridad de memoria y concurrencia antes de generar el binario final.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href="#laboratorio"
                  className="inline-flex items-center gap-2 rounded-md bg-[#EA580C] px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#DC4C07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
                >
                  <span>Explorar el Borrow Checker</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="#ecosistema"
                  className="py-2 text-sm font-medium text-[#D1D5DB] underline decoration-[#374151] underline-offset-8 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white hover:decoration-[#EA580C]"
                >
                  Ver crates de producción
                </a>
              </div>
            </div>

            <div className="mt-12 border-t border-[#22252A] pt-6">
              <pre className="overflow-x-auto text-xs leading-relaxed text-[#D1D5DB] sm:text-[13px]">
                <code>
                  <span className="text-[#EA580C]">fn</span>{' '}
                  <span className="text-white">main</span>() &#123;{'\n'}
                  {'    '}
                  <span className="text-[#EA580C]">let</span> objetivos = [
                  <span className="text-[#F59E0B]">"Sistemas"</span>,{' '}
                  <span className="text-[#F59E0B]">"WebAssembly"</span>,{' '}
                  <span className="text-[#F59E0B]">"Servicios"</span>];{'\n'}
                  {'    '}
                  <span className="text-[#EA580C]">for</span> ambito{' '}
                  <span className="text-[#EA580C]">in</span> objetivos &#123;{'\n'}
                  {'        '}println!(<span className="text-[#F59E0B]">"Compilado con seguridad: &#123;ambito&#125;"</span>);{'\n'}
                  {'    '}&#125;{'\n'}
                  &#125;
                </code>
              </pre>
            </div>
          </div>

          {/* Right column: Full-height visual anchor */}
          <div className="lg:col-span-6">
            <div className="relative h-72 overflow-hidden rounded-lg border border-[#22252A] bg-[#131519] sm:h-96 lg:h-full lg:min-h-[460px]">
              {!imgError ? (
                <img
                  src={HERO_IMAGE}
                  alt="Engranajes de titanio anodizado y cobre acoplados con precisión mecánica sobre fondo oscuro"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#16181D] to-[#0B0C0E] p-8 text-center">
                  <Cpu className="h-10 w-10 text-[#EA580C]" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-[#D1D5DB]">
                    Arquitectura mecánica de precisión Rust
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/85 via-[#0B0C0E]/20 to-transparent"
              />
              <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#D1D5DB]">
                    Objetivo nativo LLVM
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    x86_64 · ARM64 · wasm32-unknown-unknown
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column benchmark strip below hero split */}
        <div className="mt-14 grid grid-cols-1 gap-6 border-t border-[#22252A] pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {METRICS_STRIP.map((item) => (
            <div key={item.label} className="flex flex-col">
              <span className="font-[family-name:var(--font-mono)] text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-3xl">
                {item.value}
              </span>
              <span className="mt-2 text-sm font-semibold text-[#E5E7EB]">
                {item.label}
              </span>
              <span className="mt-1 text-sm leading-relaxed text-[#9CA3AF]">
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
