import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Sparkles, ArrowRight } from 'lucide-react';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const navLinks = [
    { label: 'Product', href: isLanding ? '#features' : '/#features' },
    { label: 'How it works', href: isLanding ? '#how-it-works' : '/#how-it-works' },
    { label: 'Model pricing', href: isLanding ? '#example-savings' : '/#example-savings' },
    { label: 'FAQ', href: isLanding ? '#faq' : '/#faq' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-[#FAFAFA]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111827] text-white shadow-xs transition-transform group-hover:scale-[1.03]">
            <Sparkles className="h-4 w-4 text-emerald-400" />
          </div>
          <span className="text-base font-semibold tracking-tight text-[#111827]">
            TokenWise
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {navLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-gray-600 transition-colors hover:text-[#111827]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/analyze"
            className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#111827] px-4 py-2 text-sm font-medium text-white shadow-xs transition-all hover:bg-gray-800"
          >
            Analyze my LLM costs
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-gray-600 hover:bg-gray-100 hover:text-[#111827] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-3">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/analyze"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#111827] px-4 py-2.5 text-sm font-medium text-white"
            >
              Analyze my LLM costs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
