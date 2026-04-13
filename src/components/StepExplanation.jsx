import React from 'react';
import { useAutomata } from '../context/AutomataContext';

export default function StepExplanation() {
  const { steps, currentStep } = useAutomata();

  if (currentStep < 0 || currentStep >= steps.length) return null;

  const step = steps[currentStep];

  const typeIcons = {
    epsilon_closure: '🔄',
    process_state: '📋',
    compute_transition: '➡️',
    identify_finals: '⭐',
  };

  const typeColors = {
    epsilon_closure: 'border-nfa-500 bg-nfa-500/5',
    process_state: 'border-dfa-500 bg-dfa-500/5',
    compute_transition: 'border-accent-gold bg-accent-gold/5',
    identify_finals: 'border-accent-green bg-accent-green/5',
  };

  const typeLabels = {
    epsilon_closure: 'ε-Closure',
    process_state: 'Processing State',
    compute_transition: 'Computing Transition',
    identify_finals: 'Final States',
  };

  return (
    <div className={`glass-card p-5 animate-fade-in border-l-4 ${typeColors[step.type] || 'border-gray-600'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{typeIcons[step.type] || '📌'}</span>
          <div>
            <h3 className="text-sm font-bold text-white">
              {step.description || typeLabels[step.type]}
            </h3>
            <p className="text-xs text-gray-500">
              Step {currentStep + 1} of {steps.length} • {typeLabels[step.type]}
            </p>
          </div>
        </div>

        {/* Step badge */}
        <div className="flex items-center gap-2">
          {step.isNewState && (
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-accent-green/10 text-accent-green border border-accent-green/20">
              New State
            </span>
          )}
          {step.symbol && (
            <span className="state-badge-active">
              σ = '{step.symbol}'
            </span>
          )}
        </div>
      </div>

      {/* Explanation */}
      <div className="mb-4">
        <p className="text-sm text-gray-300 leading-relaxed">
          {step.explanation}
        </p>
      </div>

      {/* Formula */}
      {step.formula && (
        <div className="formula">
          <span className="text-nfa-300">{step.formula}</span>
        </div>
      )}

      {/* Visual details for compute_transition */}
      {step.type === 'compute_transition' && step.moveResult && (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">From State</p>
            <span className="state-badge-dfa">{step.currentDFAState}</span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
              move( ·, '{step.symbol}')
            </p>
            <span className="state-badge-nfa">
              {step.moveResult.length > 0 ? `{${step.moveResult.join(', ')}}` : '∅'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">Result</p>
            <span className={step.isNewState ? 'state-badge-active' : 'state-badge-dfa'}>
              {step.resultLabel}
            </span>
          </div>
        </div>
      )}

      {/* Visual details for identify_finals */}
      {step.type === 'identify_finals' && step.dfaFinalStates && (
        <div className="mt-4 flex flex-wrap gap-2">
          {step.dfaFinalStates.map((s, i) => (
            <span key={i} className="state-badge-active">
              ★ {s}
            </span>
          ))}
          {step.dfaFinalStates.length === 0 && (
            <span className="text-sm text-gray-500 italic">No final states in DFA</span>
          )}
        </div>
      )}

      {/* Progress Bar */}
      <div className="mt-4 progress-bar">
        <div
          className="progress-bar-fill"
          style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
