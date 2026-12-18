import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111827] text-white">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              </div>
              <span className="text-sm font-semibold text-[#111827]">TokenWise</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-500">
              LLM cost intelligence for engineering and finance teams. Right-size models,
              unlock prompt caching, and route workloads with confidence.
            </p>
            <p className="mt-4 text-xs text-gray-400">
              Frontend Preview — All pricing and savings figures shown are illustrative mock data.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-900">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-gray-600">
              <li>
                <Link to="/analyze" className="hover:text-[#111827]">
                  Workload Analyzer
                </Link>
              </li>
              <li>
                <Link to="/results" className="hover:text-[#111827]">
                  Sample Results
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-[#111827]">
                  How it works
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-[#111827]">
                  Optimization levers
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-900">
              Resources
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-gray-600">
              <li>
                <a href="/#faq" className="hover:text-[#111827]">
                  Documentation & FAQ
                </a>
              </li>
              <li>
                <Link to="/report/demo-report" className="hover:text-[#111827]">
                  Public Report Example
                </Link>
              </li>
              <li>
                <a href="mailto:hello@tokenwise.example" className="hover:text-[#111827]">
                  Contact
                </a>
              </li>
              <li>
                <a href="/#faq" className="hover:text-[#111827]">
                  Privacy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-400">
            © 2026 TokenWise. Built for modern AI infrastructure teams.
          </p>
          <p className="text-xs text-gray-400">
            Illustrative UI prototype · No live API calls
          </p>
        </div>
      </div>
    </footer>
  );
}
