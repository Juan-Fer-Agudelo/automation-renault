import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#fundamentos', label: 'Fundamentos' },
    { href: '#laboratorio', label: 'Laboratorio' },
    { href: '#ecosistema', label: 'Ecosistema' },
    { href: '#rendimiento', label: 'Rendimiento' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#22252A] bg-[#0B0C0E]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4 lg:px-10">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#"
          className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
        >
          Rust
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9CA3AF]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#instalacion"
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#EA580C] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#DC4C07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
          >
            Instalar Rust
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#22252A] text-[#D1D5DB] md:hidden hover:border-[#374151] hover:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#22252A] bg-[#0B0C0E] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium text-[#D1D5DB]">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#instalacion"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center rounded-md bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Instalar Rust
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
