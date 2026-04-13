import React, { useState } from 'react';
import { examples } from '../data/examples';

export default function ExampleLoader({ onLoad }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (example) => {
    onLoad(example.nfa);
    setIsOpen(false);
  };

  const difficultyColors = {
    Beginner: 'text-accent-green',
    Intermediate: 'text-accent-gold',
    Advanced: 'text-accent-red',
  };

  const difficultyBg = {
    Beginner: 'bg-accent-green/10 border-accent-green/20',
    Intermediate: 'bg-accent-gold/10 border-accent-gold/20',
    Advanced: 'bg-accent-red/10 border-accent-red/20',
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn-secondary flex items-center gap-2"
        id="example-loader-btn"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        Load Example
        <svg className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 z-50 glass-card p-2 animate-scale-in">
            <p className="text-xs text-gray-500 px-3 py-2 font-semibold uppercase tracking-wider">
              Preloaded NFAs
            </p>
            {examples.map((example, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(example)}
                className="w-full text-left px-3 py-3 rounded-xl hover:bg-white/5 transition-colors group"
                id={`example-${idx}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors">
                    {example.name}
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${difficultyBg[example.difficulty]} ${difficultyColors[example.difficulty]}`}>
                    {example.difficulty}
                  </span>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {example.description}
                </p>
                <div className="flex gap-2 mt-2">
                  <span className="state-badge-nfa text-[10px]">{example.nfa.states.length} states</span>
                  <span className="state-badge-nfa text-[10px]">{example.nfa.alphabet.length} symbols</span>
                  {Object.values(example.nfa.transitions).some(t => (t['ε'] || []).length > 0) && (
                    <span className="state-badge-active text-[10px]">ε-moves</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
