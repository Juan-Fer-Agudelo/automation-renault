export interface MemoryBinding {
  name: string;
  region: 'Stack' | 'Heap';
  typeLabel: string;
  valuePreview: string;
  ownershipState: 'Propietario activo' | 'Movido (inválido)' | 'Prestado (&T)' | 'Prestado mutable (&mut T)' | 'Liberado (Drop)';
  stateTone: 'nominal' | 'warning' | 'error' | 'muted';
}

export interface LabStep {
  line: number;
  explanation: string;
  bindings: MemoryBinding[];
}

export interface LabVariant {
  compiles: boolean;
  diagnosticCode: string;
  diagnosticTitle: string;
  diagnosticDetail: string;
  code: string[];
  steps: LabStep[];
}

export interface LabScenario {
  id: string;
  shortLabel: string;
  title: string;
  summary: string;
  safe: LabVariant;
  error: LabVariant;
}

export const LAB_SCENARIOS: LabScenario[] = [
  {
    id: 'ownership',
    shortLabel: '01. Propiedad',
    title: 'Propiedad única y transferencia (Move)',
    summary:
      'Cada valor en el Heap tiene un único propietario. Al transferirse a otra variable o función, el propietario anterior queda invalidado en compilación, eliminando dobles liberaciones.',
    safe: {
      compiles: true,
      diagnosticCode: 'rustc --edition 2024',
      diagnosticTitle: 'Compila sin errores',
      diagnosticDetail:
        'La referencia inmutable (&String) permite leer el búfer sin transferir la propiedad. Al finalizar main, solo s1 ejecuta drop().',
      code: [
        'fn main() {',
        '    let s1 = String::from("núcleo");',
        '    let longitud = medir(&s1);',
        '    println!("{s1} tiene {longitud} bytes");',
        '}',
        '',
        'fn medir(texto: &String) -> usize {',
        '    texto.len()',
        '}',
      ],
      steps: [
        {
          line: 2,
          explanation: 's1 reserva 7 bytes en el Heap y guarda su puntero, longitud y capacidad en el Stack.',
          bindings: [
            {
              name: 's1',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: 'ptr -> heap[0x7f1a] (len: 7)',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
            {
              name: 'heap[0x7f1a]',
              region: 'Heap',
              typeLabel: '[u8; 7]',
              valuePreview: '"núcleo"',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
        {
          line: 3,
          explanation: 'Se crea un préstamo inmutable (&s1) hacia medir(). s1 conserva la propiedad y sigue siendo válido.',
          bindings: [
            {
              name: 's1',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: 'ptr -> heap[0x7f1a]',
              ownershipState: 'Prestado (&T)',
              stateTone: 'warning',
            },
            {
              name: 'texto',
              region: 'Stack',
              typeLabel: '&String',
              valuePreview: 'ref -> s1',
              ownershipState: 'Prestado (&T)',
              stateTone: 'warning',
            },
            {
              name: 'longitud',
              region: 'Stack',
              typeLabel: 'usize',
              valuePreview: '7',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
        {
          line: 4,
          explanation: 'El préstamo termina al volver de medir(). s1 vuelve a ser accesible y se imprime de forma segura.',
          bindings: [
            {
              name: 's1',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: '"núcleo"',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
            {
              name: 'longitud',
              region: 'Stack',
              typeLabel: 'usize',
              valuePreview: '7',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
        {
          line: 5,
          explanation: 'Al salir del ámbito de main(), Rust invoca drop(s1) determinísticamente y libera la memoria del Heap.',
          bindings: [
            {
              name: 'heap[0x7f1a]',
              region: 'Heap',
              typeLabel: 'Liberado',
              valuePreview: 'drop() ejecutado',
              ownershipState: 'Liberado (Drop)',
              stateTone: 'muted',
            },
          ],
        },
      ],
    },
    error: {
      compiles: false,
      diagnosticCode: 'error[E0382]',
      diagnosticTitle: 'Uso de valor movido: `s1`',
      diagnosticDetail:
        'error[E0382]: borrow of moved value: `s1` — El valor se movió a `s2` en la línea 3. Usar `s1` en la línea 4 provocaría un error de doble liberación.',
      code: [
        'fn main() {',
        '    let s1 = String::from("núcleo");',
        '    let s2 = s1;',
        '    println!("Acceso inválido: {s1}");',
        '}',
      ],
      steps: [
        {
          line: 2,
          explanation: 's1 es creado como único propietario del búfer asignado en el Heap.',
          bindings: [
            {
              name: 's1',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: 'ptr -> heap[0x7f1a]',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
        {
          line: 3,
          explanation: 'La asignación `let s2 = s1` mueve el puntero a s2 sin copiar el Heap. s1 queda invalidado.',
          bindings: [
            {
              name: 's1',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: 'mem::uninitialized',
              ownershipState: 'Movido (inválido)',
              stateTone: 'error',
            },
            {
              name: 's2',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: 'ptr -> heap[0x7f1a]',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
        {
          line: 4,
          explanation: 'El compilador detiene la compilación: leer s1 tras el movimiento violaría la seguridad de memoria.',
          bindings: [
            {
              name: 's1',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: 'Bloqueado por E0382',
              ownershipState: 'Movido (inválido)',
              stateTone: 'error',
            },
            {
              name: 's2',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: 'ptr -> heap[0x7f1a]',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'borrowing',
    shortLabel: '02. Préstamos',
    title: 'Alias compartidos vs. mutabilidad exclusiva',
    summary:
      'Puedes tener múltiples referencias inmutables (&T) o una única referencia mutable (&mut T), pero nunca ambas al mismo tiempo. Así se evitan punteros colgantes.',
    safe: {
      compiles: true,
      diagnosticCode: 'rustc --edition 2024',
      diagnosticTitle: 'Compila sin errores',
      diagnosticDetail:
        'Gracias a Non-Lexical Lifetimes (NLL), los préstamos de lectura r1 y r2 finalizan tras su último uso en la línea 4, habilitando `&mut buffer`.',
      code: [
        'fn main() {',
        '    let mut buffer = String::from("v1");',
        '    let r1 = &buffer;',
        '    let r2 = &buffer;',
        '    println!("Lectura: {r1}, {r2}");',
        '    let w1 = &mut buffer;',
        '    w1.push_str("-estable");',
        '}',
      ],
      steps: [
        {
          line: 2,
          explanation: 'buffer se declara mutable en el Stack con capacidad extensible en el Heap.',
          bindings: [
            {
              name: 'buffer',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: '"v1"',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
        {
          line: 4,
          explanation: 'r1 y r2 leen simultáneamente el mismo dato. Múltiples lectores compartidos son completamente seguros.',
          bindings: [
            {
              name: 'r1',
              region: 'Stack',
              typeLabel: '&String',
              valuePreview: 'lectura compartida',
              ownershipState: 'Prestado (&T)',
              stateTone: 'warning',
            },
            {
              name: 'r2',
              region: 'Stack',
              typeLabel: '&String',
              valuePreview: 'lectura compartida',
              ownershipState: 'Prestado (&T)',
              stateTone: 'warning',
            },
          ],
        },
        {
          line: 6,
          explanation: 'r1 y r2 ya no se usan después de println!. El compilador libera sus préstamos y concede acceso exclusivo a w1.',
          bindings: [
            {
              name: 'w1',
              region: 'Stack',
              typeLabel: '&mut String',
              valuePreview: 'acceso exclusivo',
              ownershipState: 'Prestado mutable (&mut T)',
              stateTone: 'nominal',
            },
          ],
        },
        {
          line: 7,
          explanation: 'w1 modifica el búfer con seguridad garantizada: ningún lector observa memoria parcialmente reasignada.',
          bindings: [
            {
              name: 'buffer',
              region: 'Heap',
              typeLabel: 'String',
              valuePreview: '"v1-estable"',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
      ],
    },
    error: {
      compiles: false,
      diagnosticCode: 'error[E0502]',
      diagnosticTitle: 'Conflicto de préstamo mutable e inmutable',
      diagnosticDetail:
        'error[E0502]: cannot borrow `buffer` as mutable because it is also borrowed as immutable — `r1` sigue vivo hasta la línea 5.',
      code: [
        'fn main() {',
        '    let mut buffer = String::from("v1");',
        '    let r1 = &buffer;',
        '    let w1 = &mut buffer;',
        '    println!("{r1} / {w1}");',
        '}',
      ],
      steps: [
        {
          line: 3,
          explanation: 'r1 toma un préstamo de lectura inmutable sobre buffer.',
          bindings: [
            {
              name: 'r1',
              region: 'Stack',
              typeLabel: '&String',
              valuePreview: 'lectura activa',
              ownershipState: 'Prestado (&T)',
              stateTone: 'warning',
            },
          ],
        },
        {
          line: 4,
          explanation: 'Se intenta abrir un préstamo mutable w1 mientras r1 aún necesita ser leído en la línea 5.',
          bindings: [
            {
              name: 'r1',
              region: 'Stack',
              typeLabel: '&String',
              valuePreview: 'lectura activa',
              ownershipState: 'Prestado (&T)',
              stateTone: 'warning',
            },
            {
              name: 'w1',
              region: 'Stack',
              typeLabel: '&mut String',
              valuePreview: 'Conflicto E0502',
              ownershipState: 'Movido (inválido)',
              stateTone: 'error',
            },
          ],
        },
        {
          line: 5,
          explanation: 'Si w1 reasignara memoria del Heap, r1 apuntaría a memoria liberada. Rust rechaza el programa.',
          bindings: [
            {
              name: 'buffer',
              region: 'Stack',
              typeLabel: 'String',
              valuePreview: 'Compilación abortada',
              ownershipState: 'Movido (inválido)',
              stateTone: 'error',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'concurrency',
    shortLabel: '03. Concurrencia',
    title: 'Concurrencia segura entre hilos',
    summary:
      'Los traits Send y Sync impiden compartir estado mutable sin sincronización entre hilos. Las condiciones de carrera de datos se vuelven imposibles.',
    safe: {
      compiles: true,
      diagnosticCode: 'rustc --edition 2024',
      diagnosticTitle: 'Compila sin errores',
      diagnosticDetail:
        'Arc<Mutex<u32>> implementa Send + Sync: cada hilo clona el contador atómico de referencias y bloquea el recurso antes de mutar.',
      code: [
        'use std::sync::{Arc, Mutex};',
        'use std::thread;',
        '',
        'fn main() {',
        '    let total = Arc::new(Mutex::new(0_u32));',
        '    let clon = Arc::clone(&total);',
        '    let hilo = thread::spawn(move || {',
        '        let mut guardia = clon.lock().unwrap();',
        '        *guardia += 1;',
        '    });',
        '    hilo.join().unwrap();',
        '}',
      ],
      steps: [
        {
          line: 5,
          explanation: 'Arc asigna un contador atómico en el Heap envolviendo un Mutex que protege al entero u32.',
          bindings: [
            {
              name: 'total',
              region: 'Stack',
              typeLabel: 'Arc<Mutex<u32>>',
              valuePreview: 'strong_count = 1',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
        {
          line: 6,
          explanation: 'Arc::clone incrementa el contador atómico sin copiar datos y crea un puntero seguro para mover al hilo.',
          bindings: [
            {
              name: 'total',
              region: 'Stack',
              typeLabel: 'Arc<Mutex<u32>>',
              valuePreview: 'strong_count = 2',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
            {
              name: 'clon',
              region: 'Stack',
              typeLabel: 'Arc<Mutex<u32>>',
              valuePreview: 'movido a thread::spawn',
              ownershipState: 'Prestado (&T)',
              stateTone: 'warning',
            },
          ],
        },
        {
          line: 8,
          explanation: 'lock() adquiere exclusión mutua en tiempo de ejecución. Al salir guardia de ámbito, el Mutex se desbloquea solo.',
          bindings: [
            {
              name: 'guardia',
              region: 'Stack',
              typeLabel: 'MutexGuard<u32>',
              valuePreview: '*guardia = 1 (bloqueo activo)',
              ownershipState: 'Prestado mutable (&mut T)',
              stateTone: 'nominal',
            },
          ],
        },
      ],
    },
    error: {
      compiles: false,
      diagnosticCode: 'error[E0277]',
      diagnosticTitle: '`Rc<u32>` no puede enviarse entre hilos',
      diagnosticDetail:
        'error[E0277]: `Rc<u32>` cannot be sent between threads safely — `Rc` usa conteo no atómico; el trait `Send` no está implementado.',
      code: [
        'use std::rc::Rc;',
        'use std::thread;',
        '',
        'fn main() {',
        '    let contador = Rc::new(0_u32);',
        '    thread::spawn(move || {',
        '        println!("{contador}");',
        '    });',
        '}',
      ],
      steps: [
        {
          line: 5,
          explanation: 'Rc::new usa un contador de referencias rápido pero no atómico, pensado solo para un hilo.',
          bindings: [
            {
              name: 'contador',
              region: 'Stack',
              typeLabel: 'Rc<u32>',
              valuePreview: '!Send + !Sync',
              ownershipState: 'Propietario activo',
              stateTone: 'warning',
            },
          ],
        },
        {
          line: 6,
          explanation: 'thread::spawn exige que el cierre capture únicamente tipos que implementen `Send`. Rc falla esta comprobación.',
          bindings: [
            {
              name: 'contador',
              region: 'Stack',
              typeLabel: 'Rc<u32>',
              valuePreview: 'Rechazado por trait Send',
              ownershipState: 'Movido (inválido)',
              stateTone: 'error',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'errors',
    shortLabel: '04. Result<T, E>',
    title: 'Manejo explícito sin excepciones ni null',
    summary:
      'Rust modela la ausencia y el fallo en el sistema de tipos mediante Option<T> y Result<T, E>. El compilador exige tratar cada caso posible.',
    safe: {
      compiles: true,
      diagnosticCode: 'rustc --edition 2024',
      diagnosticTitle: 'Compila sin errores',
      diagnosticDetail:
        'El operador `?` propaga el error tipado de forma limpia y `match` verifica exhaustivamente todas las variantes posibles.',
      code: [
        'fn parsear_puerto(raw: &str) -> Result<u16, std::num::ParseIntError> {',
        '    let puerto = raw.trim().parse::<u16>()?;',
        '    Ok(puerto)',
        '}',
        '',
        'fn main() {',
        '    match parsear_puerto("8080") {',
        '        Ok(p) => println!("Escuchando en :{p}"),',
        '        Err(e) => eprintln!("Puerto inválido: {e}"),',
        '    }',
        '}',
      ],
      steps: [
        {
          line: 2,
          explanation: 'parse::<u16>() retorna Result<u16, ParseIntError>. Si falla, `?` retorna Err al instante.',
          bindings: [
            {
              name: 'puerto',
              region: 'Stack',
              typeLabel: 'u16',
              valuePreview: '8080',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
        {
          line: 7,
          explanation: 'match obliga a cubrir tanto Ok(p) como Err(e); es imposible ignorar accidentalmente un fallo.',
          bindings: [
            {
              name: 'p',
              region: 'Stack',
              typeLabel: 'u16',
              valuePreview: '8080 (exhaustivo)',
              ownershipState: 'Propietario activo',
              stateTone: 'nominal',
            },
          ],
        },
      ],
    },
    error: {
      compiles: false,
      diagnosticCode: 'error[E0004]',
      diagnosticTitle: 'Patrones no cubiertos en `match`: falta `Err(_)`',
      diagnosticDetail:
        'error[E0004]: non-exhaustive patterns: `Err(_)` not covered — El compilador garantiza que ningún fallo quede sin gestionar.',
      code: [
        'fn main() {',
        '    let resultado = "8080".parse::<u16>();',
        '    match resultado {',
        '        Ok(p) => println!("Puerto: {p}"),',
        '    }',
        '}',
      ],
      steps: [
        {
          line: 2,
          explanation: 'parse::<u16>() produce un tipo suma Result con dos variantes: Ok(u16) y Err(ParseIntError).',
          bindings: [
            {
              name: 'resultado',
              region: 'Stack',
              typeLabel: 'Result<u16, ParseIntError>',
              valuePreview: 'Ok(u16) | Err(ParseIntError)',
              ownershipState: 'Propietario activo',
              stateTone: 'warning',
            },
          ],
        },
        {
          line: 3,
          explanation: 'El bloque match omite Err(_). Rust impide compilar código que pueda fallar silenciosamente.',
          bindings: [
            {
              name: 'Err(_)',
              region: 'Stack',
              typeLabel: 'Rama faltante',
              valuePreview: 'Error E0004',
              ownershipState: 'Movido (inválido)',
              stateTone: 'error',
            },
          ],
        },
      ],
    },
  },
];

export interface CrateEntry {
  id: string;
  name: string;
  category: 'Web y Async' | 'Datos y CLI' | 'Motores y UI';
  version: string;
  license: string;
  downloads: string;
  tagline: string;
  description: string;
  cargoToml: string;
  exampleCode: string;
}

export const ECOSYSTEM_CRATES: CrateEntry[] = [
  {
    id: 'tokio',
    name: 'tokio',
    category: 'Web y Async',
    version: '1.43.0',
    license: 'MIT',
    downloads: '390M+',
    tagline: 'Motor de ejecución asíncrona orientado a redes de alto rendimiento.',
    description:
      'Planificador multi-hilo con robo de trabajo (work-stealing), E/S no bloqueante sobre epoll/kqueue/IOCP y temporizadores de alta precisión para servicios en producción.',
    cargoToml: 'tokio = { version = "1.43", features = ["full"] }',
    exampleCode: `use tokio::net::TcpListener;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:8080").await?;
    loop {
        let (socket, _) = listener.accept().await?;
        tokio::spawn(async move {
            let _ = socket.writable().await;
        });
    }
}`,
  },
  {
    id: 'axum',
    name: 'axum',
    category: 'Web y Async',
    version: '0.8.1',
    license: 'MIT',
    downloads: '115M+',
    tagline: 'Framework web ergonómico y modular construido sobre Tower e Hyper.',
    description:
      'Enrutamiento sin macros mágicas, extractores tipados que validan cabeceras, parámetros y JSON en tiempo de compilación y compatibilidad directa con middlewares Tower.',
    cargoToml: 'axum = "0.8"',
    exampleCode: `use axum::{routing::get, Json, Router};
use serde::Serialize;

#[derive(Serialize)]
struct Estado { servicio: &'static str, latencia_us: u32 }

async fn salud() -> Json<Estado> {
    Json(Estado { servicio: "api-rust", latencia_us: 42 })
}

pub fn router() -> Router {
    Router::new().route("/salud", get(salud))
}`,
  },
  {
    id: 'serde',
    name: 'serde',
    category: 'Datos y CLI',
    version: '1.0.217',
    license: 'MIT / Apache-2.0',
    downloads: '520M+',
    tagline: 'Serialización y deserialización genérica sin reflexión en tiempo de ejecución.',
    description:
      'Genera código especializado en compilación mediante macros derivadas para JSON, TOML, MessagePack, YAML o formatos binarios con cero asignaciones innecesarias.',
    cargoToml: 'serde = { version = "1.0", features = ["derive"] }',
    exampleCode: `use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
struct Telemetria {
    nodo: String,
    muestras: Vec<f64>,
}

fn procesar(raw: &str) -> Result<Telemetria, serde_json::Error> {
    serde_json::from_str(raw)
}`,
  },
  {
    id: 'polars',
    name: 'polars',
    category: 'Datos y CLI',
    version: '0.46.0',
    license: 'MIT',
    downloads: '18M+',
    tagline: 'Motor de DataFrames columnar paralelizado con Apache Arrow.',
    description:
      'Ejecución diferida (lazy evaluation), optimización automática de consultas, SIMD nativo y procesamiento fuera de memoria para conjuntos de datos masivos.',
    cargoToml: 'polars = { version = "0.46", features = ["lazy"] }',
    exampleCode: `use polars::prelude::*;

fn resumen_ventas() -> PolarsResult<DataFrame> {
    LazyFrame::scan_parquet("ventas.parquet", Default::default())?
        .filter(col("importe").gt(lit(100.0)))
        .group_by([col("region")])
        .agg([col("importe").sum().alias("total")])
        .collect()
}`,
  },
  {
    id: 'tauri',
    name: 'tauri',
    category: 'Motores y UI',
    version: '2.2.0',
    license: 'MIT / Apache-2.0',
    downloads: '12M+',
    tagline: 'Aplicaciones de escritorio y móviles ligeras con núcleo en Rust.',
    description:
      'Aprovecha el WebView nativo del sistema operativo evitando empaquetar Chromium completo, logrando binarios de pocos megabytes y acceso seguro al sistema.',
    cargoToml: 'tauri = "2.2"',
    exampleCode: `#[tauri::command]
fn calcular_hash(entrada: String) -> String {
    format!("{:x}", md5_simulacion(&entrada))
}

pub fn iniciar() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![calcular_hash])
        .run(tauri::generate_context!())
        .expect("error al iniciar ventana");
}`,
  },
  {
    id: 'bevy',
    name: 'bevy',
    category: 'Motores y UI',
    version: '0.15.1',
    license: 'MIT / Apache-2.0',
    downloads: '8M+',
    tagline: 'Motor de videojuegos 2D/3D basado en arquitectura ECS orientada a datos.',
    description:
      'Planificación automática de sistemas en paralelo, renderizador moderno sobre wgpu (Vulkan, Metal, DX12, WebGPU) y recarga rápida de recursos.',
    cargoToml: 'bevy = "0.15"',
    exampleCode: `use bevy::prelude::*;

#[derive(Component)]
struct Velocidad(Vec2);

fn mover_entidades(tiempo: Res<Time>, mut q: Query<(&mut Transform, &Velocidad)>) {
    for (mut pos, vel) in &mut q {
        pos.translation += vel.0.extend(0.0) * tiempo.delta_secs();
    }
}`,
  },
];

export interface BenchmarkMetric {
  language: string;
  latencyP99Ms: number;
  memoryMb: number;
  throughputLabel: string;
  throughputPct: number;
  highlight?: boolean;
}

export interface BenchmarkWorkload {
  id: string;
  label: string;
  context: string;
  throughputUnit: string;
  rows: BenchmarkMetric[];
}

export const BENCHMARK_WORKLOADS: BenchmarkWorkload[] = [
  {
    id: 'http',
    label: 'Microservicio HTTP JSON',
    context: '10 000 conexiones concurrentes · Payload JSON 2 KB · Linux x86_64 8 vCPU',
    throughputUnit: 'req/s',
    rows: [
      { language: 'Rust (Axum + Tokio)', latencyP99Ms: 1.4, memoryMb: 18, throughputLabel: '184 200', throughputPct: 100, highlight: true },
      { language: 'Go (net/http)', latencyP99Ms: 4.8, memoryMb: 64, throughputLabel: '112 500', throughputPct: 61 },
      { language: 'Node.js (Fastify)', latencyP99Ms: 14.2, memoryMb: 210, throughputLabel: '46 800', throughputPct: 25 },
      { language: 'Python (FastAPI)', latencyP99Ms: 38.6, memoryMb: 340, throughputLabel: '12 400', throughputPct: 7 },
    ],
  },
  {
    id: 'csv',
    label: 'Agregación CSV (1.2 GB)',
    context: 'Lectura y agrupación de 18 millones de filas · NVMe Gen4 · Promedio de 5 ejecuciones',
    throughputUnit: 'MB/s',
    rows: [
      { language: 'Rust (Polars SIMD)', latencyP99Ms: 410, memoryMb: 195, throughputLabel: '2 920', throughputPct: 100, highlight: true },
      { language: 'Go (encoding/csv)', latencyP99Ms: 1890, memoryMb: 680, throughputLabel: '635', throughputPct: 22 },
      { language: 'Node.js (Streams)', latencyP99Ms: 3420, memoryMb: 920, throughputLabel: '350', throughputPct: 12 },
      { language: 'Python (Pandas)', latencyP99Ms: 5180, memoryMb: 2450, throughputLabel: '231', throughputPct: 8 },
    ],
  },
  {
    id: 'wasm',
    label: 'Cómputo WebAssembly',
    context: 'Procesamiento de imagen RGBA 4K en navegador · Tamaño comprimido gzip',
    throughputUnit: 'MP/s',
    rows: [
      { language: 'Rust (wasm-bindgen)', latencyP99Ms: 6.2, memoryMb: 14, throughputLabel: '1 340', throughputPct: 100, highlight: true },
      { language: 'TypeScript (TypedArray)', latencyP99Ms: 19.5, memoryMb: 48, throughputLabel: '425', throughputPct: 32 },
      { language: 'Go (Wasm runtime)', latencyP99Ms: 28.4, memoryMb: 92, throughputLabel: '290', throughputPct: 22 },
      { language: 'Python (Pyodide)', latencyP99Ms: 142.0, memoryMb: 185, throughputLabel: '58', throughputPct: 4 },
    ],
  },
];

export const INSTALL_TABS = [
  {
    id: 'unix',
    label: 'macOS y Linux',
    note: 'Instala rustup, rustc y cargo en tu directorio personal sin permisos de superusuario.',
    command: "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh",
  },
  {
    id: 'windows',
    label: 'Windows (winget)',
    note: 'Requiere las herramientas de compilación de C++ o el instalador oficial rustup-init.exe.',
    command: 'winget install --id Rustlang.Rustup',
  },
  {
    id: 'cargo',
    label: 'Primer proyecto',
    note: 'Genera la estructura estándar, compila con optimizaciones LLVM y ejecuta el binario.',
    command: 'cargo new motor_rust && cd motor_rust && cargo run --release',
  },
];
