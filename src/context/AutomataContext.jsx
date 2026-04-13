import React, { createContext, useContext, useReducer, useCallback, useRef, useEffect } from 'react';
import { subsetConstruction } from '../algorithms/subsetConstruction';
import { validateNFA } from '../utils/validation';

const AutomataContext = createContext(null);

const initialState = {
  // NFA input
  nfa: null,
  // Conversion results
  dfa: null,
  steps: [],
  // Navigation
  currentStep: -1,
  // Playback
  isPlaying: false,
  playSpeed: 1,
  // UI state
  phase: 'input', // 'input' | 'visualizing'
  errors: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_NFA':
      return {
        ...state,
        nfa: action.payload,
        errors: [],
      };

    case 'COMPUTE_DFA': {
      const validation = validateNFA(action.payload);
      if (!validation.isValid) {
        return { ...state, errors: validation.errors };
      }
      const { dfa, steps } = subsetConstruction(action.payload);
      return {
        ...state,
        nfa: action.payload,
        dfa,
        steps,
        currentStep: 0,
        phase: 'visualizing',
        errors: [],
        isPlaying: false,
      };
    }

    case 'NEXT_STEP':
      if (state.currentStep < state.steps.length - 1) {
        return { ...state, currentStep: state.currentStep + 1 };
      }
      return { ...state, isPlaying: false };

    case 'PREV_STEP':
      if (state.currentStep > 0) {
        return { ...state, currentStep: state.currentStep - 1 };
      }
      return state;

    case 'GOTO_STEP':
      return {
        ...state,
        currentStep: Math.max(0, Math.min(action.payload, state.steps.length - 1)),
      };

    case 'FIRST_STEP':
      return { ...state, currentStep: 0, isPlaying: false };

    case 'LAST_STEP':
      return { ...state, currentStep: state.steps.length - 1, isPlaying: false };

    case 'TOGGLE_PLAY':
      return { ...state, isPlaying: !state.isPlaying };

    case 'STOP_PLAY':
      return { ...state, isPlaying: false };

    case 'SET_SPEED':
      return { ...state, playSpeed: action.payload };

    case 'RESET':
      return { ...initialState };

    case 'BACK_TO_INPUT':
      return {
        ...initialState,
        nfa: state.nfa,
      };

    case 'SET_ERRORS':
      return { ...state, errors: action.payload };

    default:
      return state;
  }
}

export function AutomataProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const intervalRef = useRef(null);

  // Auto-play timer
  useEffect(() => {
    if (state.isPlaying) {
      intervalRef.current = setInterval(() => {
        dispatch({ type: 'NEXT_STEP' });
      }, 1500 / state.playSpeed);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [state.isPlaying, state.playSpeed]);

  // Stop auto-play when reaching the last step
  useEffect(() => {
    if (state.isPlaying && state.currentStep >= state.steps.length - 1) {
      dispatch({ type: 'STOP_PLAY' });
    }
  }, [state.currentStep, state.steps.length, state.isPlaying]);

  const computeDFA = useCallback((nfa) => {
    dispatch({ type: 'COMPUTE_DFA', payload: nfa });
  }, []);

  const nextStep = useCallback(() => dispatch({ type: 'NEXT_STEP' }), []);
  const prevStep = useCallback(() => dispatch({ type: 'PREV_STEP' }), []);
  const firstStep = useCallback(() => dispatch({ type: 'FIRST_STEP' }), []);
  const lastStep = useCallback(() => dispatch({ type: 'LAST_STEP' }), []);
  const gotoStep = useCallback((n) => dispatch({ type: 'GOTO_STEP', payload: n }), []);
  const togglePlay = useCallback(() => dispatch({ type: 'TOGGLE_PLAY' }), []);
  const setSpeed = useCallback((s) => dispatch({ type: 'SET_SPEED', payload: s }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);
  const backToInput = useCallback(() => dispatch({ type: 'BACK_TO_INPUT' }), []);

  const value = {
    ...state,
    computeDFA,
    nextStep,
    prevStep,
    firstStep,
    lastStep,
    gotoStep,
    togglePlay,
    setSpeed,
    reset,
    backToInput,
    dispatch,
  };

  return (
    <AutomataContext.Provider value={value}>
      {children}
    </AutomataContext.Provider>
  );
}

export function useAutomata() {
  const ctx = useContext(AutomataContext);
  if (!ctx) {
    throw new Error('useAutomata must be used within an AutomataProvider');
  }
  return ctx;
}

export default AutomataContext;
