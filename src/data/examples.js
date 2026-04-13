/**
 * Preloaded NFA examples of increasing complexity.
 */

export const examples = [
  {
    name: 'Simple NFA (No ε)',
    description: 'A basic NFA with 3 states that accepts strings ending in "ab".',
    difficulty: 'Beginner',
    nfa: {
      states: ['q0', 'q1', 'q2'],
      alphabet: ['a', 'b'],
      transitions: {
        q0: { a: ['q0', 'q1'], b: ['q0'] },
        q1: { a: [], b: ['q2'] },
        q2: { a: [], b: [] },
      },
      startState: 'q0',
      finalStates: ['q2'],
    },
  },
  {
    name: 'NFA with ε-transitions',
    description: 'An NFA with epsilon transitions that accepts strings with "a" followed by zero or more "b"s.',
    difficulty: 'Intermediate',
    nfa: {
      states: ['q0', 'q1', 'q2', 'q3'],
      alphabet: ['a', 'b'],
      transitions: {
        q0: { a: ['q1'], b: [], 'ε': ['q2'] },
        q1: { a: [], b: ['q1'], 'ε': ['q3'] },
        q2: { a: [], b: ['q3'], 'ε': [] },
        q3: { a: [], b: [], 'ε': [] },
      },
      startState: 'q0',
      finalStates: ['q3'],
    },
  },
  {
    name: 'Complex NFA',
    description: 'A more complex NFA with multiple ε-transitions and overlapping paths. Accepts (a|b)*abb.',
    difficulty: 'Advanced',
    nfa: {
      states: ['q0', 'q1', 'q2', 'q3', 'q4'],
      alphabet: ['a', 'b'],
      transitions: {
        q0: { a: ['q0', 'q1'], b: ['q0'], 'ε': [] },
        q1: { a: [], b: ['q2'], 'ε': ['q3'] },
        q2: { a: [], b: ['q4'], 'ε': [] },
        q3: { a: ['q4'], b: [], 'ε': [] },
        q4: { a: [], b: [], 'ε': [] },
      },
      startState: 'q0',
      finalStates: ['q4'],
    },
  },
];

export default examples;
