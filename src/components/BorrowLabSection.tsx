import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { LAB_SCENARIOS, type MemoryBinding } from '../data/rustData';

function renderToneBadge(binding: MemoryBinding) {
  switch (binding.stateTone) {
    case 'nominal':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#10B981]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{binding.ownershipState}</span>
        </span>
      );
    case 'warning':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F59E0B]">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{binding.ownershipState}</span>
        </span>
      );
    case 'error':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EF4444]">
          <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{binding.ownershipState}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF]">
          <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{binding.ownershipState}</span>
        </span>
      );
  }
}

export function BorrowLabSection() {
  const [scenarioId, setScenarioId] = useState(LAB_SCENARIOS[0].id);
  const [mode, setMode] = useState<'safe' | 'error'>('safe');
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);

  const scenario = LAB_SCENARIOS.find((s) => s.id === scenarioId) ?? LAB_SCENARIOS[0];
  const variant = mode === 'safe' ? scenario.safe : scenario.error;
  const currentStep = variant.steps[stepIndex] ?? variant.steps[0];

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setStepIndex(0);
    setIsPlaying(false);
  };

  const handleSelectMode = (nextMode: 'safe' | 'error') => {
    setMode(nextMode);
    setStepIndex(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= variant.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isPlaying, variant.steps.length]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(variant.code.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="laboratorio" className="border-b border-[#22252A]">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
        {/* Section Header + Mode Controls */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#EA580C]">
              02. Laboratorio interactivo
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Inspecciona el Borrow Checker paso a paso
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#9CA3AF]">
              {scenario.summary}
            </p>
          </div>

          {/* Safe vs Error Variant Toggle */}
          <div
            role="group"
            aria-label="Modo de verificación del compilador"
            className="inline-flex w-fit items-center gap-1 rounded-lg border border-[#22252A] bg-[#131519] p-1 shrink-0"
          >
            <button
              type="button"
              onClick={() => handleSelectMode('safe')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                mode === 'safe'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Código seguro</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectMode('error')}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                mode === 'error'
                  ? 'bg-[#991B1B] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Error detectado</span>
            </button>
          </div>
        </div>

        {/* Scenario Tabs */}
        <div
          role="tablist"
          aria-label="Escenarios del Borrow Checker"
          className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#22252A] pb-4"
        >
          {LAB_SCENARIOS.map((item) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectScenario(item.id)}
                className={`rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'border border-[#EA580C]/50 bg-[#1A1D22] text-white'
                    : 'border border-transparent text-[#9CA3AF] hover:bg-[#131519] hover:text-white'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Two-Zone Sandbox Layout */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Zone: Interactive Code & Playback Stage (7 cols) */}
          <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#22252A] bg-[#131519] lg:col-span-7">
            <div>
              {/* Stage Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#22252A] px-5 py-3.5">
                <span className="font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF]">
                  src/main.rs · {scenario.title}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#22252A] bg-[#0B0C0E] px-3 py-1.5 text-xs font-medium text-[#D1D5DB] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#374151] hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiar código</span>
                    </>
                  )}
                </button>
              </div>

              {/* Code Lines */}
              <div className="overflow-x-auto bg-[#0B0C0E] py-4 font-[family-name:var(--font-mono)] text-[13px] leading-6">
                {variant.code.map((lineText, idx) => {
                  const lineNumber = idx + 1;
                  const matchingStepIdx = variant.steps.findIndex((s) => s.line === lineNumber);
                  const isCurrentLine = currentStep.line === lineNumber;
                  const isInteractive = matchingStepIdx !== -1;

                  return (
                    <button
                      key={`${scenario.id}-${mode}-${lineNumber}`}
                      type="button"
                      disabled={!isInteractive}
                      onClick={() => {
                        if (isInteractive) {
                          setIsPlaying(false);
                          setStepIndex(matchingStepIdx);
                        }
                      }}
                      className={`flex w-full items-center px-5 py-0.5 text-left transition-colors duration-150 ${
                        isCurrentLine
                          ? variant.compiles
                            ? 'bg-[#EA580C]/15 text-white'
                            : 'bg-[#EF4444]/15 text-white'
                          : isInteractive
                            ? 'text-[#D1D5DB] hover:bg-[#16191E] cursor-pointer'
                            : 'text-[#6B7280] cursor-default'
                      }`}
                    >
                      <span className="w-8 shrink-0 select-none text-right pr-4 text-xs text-[#6B7280] tabular-nums">
                        {lineNumber}
                      </span>
                      <span className="whitespace-pre">{lineText || ' '}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Playback Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#22252A] bg-[#131519] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((p) => Math.max(0, p - 1));
                  }}
                  disabled={stepIndex === 0}
                  className="inline-flex h-10 items-center gap-1 rounded-md border border-[#22252A] bg-[#0B0C0E] px-3 text-xs font-medium text-[#D1D5DB] whitespace-nowrap shrink-0 transition-colors hover:border-[#374151] hover:text-white disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (stepIndex >= variant.steps.length - 1) {
                      setStepIndex(0);
                    }
                    setIsPlaying((prev) => !prev);
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#EA580C] px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#DC4C07]"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reproducir</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((p) => Math.min(variant.steps.length - 1, p + 1));
                  }}
                  disabled={stepIndex >= variant.steps.length - 1}
                  className="inline-flex h-10 items-center gap-1 rounded-md border border-[#22252A] bg-[#0B0C0E] px-3 text-xs font-medium text-[#D1D5DB] whitespace-nowrap shrink-0 transition-colors hover:border-[#374151] hover:text-white disabled:opacity-40"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF] tabular-nums">
                  Línea {currentStep.line} · Paso {stepIndex + 1} de {variant.steps.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(0);
                  }}
                  aria-label="Reiniciar simulación"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#22252A] bg-[#0B0C0E] text-[#9CA3AF] transition-colors hover:border-[#374151] hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Zone: Live Memory & Compiler Inspector (5 cols) */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            {/* Step Explanation + Compiler Outcome */}
            <div className="rounded-lg border border-[#22252A] bg-[#131519] p-6">
              <div className="flex items-center justify-between gap-3 border-b border-[#22252A] pb-4">
                {variant.compiles ? (
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#10B981]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{variant.diagnosticTitle}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#EF4444]">
                    <AlertOctagon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{variant.diagnosticTitle}</span>
                  </span>
                )}
                <span className="font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF]">
                  {variant.diagnosticCode}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#E5E7EB]">
                {currentStep.explanation}
              </p>

              <p className="mt-4 rounded-md border border-[#22252A] bg-[#0B0C0E] p-3.5 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[#9CA3AF]">
                {variant.diagnosticDetail}
              </p>
            </div>

            {/* Stack & Heap Memory Bindings Table */}
            <div className="flex-1 rounded-lg border border-[#22252A] bg-[#131519] p-6">
              <div className="flex items-center justify-between border-b border-[#22252A] pb-3">
                <h3 className="text-sm font-semibold text-white">
                  Estado de memoria (Stack / Heap)
                </h3>
                <span className="font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF] tabular-nums">
                  {currentStep.bindings.length} {currentStep.bindings.length === 1 ? 'registro' : 'registros'}
                </span>
              </div>

              <div className="divide-y divide-[#22252A]">
                {currentStep.bindings.map((binding, idx) => (
                  <div
                    key={`${binding.name}-${idx}`}
                    className="flex flex-col gap-1.5 py-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs">
                        <span className="font-semibold text-white">{binding.name}</span>
                        <span aria-hidden="true" className="text-[#4B5563]">
                          ·
                        </span>
                        <span className="text-[#9CA3AF]">{binding.region}</span>
                        <span aria-hidden="true" className="text-[#4B5563]">
                          ·
                        </span>
                        <span className="text-[#D1D5DB]">{binding.typeLabel}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-xs text-[#9CA3AF]">
                        {binding.valuePreview}
                      </span>
                      {renderToneBadge(binding)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
