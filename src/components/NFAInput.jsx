import React, { useState, useEffect } from 'react';
import { useAutomata } from '../context/AutomataContext';
import ExampleLoader from './ExampleLoader';
import { parseCSV } from '../utils/validation';

export default function NFAInput() {
  const { computeDFA, errors } = useAutomata();

  const [statesStr, setStatesStr] = useState('');
  const [alphabetStr, setAlphabetStr] = useState('');
  const [startState, setStartState] = useState('');
  const [finalStatesStr, setFinalStatesStr] = useState('');
  const [transitions, setTransitions] = useState({});
  const [hasEpsilon, setHasEpsilon] = useState(false);

  const states = parseCSV(statesStr);
  const alphabet = parseCSV(alphabetStr);
  const finalStates = parseCSV(finalStatesStr);

  // All symbols including ε if enabled
  const allSymbols = hasEpsilon ? [...alphabet, 'ε'] : alphabet;

  // Initialize empty transitions when states or alphabet change
  useEffect(() => {
    const newTransitions = {};
    for (const state of states) {
      newTransitions[state] = {};
      for (const sym of allSymbols) {
        // Preserve existing values
        newTransitions[state][sym] = transitions[state]?.[sym] || '';
      }
    }
    setTransitions(newTransitions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statesStr, alphabetStr, hasEpsilon]);

  const handleTransitionChange = (state, symbol, value) => {
    setTransitions(prev => ({
      ...prev,
      [state]: {
        ...prev[state],
        [symbol]: value,
      },
    }));
  };

  const handleLoadExample = (nfa) => {
    setStatesStr(nfa.states.join(', '));
    setAlphabetStr(nfa.alphabet.join(', '));
    setStartState(nfa.startState);
    setFinalStatesStr(nfa.finalStates.join(', '));

    // Check for epsilon transitions
    const hasEps = Object.values(nfa.transitions).some(t => (t['ε'] || []).length > 0);
    setHasEpsilon(hasEps);

    // Build transition strings
    const transObj = {};
    for (const state of nfa.states) {
      transObj[state] = {};
      const symbols = hasEps ? [...nfa.alphabet, 'ε'] : nfa.alphabet;
      for (const sym of symbols) {
        const targets = nfa.transitions[state]?.[sym] || [];
        transObj[state][sym] = targets.join(', ');
      }
    }
    setTransitions(transObj);
  };

  const handleConvert = () => {
    // Build normalized NFA object
    const nfaTransitions = {};
    for (const state of states) {
      nfaTransitions[state] = {};
      for (const sym of allSymbols) {
        const val = transitions[state]?.[sym] || '';
        nfaTransitions[state][sym] = parseCSV(val);
      }
    }

    const nfa = {
      states,
      alphabet,
      transitions: nfaTransitions,
      startState,
      finalStates,
    };

    computeDFA(nfa);
  };

  return (
    <div className="glass-card p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold gradient-text-nfa">Define Your NFA</h2>
          <p className="text-sm text-gray-500 mt-1">Enter the NFA components below or load an example</p>
        </div>
        <ExampleLoader onLoad={handleLoadExample} />
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="mb-5 p-4 rounded-xl border border-accent-red/30 bg-accent-red/5 animate-slide-down">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-accent-red" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-semibold text-accent-red">Validation Errors</span>
          </div>
          <ul className="space-y-1">
            {errors.map((err, i) => (
              <li key={i} className="text-xs text-red-300 flex items-start gap-1.5">
                <span className="text-accent-red mt-1">•</span>
                {err}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Input Fields Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="section-label text-nfa-400 mb-2 block">
            States (Q)
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="q0, q1, q2, q3"
            value={statesStr}
            onChange={(e) => setStatesStr(e.target.value)}
            id="input-states"
          />
          <p className="text-[11px] text-gray-600 mt-1">Comma-separated state names</p>
        </div>

        <div>
          <label className="section-label text-nfa-400 mb-2 block">
            Alphabet (Σ)
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="a, b"
            value={alphabetStr}
            onChange={(e) => setAlphabetStr(e.target.value)}
            id="input-alphabet"
          />
          <p className="text-[11px] text-gray-600 mt-1">Comma-separated input symbols</p>
        </div>

        <div>
          <label className="section-label text-nfa-400 mb-2 block">
            Start State (q₀)
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="q0"
            value={startState}
            onChange={(e) => setStartState(e.target.value.trim())}
            id="input-start-state"
          />
        </div>

        <div>
          <label className="section-label text-nfa-400 mb-2 block">
            Final States (F)
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="q3"
            value={finalStatesStr}
            onChange={(e) => setFinalStatesStr(e.target.value)}
            id="input-final-states"
          />
          <p className="text-[11px] text-gray-600 mt-1">Comma-separated accept states</p>
        </div>
      </div>

      {/* Epsilon Toggle */}
      <div className="flex items-center gap-3 mb-5">
        <button
          onClick={() => setHasEpsilon(!hasEpsilon)}
          className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${
            hasEpsilon ? 'bg-nfa-600' : 'bg-gray-700'
          }`}
          id="toggle-epsilon"
        >
          <div
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ${
              hasEpsilon ? 'translate-x-5' : ''
            }`}
          />
        </button>
        <span className="text-sm text-gray-400">
          Include <span className="font-mono text-nfa-400">ε</span>-transitions
        </span>
      </div>

      {/* Transition Table Input */}
      {states.length > 0 && allSymbols.length > 0 && (
        <div className="mb-6">
          <label className="section-label text-nfa-400 mb-3 block">
            Transition Function (δ)
          </label>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header text-left rounded-tl-xl">State</th>
                  {allSymbols.map(sym => (
                    <th key={sym} className="table-header text-center">
                      <span className={sym === 'ε' ? 'text-accent-gold font-mono' : 'font-mono'}>
                        {sym}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {states.map((state, i) => (
                  <tr key={state} className="hover:bg-white/[0.02] transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        {state === startState && (
                          <span className="text-accent-green text-xs" title="Start state">→</span>
                        )}
                        <span className={`state-badge-nfa ${
                          finalStates.includes(state) ? 'ring-2 ring-nfa-500/30' : ''
                        }`}>
                          {state}
                          {finalStates.includes(state) && <span className="ml-1 text-accent-gold">★</span>}
                        </span>
                      </div>
                    </td>
                    {allSymbols.map(sym => (
                      <td key={sym} className="table-cell">
                        <input
                          type="text"
                          className="input-field text-center text-xs py-1.5"
                          placeholder="∅"
                          value={transitions[state]?.[sym] || ''}
                          onChange={(e) => handleTransitionChange(state, sym, e.target.value)}
                          id={`transition-${state}-${sym}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-gray-600 mt-2">
            Enter destination states separated by commas. Leave empty for no transition (∅).
          </p>
        </div>
      )}

      {/* Convert Button */}
      <div className="flex justify-end">
        <button
          onClick={handleConvert}
          className="btn-primary flex items-center gap-2 text-base px-8 py-3"
          disabled={states.length === 0 || alphabet.length === 0 || !startState}
          id="convert-btn"
        >
          Convert to DFA
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
