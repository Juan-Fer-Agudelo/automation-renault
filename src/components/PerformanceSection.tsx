import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { BENCHMARK_WORKLOADS, INSTALL_TABS } from '../data/rustData';

export function PerformanceSection() {
  const [workloadId, setWorkloadId] = useState(BENCHMARK_WORKLOADS[0].id);
  const [installTabId, setInstallTabId] = useState(INSTALL_TABS[0].id);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const activeWorkload =
    BENCHMARK_WORKLOADS.find((w) => w.id === workloadId) ?? BENCHMARK_WORKLOADS[0];
  const activeInstall = INSTALL_TABS.find((t) => t.id === installTabId) ?? INSTALL_TABS[0];

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(activeInstall.command);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      setCopiedCmd(false);
    }
  };

  return (
    <section id="rendimiento" className="border-b border-[#22252A]">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
        {/* Benchmark Header & Workload Selector */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#EA580C]">
              04. Rendimiento determinista
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Velocidad predecible y menor huella en producción
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#9CA3AF]">
              Sin máquina virtual ni ciclos de recolección de basura, la latencia del percentil 99
              se mantiene estable bajo carga sostenida.
            </p>
          </div>

          <div
            role="group"
            aria-label="Seleccionar carga de trabajo"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-[#22252A] bg-[#131519] p-1 shrink-0"
          >
            {BENCHMARK_WORKLOADS.map((w) => {
              const active = w.id === activeWorkload.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWorkloadId(w.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active ? 'bg-[#EA580C] text-white' : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {w.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Benchmark Table + Engineering Case Proof Adjacent */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="overflow-hidden rounded-lg border border-[#22252A] bg-[#131519] lg:col-span-8">
            <div className="border-b border-[#22252A] px-6 py-4">
              <p className="text-xs text-[#9CA3AF]">{activeWorkload.context}</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#22252A] text-xs font-medium text-[#9CA3AF]">
                    <th className="px-6 py-3.5">Entorno</th>
                    <th className="px-6 py-3.5 text-right">Latencia p99</th>
                    <th className="px-6 py-3.5 text-right">Memoria RSS</th>
                    <th className="px-6 py-3.5">Rendimiento ({activeWorkload.throughputUnit})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#22252A] tabular-nums">
                  {activeWorkload.rows.map((row) => (
                    <tr key={row.language} className={row.highlight ? 'bg-[#181B20]' : ''}>
                      <td className="px-6 py-4 font-medium text-white whitespace-nowrap">
                        {row.language}
                      </td>
                      <td className="px-6 py-4 text-right font-[family-name:var(--font-mono)] text-xs text-[#D1D5DB] whitespace-nowrap">
                        {row.latencyP99Ms.toFixed(1)} ms
                      </td>
                      <td className="px-6 py-4 text-right font-[family-name:var(--font-mono)] text-xs text-[#D1D5DB] whitespace-nowrap">
                        {row.memoryMb} MB
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-full max-w-[180px] overflow-hidden rounded-sm bg-[#0B0C0E]">
                            <div
                              className={`h-full rounded-sm ${
                                row.highlight ? 'bg-[#EA580C]' : 'bg-[#4B5563]'
                              }`}
                              style={{ width: `${row.throughputPct}%` }}
                            />
                          </div>
                          <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-white whitespace-nowrap">
                            {row.throughputLabel}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Adjacent Proof Block (Claim-to-Proof Adjacency) */}
          <aside className="flex flex-col justify-between rounded-lg border border-[#22252A] bg-[#131519] p-6 sm:p-8 lg:col-span-4">
            <div>
              <p className="text-xs font-medium text-[#EA580C]">
                Caso de ingeniería en producción
              </p>
              <blockquote className="mt-4 text-base leading-relaxed text-[#E5E7EB]">
                “Al reescribir nuestro servicio crítico de Read States de Go a Rust eliminamos los
                picos periódicos de latencia causados por el recolector de basura, reduciendo el uso
                de CPU y manteniendo la latencia p99 plana.”
              </blockquote>
            </div>

            <div className="mt-8 border-t border-[#22252A] pt-4">
              <p className="text-sm font-semibold text-white">Jesse Howarth</p>
              <p className="mt-0.5 text-xs text-[#9CA3AF]">
                Ingeniero de Sistemas · Discord Engineering
              </p>
              <p className="mt-2 font-[family-name:var(--font-mono)] text-xs text-[#D1D5DB] tabular-nums">
                Latencia sin picos cada 2 min · Tráfico en vivo a escala
              </p>
            </div>
          </aside>
        </div>

        {/* Installation & Quickstart Block */}
        <div
          id="instalacion"
          className="mt-14 rounded-lg border border-[#22252A] bg-[#131519] p-6 sm:p-10"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-medium text-[#EA580C]">
                <Terminal className="h-4 w-4" aria-hidden="true" />
                <span>Puesta en marcha</span>
              </div>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                Instala Rust y compila tu primer binario
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                {activeInstall.note}
              </p>
            </div>

            <div
              role="group"
              aria-label="Sistema operativo o flujo de inicio"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-[#22252A] bg-[#0B0C0E] p-1 shrink-0"
            >
              {INSTALL_TABS.map((tab) => {
                const active = tab.id === activeInstall.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setInstallTabId(tab.id)}
                    className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      active ? 'bg-[#EA580C] text-white' : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-stretch justify-between gap-3 rounded-md border border-[#22252A] bg-[#0B0C0E] p-4 sm:flex-row sm:items-center">
            <code className="overflow-x-auto font-[family-name:var(--font-mono)] text-xs text-[#E5E7EB] sm:text-sm">
              {activeInstall.command}
            </code>
            <button
              type="button"
              onClick={handleCopyCommand}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#1A1D22] px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#252930]"
            >
              {copiedCmd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copiar comando</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
