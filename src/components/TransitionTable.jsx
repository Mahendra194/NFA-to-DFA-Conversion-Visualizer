import React, { useMemo } from 'react';
import { useAutomata } from '../context/AutomataContext';

export default function TransitionTable() {
  const { nfa, dfa, currentStep, steps } = useAutomata();

  const step = steps[currentStep];

  // Get visible DFA data up to current step
  const visibleData = useMemo(() => {
    if (!step) return { states: [], transitions: {} };

    const states = step.dfaStatesSnapshot || [];
    const transitions = step.dfaTransitionsSnapshot || {};

    return { states, transitions };
  }, [step]);

  if (!nfa || !dfa) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-slide-up">
      {/* NFA Transition Table */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-3 h-3 rounded-full bg-nfa-500" />
          <h3 className="text-sm font-bold gradient-text-nfa">NFA Transition Table</h3>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/5">
          <table className="w-full" id="nfa-table">
            <thead>
              <tr>
                <th className="table-header text-left">δ_NFA</th>
                {nfa.alphabet.map(sym => (
                  <th key={sym} className="table-header text-center font-mono">{sym}</th>
                ))}
                {Object.values(nfa.transitions).some(t => (t['ε'] || []).length > 0) && (
                  <th className="table-header text-center font-mono text-accent-gold">ε</th>
                )}
              </tr>
            </thead>
            <tbody>
              {nfa.states.map(state => {
                // Highlight states that are in the current DFA state being processed
                const currentSubset = step?.inputStates || [];
                const isHighlight = currentSubset.includes(state);

                return (
                  <tr key={state} className={isHighlight ? 'table-row-active' : 'hover:bg-white/[0.02]'}>
                    <td className="table-cell">
                      <div className="flex items-center gap-1.5">
                        {state === nfa.startState && <span className="text-accent-green text-xs">→</span>}
                        <span className="state-badge-nfa">
                          {state}
                          {nfa.finalStates.includes(state) && <span className="ml-1 text-accent-gold">★</span>}
                        </span>
                      </div>
                    </td>
                    {nfa.alphabet.map(sym => (
                      <td key={sym} className="table-cell text-center">
                        <span className="font-mono text-xs">
                          {(nfa.transitions[state]?.[sym] || []).length > 0
                            ? `{${nfa.transitions[state][sym].join(', ')}}`
                            : <span className="text-gray-600">∅</span>
                          }
                        </span>
                      </td>
                    ))}
                    {Object.values(nfa.transitions).some(t => (t['ε'] || []).length > 0) && (
                      <td className="table-cell text-center">
                        <span className="font-mono text-xs text-accent-gold/70">
                          {(nfa.transitions[state]?.['ε'] || []).length > 0
                            ? `{${nfa.transitions[state]['ε'].join(', ')}}`
                            : <span className="text-gray-600">∅</span>
                          }
                        </span>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* DFA Transition Table */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-3 h-3 rounded-full bg-dfa-500" />
          <h3 className="text-sm font-bold gradient-text-dfa">DFA Transition Table</h3>
          <span className="text-[10px] text-gray-600 ml-auto">
            {visibleData.states.filter(s => s !== '∅').length} states
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/5">
          <table className="w-full" id="dfa-table">
            <thead>
              <tr>
                <th className="table-header text-left">δ_DFA</th>
                {dfa.alphabet.map(sym => (
                  <th key={sym} className="table-header text-center font-mono">{sym}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleData.states.filter(s => s !== '∅').map((state, idx) => {
                const isProcessing = step?.currentDFAState === state && step?.type !== 'identify_finals';
                const isNewlyAdded = step?.isNewState && step?.resultLabel === state;
                const isFinal = dfa.finalStates.includes(state);

                let rowClass = 'hover:bg-white/[0.02] transition-colors';
                if (isProcessing) rowClass = 'table-row-active';
                else if (isNewlyAdded) rowClass = 'bg-accent-green/5 border-l-2 border-accent-green';

                return (
                  <tr key={state} className={rowClass} style={idx === visibleData.states.filter(s => s !== '∅').length - 1 ? {} : {}}>
                    <td className="table-cell">
                      <div className="flex items-center gap-1.5">
                        {state === dfa.startState && <span className="text-accent-green text-xs">→</span>}
                        <span className={isProcessing ? 'state-badge-active' : 'state-badge-dfa'}>
                          {state}
                          {isFinal && <span className="ml-1 text-accent-gold">★</span>}
                        </span>
                      </div>
                    </td>
                    {dfa.alphabet.map(sym => {
                      const target = visibleData.transitions[state]?.[sym];
                      const isActiveTransition = step?.type === 'compute_transition' &&
                        step?.currentDFAState === state &&
                        step?.symbol === sym;

                      return (
                        <td key={sym} className={`table-cell text-center ${isActiveTransition ? 'bg-accent-gold/5' : ''}`}>
                          {target ? (
                            <span className={`font-mono text-xs ${isActiveTransition ? 'text-accent-gold font-bold' : ''}`}>
                              {target}
                            </span>
                          ) : (
                            <span className="text-gray-700 text-xs">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {visibleData.states.filter(s => s !== '∅').length === 0 && (
                <tr>
                  <td colSpan={dfa.alphabet.length + 1} className="table-cell text-center text-gray-600 italic py-8">
                    DFA states will appear as you step through the algorithm
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Final states summary (at last step) */}
        {step?.type === 'identify_finals' && dfa.finalStates.length > 0 && (
          <div className="mt-3 p-3 rounded-xl bg-accent-green/5 border border-accent-green/10">
            <p className="text-[10px] font-bold uppercase tracking-wider text-accent-green mb-2">
              ★ Accept States
            </p>
            <div className="flex flex-wrap gap-1.5">
              {dfa.finalStates.map((s, i) => (
                <span key={i} className="state-badge-active text-[11px]">{s}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
