/**
 * Subset Construction Algorithm
 * Converts an NFA (possibly with ε-transitions) to an equivalent DFA.
 * Tracks every step for educational visualization.
 */

/**
 * Compute the ε-closure of a set of states.
 * Uses BFS to find all states reachable through ε-transitions only.
 * @param {string[]} states - Array of state names
 * @param {Object} transitions - Transition function: { state: { symbol: [states] } }
 * @returns {string[]} - Sorted array of states in the ε-closure
 */
export function epsilonClosure(states, transitions) {
  const closure = new Set(states);
  const stack = [...states];

  while (stack.length > 0) {
    const current = stack.pop();
    const epsilonTargets = transitions[current]?.['ε'] || transitions[current]?.['eps'] || [];
    
    for (const target of epsilonTargets) {
      if (!closure.has(target)) {
        closure.add(target);
        stack.push(target);
      }
    }
  }

  return Array.from(closure).sort();
}

/**
 * Compute move(states, symbol) — the set of states reachable from 
 * any state in `states` by reading `symbol`.
 * @param {string[]} states - Array of current states
 * @param {string} symbol - Input symbol
 * @param {Object} transitions - Transition function
 * @returns {string[]} - Sorted array of destination states
 */
export function move(states, symbol, transitions) {
  const result = new Set();

  for (const state of states) {
    const targets = transitions[state]?.[symbol] || [];
    for (const target of targets) {
      result.add(target);
    }
  }

  return Array.from(result).sort();
}

/**
 * Format a set of states as a DFA state label.
 * @param {string[]} states - Array of state names
 * @returns {string} - Formatted label like "{q0, q1, q2}"
 */
export function formatStateSet(states) {
  if (states.length === 0) return '∅';
  return `{${states.join(', ')}}`;
}

/**
 * Parse a DFA state label back to an array of states.
 * @param {string} label - Label like "{q0, q1, q2}" or "∅"
 * @returns {string[]}
 */
export function parseStateSet(label) {
  if (label === '∅') return [];
  return label.replace(/[{}]/g, '').split(',').map(s => s.trim()).filter(Boolean);
}

/**
 * Run the full subset construction algorithm.
 * Returns the resulting DFA and a step-by-step trace.
 * 
 * @param {Object} nfa - NFA definition
 * @param {string[]} nfa.states - All states
 * @param {string[]} nfa.alphabet - Input alphabet (excluding ε)
 * @param {Object} nfa.transitions - Transition function { state: { symbol: [states] } }
 * @param {string} nfa.startState - Start state
 * @param {string[]} nfa.finalStates - Accept/final states
 * @returns {{ dfa: Object, steps: Object[] }}
 */
export function subsetConstruction(nfa) {
  const { states, alphabet, transitions, startState, finalStates } = nfa;
  const steps = [];
  let stepNumber = 0;

  // Step 1: Compute ε-closure of start state
  const startClosure = epsilonClosure([startState], transitions);
  const startLabel = formatStateSet(startClosure);

  steps.push({
    stepNumber: ++stepNumber,
    type: 'epsilon_closure',
    description: 'Initial Step',
    currentDFAState: null,
    symbol: null,
    inputStates: [startState],
    closureResult: startClosure,
    resultLabel: startLabel,
    explanation: `Compute ε-closure of start state {${startState}}: ε-closure({${startState}}) = ${startLabel}`,
    formula: `ε-closure({${startState}}) = ${startLabel}`,
    isNewState: true,
    dfaStatesSnapshot: [startLabel],
    dfaTransitionsSnapshot: {},
  });

  // DFA construction data structures
  const dfaStates = new Map(); // label -> { states: string[], isProcessed: boolean }
  const dfaTransitions = {}; // label -> { symbol: label }
  const unmarked = []; // Queue of unprocessed DFA states

  dfaStates.set(startLabel, { states: startClosure, isProcessed: false });
  unmarked.push(startLabel);
  dfaTransitions[startLabel] = {};

  // Step 2: Process each unmarked DFA state
  while (unmarked.length > 0) {
    const currentLabel = unmarked.shift();
    const currentStates = dfaStates.get(currentLabel).states;

    steps.push({
      stepNumber: ++stepNumber,
      type: 'process_state',
      description: `Processing DFA State`,
      currentDFAState: currentLabel,
      symbol: null,
      inputStates: currentStates,
      explanation: `Now processing DFA state ${currentLabel}. We will compute transitions for each symbol in Σ = {${alphabet.join(', ')}}.`,
      formula: null,
      isNewState: false,
      dfaStatesSnapshot: Array.from(dfaStates.keys()),
      dfaTransitionsSnapshot: JSON.parse(JSON.stringify(dfaTransitions)),
    });

    for (const symbol of alphabet) {
      // Compute move
      const moveResult = move(currentStates, symbol, transitions);
      
      // Compute ε-closure of move result
      const closureResult = moveResult.length > 0 
        ? epsilonClosure(moveResult, transitions) 
        : [];
      const resultLabel = formatStateSet(closureResult);

      const isNew = closureResult.length > 0 && !dfaStates.has(resultLabel);

      // Add transition
      dfaTransitions[currentLabel][symbol] = resultLabel;

      if (isNew) {
        dfaStates.set(resultLabel, { states: closureResult, isProcessed: false });
        dfaTransitions[resultLabel] = {};
        unmarked.push(resultLabel);
      }

      // Build explanation
      let explanation = '';
      let formula = '';
      
      if (moveResult.length === 0) {
        explanation = `move(${currentLabel}, '${symbol}') = ∅ — No transitions on '${symbol}' from any state in ${currentLabel}.`;
        formula = `move(${currentLabel}, ${symbol}) = ∅`;
        if (closureResult.length === 0) {
          explanation += ` The result is the dead/trap state ∅.`;
        }
      } else {
        const moveLabel = formatStateSet(moveResult);
        formula = `ε-closure(move(${currentLabel}, ${symbol})) = ε-closure(${moveLabel}) = ${resultLabel}`;
        explanation = `move(${currentLabel}, '${symbol}') = ${moveLabel}. `;
        explanation += `ε-closure(${moveLabel}) = ${resultLabel}. `;
        
        if (isNew) {
          explanation += `This is a NEW DFA state! Adding ${resultLabel} to the worklist.`;
        } else {
          explanation += `State ${resultLabel} already exists in our DFA.`;
        }
      }

      steps.push({
        stepNumber: ++stepNumber,
        type: 'compute_transition',
        description: `Transition on '${symbol}'`,
        currentDFAState: currentLabel,
        symbol,
        inputStates: currentStates,
        moveResult,
        closureResult,
        resultLabel,
        explanation,
        formula,
        isNewState: isNew,
        dfaStatesSnapshot: Array.from(dfaStates.keys()),
        dfaTransitionsSnapshot: JSON.parse(JSON.stringify(dfaTransitions)),
      });
    }

    dfaStates.get(currentLabel).isProcessed = true;
  }

  // Step 3: Determine DFA final states
  const dfaFinalStates = [];
  for (const [label, { states: stateSet }] of dfaStates) {
    if (stateSet.some(s => finalStates.includes(s))) {
      dfaFinalStates.push(label);
    }
  }

  steps.push({
    stepNumber: ++stepNumber,
    type: 'identify_finals',
    description: 'Identify Final States',
    currentDFAState: null,
    symbol: null,
    explanation: `A DFA state is a final/accept state if it contains at least one NFA final state. NFA final states: {${finalStates.join(', ')}}. DFA final states: ${dfaFinalStates.map(s => s).join(', ') || 'None'}.`,
    formula: `F_DFA = { S ∈ Q_DFA | S ∩ F_NFA ≠ ∅ }`,
    dfaFinalStates,
    dfaStatesSnapshot: Array.from(dfaStates.keys()),
    dfaTransitionsSnapshot: JSON.parse(JSON.stringify(dfaTransitions)),
  });

  // Build the final DFA object
  const dfa = {
    states: Array.from(dfaStates.keys()),
    alphabet: [...alphabet],
    transitions: dfaTransitions,
    startState: startLabel,
    finalStates: dfaFinalStates,
    stateMapping: Object.fromEntries(dfaStates),
  };

  return { dfa, steps };
}

/**
 * Check if an NFA has any ε-transitions.
 */
export function hasEpsilonTransitions(transitions) {
  for (const state of Object.keys(transitions)) {
    const eps = transitions[state]?.['ε'] || transitions[state]?.['eps'] || [];
    if (eps.length > 0) return true;
  }
  return false;
}
