/**
 * Validate NFA input before conversion.
 */

export function validateNFA(nfa) {
  const errors = [];

  // Check states
  if (!nfa.states || nfa.states.length === 0) {
    errors.push('At least one state is required.');
  }

  // Check alphabet
  if (!nfa.alphabet || nfa.alphabet.length === 0) {
    errors.push('At least one alphabet symbol is required.');
  }

  // Check start state
  if (!nfa.startState) {
    errors.push('A start state must be specified.');
  } else if (nfa.states && !nfa.states.includes(nfa.startState)) {
    errors.push(`Start state "${nfa.startState}" is not in the set of states.`);
  }

  // Check final states
  if (!nfa.finalStates || nfa.finalStates.length === 0) {
    errors.push('At least one final state is required.');
  } else if (nfa.states) {
    for (const fs of nfa.finalStates) {
      if (!nfa.states.includes(fs)) {
        errors.push(`Final state "${fs}" is not in the set of states.`);
      }
    }
  }

  // Check transitions reference valid states
  if (nfa.transitions && nfa.states) {
    for (const fromState of Object.keys(nfa.transitions)) {
      if (!nfa.states.includes(fromState)) {
        errors.push(`Transition from unknown state "${fromState}".`);
      }

      for (const symbol of Object.keys(nfa.transitions[fromState])) {
        if (symbol !== 'ε' && symbol !== 'eps' && nfa.alphabet && !nfa.alphabet.includes(symbol)) {
          errors.push(`Unknown symbol "${symbol}" in transitions from "${fromState}".`);
        }

        const targets = nfa.transitions[fromState][symbol];
        if (Array.isArray(targets)) {
          for (const target of targets) {
            if (!nfa.states.includes(target)) {
              errors.push(`Transition target "${target}" (from ${fromState} on '${symbol}') is not in the set of states.`);
            }
          }
        }
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Parse a comma-separated string into a trimmed array.
 */
export function parseCSV(str) {
  return str
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0);
}
