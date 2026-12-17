import { useState } from 'react';
import { Layers, ShieldCheck } from 'lucide-react';

const MEMORY_IMG = '/src/assets/images/rust_memory_blocks_1797526676300.jpg';
const CONCURRENCY_IMG = '/src/assets/images/rust_concurrency_streams_1797526677541.jpg';

export function PillarsSection() {
  const [memError, setMemError] = useState(false);
  const [concError, setConcError] = useState(false);

  return (
    <section id="fundamentos" className="border-b border-[#22252A]">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#EA580C]">
            01. Fundamentos del lenguaje
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Garantías de diseño sin sacrificio en ejecución
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#9CA3AF]">
            En lugar de delegar la limpieza de memoria a un recolector en segundo plano o confiar en
            disciplina manual propensa a errores, el compilador verifica cada acceso antes de ejecutar.
          </p>
        </div>

        {/* Asymmetric 12-column Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Card 1: Wide (7 cols) with 4:3 visual */}
          <article className="grid grid-cols-1 overflow-hidden rounded-lg border border-[#22252A] bg-[#131519] sm:grid-cols-12 lg:col-span-7">
            <div className="relative h-56 bg-[#181B20] sm:col-span-5 sm:h-auto">
              {!memError ? (
                <img
                  src={MEMORY_IMG}
                  alt="Bloques de grafito y cobre oxidado ensamblados sin holguras"
                  referrerPolicy="no-referrer"
                  onError={() => setMemError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#181B20]">
                  <ShieldCheck className="h-9 w-9 text-[#EA580C]" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-8">
              <div>
                <p className="text-xs font-medium text-[#9CA3AF]">
                  Modelo de memoria · Stack y Heap
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-white">
                  01. Propiedad única y liberación determinista
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                  Cada asignación en el Heap pertenece a una única variable. Cuando esa variable sale
                  de su bloque, Rust inserta automáticamente la llamada a <code className="text-[#E5E7EB]">drop</code>,
                  impidiendo fugas y accesos a memoria liberada sin pausas de recolección.
                </p>
              </div>
              <div className="mt-6 border-t border-[#22252A] pt-4 text-xs text-[#9CA3AF]">
                <span>Sin punteros colgantes</span>
                <span aria-hidden="true" className="mx-2 text-[#4B5563]">
                  ·
                </span>
                <span>Sin doble liberación</span>
              </div>
            </div>
          </article>

          {/* Card 2: Narrow (5 cols) typographic & code comparison */}
          <article className="flex flex-col justify-between rounded-lg border border-[#22252A] bg-[#131519] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#9CA3AF]">
                Compilación LLVM · Cero sobrecarga
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-white">
                02. Abstracciones de coste cero
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                Los iteradores, genéricos mediante monomorfización y closures se despliegan en tiempo
                de compilación al mismo código máquina que un bucle escrito a mano.
              </p>
            </div>
            <pre className="mt-6 overflow-x-auto rounded-md border border-[#22252A] bg-[#0B0C0E] p-4 text-xs leading-relaxed text-[#D1D5DB]">
              <code>
                <span className="text-[#9CA3AF]">// Se compila a instrucciones SIMD directas</span>
                {'\n'}
                <span className="text-[#EA580C]">let</span> suma: i64 = datos.iter(){'\n'}
                {'    '}.filter(|&amp;&amp;x| x &gt; 0){'\n'}
                {'    '}.map(|&amp;x| x * 2){'\n'}
                {'    '}.sum();
              </code>
            </pre>
          </article>

          {/* Card 3: Narrow (5 cols) Algebraic Types */}
          <article className="flex flex-col justify-between rounded-lg border border-[#22252A] bg-[#131519] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#9CA3AF]">
                Sistema de tipos · Exhaustividad
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-white">
                03. Tipos algebraicos sin valores null
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                No existe un valor nulo implícito. La ausencia se expresa con{' '}
                <code className="text-[#E5E7EB]">Option&lt;T&gt;</code> y los fallos con{' '}
                <code className="text-[#E5E7EB]">Result&lt;T, E&gt;</code>, obligando a manejar cada
                rama antes de compilar.
              </p>
            </div>
            <pre className="mt-6 overflow-x-auto rounded-md border border-[#22252A] bg-[#0B0C0E] p-4 text-xs leading-relaxed text-[#D1D5DB]">
              <code>
                <span className="text-[#EA580C]">enum</span>{' '}
                <span className="text-white">EstadoSocket</span> &#123;{'\n'}
                {'    '}Conectado &#123; puerto: u16 &#125;,{'\n'}
                {'    '}Reconectando(u32),{'\n'}
                {'    '}Cerrado,{'\n'}
                &#125;
              </code>
            </pre>
          </article>

          {/* Card 4: Wide (7 cols) with 4:3 visual */}
          <article className="grid grid-cols-1 overflow-hidden rounded-lg border border-[#22252A] bg-[#131519] sm:grid-cols-12 lg:col-span-7">
            <div className="relative h-56 bg-[#181B20] sm:col-span-5 sm:h-auto">
              {!concError ? (
                <img
                  src={CONCURRENCY_IMG}
                  alt="Canales ópticos paralelos de cobre y acero sin interferencias"
                  referrerPolicy="no-referrer"
                  onError={() => setConcError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#181B20]">
                  <Layers className="h-9 w-9 text-[#EA580C]" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-8">
              <div>
                <p className="text-xs font-medium text-[#9CA3AF]">
                  Traits Send y Sync · Paralelismo seguro
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-white">
                  04. Concurrencia sin miedo a data races
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF]">
                  Las mismas reglas de propiedad que protegen la memoria evitan que dos hilos muten el
                  mismo dato sin sincronización. Si un tipo no es seguro entre hilos, el compilador
                  impide enviarlo con <code className="text-[#E5E7EB]">thread::spawn</code>.
                </p>
              </div>
              <div className="mt-6 border-t border-[#22252A] pt-4 text-xs text-[#9CA3AF]">
                <span>Hilos OS nativos</span>
                <span aria-hidden="true" className="mx-2 text-[#4B5563]">
                  ·
                </span>
                <span>Async/Await sin asignación oculta</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
