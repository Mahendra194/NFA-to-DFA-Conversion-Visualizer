import React from 'react';
import { useAutomata } from '../context/AutomataContext';

export default function Layout({ children }) {
  const { phase, reset } = useAutomata();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5" style={{ background: 'rgba(11, 17, 32, 0.85)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" 
                 style={{ background: 'linear-gradient(135deg, #8B5CF6, #06B6D4)' }}>
              ⚡
            </div>
            <div>
              <h1 className="text-lg font-bold gradient-text">NFA → DFA Visualizer</h1>
              <p className="text-xs text-gray-500">Subset Construction Algorithm</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {phase === 'visualizing' && (
              <button
                onClick={reset}
                className="btn-secondary flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Input
              </button>
            )}
            <a
              href="https://en.wikipedia.org/wiki/Powerset_construction"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-icon tooltip"
              data-tooltip="Learn More"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-4 text-center text-xs text-gray-600">
        <p>NFA to DFA Conversion Visualizer • Theory of Automata & Formal Languages</p>
      </footer>
    </div>
  );
}
