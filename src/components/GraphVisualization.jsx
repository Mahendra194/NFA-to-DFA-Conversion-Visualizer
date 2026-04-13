import React, { useEffect, useRef, useMemo } from 'react';
import cytoscape from 'cytoscape';
import { useAutomata } from '../context/AutomataContext';
import { parseStateSet } from '../algorithms/subsetConstruction';

// Build Cytoscape elements from an NFA definition
function buildNFAElements(nfa) {
  const elements = [];

  for (const state of nfa.states) {
    elements.push({
      data: {
        id: state,
        label: state,
        isStart: state === nfa.startState,
        isFinal: nfa.finalStates.includes(state),
      },
    });
  }

  // Aggregate transitions between same source-target pair
  const edgeMap = {};
  for (const from of Object.keys(nfa.transitions)) {
    for (const sym of Object.keys(nfa.transitions[from])) {
      const targets = nfa.transitions[from][sym];
      for (const to of targets) {
        const key = `${from}->${to}`;
        if (!edgeMap[key]) edgeMap[key] = { from, to, labels: [] };
        edgeMap[key].labels.push(sym);
      }
    }
  }

  for (const [key, { from, to, labels }] of Object.entries(edgeMap)) {
    elements.push({
      data: {
        id: `edge-${key}`,
        source: from,
        target: to,
        label: labels.join(', '),
      },
    });
  }

  return elements;
}

// Build Cytoscape elements from a DFA definition shown at a specific step
function buildDFAElements(dfa, currentStep, steps) {
  if (!dfa) return [];

  const step = steps[currentStep];
  const elements = [];

  // Get only the states and transitions visible up to the current step
  const visibleStates = new Set();
  const visibleTransitions = {};

  for (let i = 0; i <= currentStep; i++) {
    const s = steps[i];
    if (s.dfaStatesSnapshot) {
      for (const st of s.dfaStatesSnapshot) {
        visibleStates.add(st);
      }
    }
    if (s.dfaTransitionsSnapshot) {
      for (const [from, trans] of Object.entries(s.dfaTransitionsSnapshot)) {
        if (!visibleTransitions[from]) visibleTransitions[from] = {};
        for (const [sym, to] of Object.entries(trans)) {
          visibleTransitions[from][sym] = to;
        }
      }
    }
  }

  for (const state of visibleStates) {
    if (state === '∅') continue; // Skip empty states for cleaner view
    const isActive = step?.currentDFAState === state || step?.resultLabel === state;
    const isNew = step?.isNewState && step?.resultLabel === state;

    elements.push({
      data: {
        id: state,
        label: state,
        isStart: state === dfa.startState,
        isFinal: dfa.finalStates.includes(state),
        isActive,
        isNew,
      },
    });
  }

  // Build edges from visible transitions
  const edgeMap = {};
  for (const [from, trans] of Object.entries(visibleTransitions)) {
    if (!visibleStates.has(from)) continue;
    for (const [sym, to] of Object.entries(trans)) {
      if (to === '∅' || !visibleStates.has(to)) continue;
      const key = `${from}->${to}`;
      if (!edgeMap[key]) edgeMap[key] = { from, to, labels: [] };
      edgeMap[key].labels.push(sym);
    }
  }

  for (const [key, { from, to, labels }] of Object.entries(edgeMap)) {
    const isActive = step?.type === 'compute_transition' &&
      step?.currentDFAState === from &&
      step?.resultLabel === to;

    elements.push({
      data: {
        id: `edge-${key}`,
        source: from,
        target: to,
        label: labels.join(', '),
        isActive,
      },
    });
  }

  return elements;
}

// Common Cytoscape stylesheet
const baseStyle = (colorScheme) => [
  {
    selector: 'node',
    style: {
      'background-color': colorScheme.nodeBg,
      'border-color': colorScheme.nodeBorder,
      'border-width': 2,
      'label': 'data(label)',
      'text-valign': 'center',
      'text-halign': 'center',
      'font-size': '11px',
      'font-family': 'JetBrains Mono, monospace',
      'font-weight': '600',
      'color': colorScheme.text,
      'width': (ele) => Math.max(45, Math.min(90, ele.data('label').length * 9)),
      'height': (ele) => Math.max(45, Math.min(90, ele.data('label').length * 9)),
      'text-wrap': 'wrap',
      'text-max-width': '100px',
      'min-zoomed-font-size': 8,
    },
  },
  {
    selector: 'node[?isStart]',
    style: {
      'border-color': '#10B981',
      'border-width': 3,
    },
  },
  {
    selector: 'node[?isFinal]',
    style: {
      'border-width': 4,
      'border-style': 'double',
      'border-color': colorScheme.final,
    },
  },
  {
    selector: 'node[?isActive]',
    style: {
      'background-color': 'rgba(245, 158, 11, 0.3)',
      'border-color': '#F59E0B',
      'border-width': 3,
      'shadow-blur': 15,
      'shadow-color': '#F59E0B',
      'shadow-opacity': 0.5,
    },
  },
  {
    selector: 'node[?isNew]',
    style: {
      'background-color': 'rgba(16, 185, 129, 0.3)',
      'border-color': '#10B981',
      'border-width': 3,
      'shadow-blur': 15,
      'shadow-color': '#10B981',
      'shadow-opacity': 0.5,
    },
  },
  {
    selector: 'edge',
    style: {
      'width': 2,
      'line-color': colorScheme.edge,
      'target-arrow-color': colorScheme.edge,
      'target-arrow-shape': 'triangle',
      'arrow-scale': 1.2,
      'curve-style': 'bezier',
      'label': 'data(label)',
      'font-size': '10px',
      'font-family': 'JetBrains Mono, monospace',
      'font-weight': '500',
      'color': colorScheme.edgeText,
      'text-background-color': '#0F172A',
      'text-background-opacity': 0.8,
      'text-background-padding': '3px',
      'text-background-shape': 'roundrectangle',
      'text-rotation': 'autorotate',
    },
  },
  {
    selector: 'edge[?isActive]',
    style: {
      'width': 3,
      'line-color': '#F59E0B',
      'target-arrow-color': '#F59E0B',
      'color': '#FCD34D',
    },
  },
  {
    selector: 'edge:loop',
    style: {
      'curve-style': 'bezier',
      'loop-direction': '-30deg',
      'loop-sweep': '-60deg',
      'control-point-step-size': 50,
    },
  },
];

const nfaColors = {
  nodeBg: 'rgba(139, 92, 246, 0.15)',
  nodeBorder: '#8B5CF6',
  text: '#DDD6FE',
  edge: 'rgba(139, 92, 246, 0.5)',
  edgeText: '#C4B5FD',
  final: '#A78BFA',
};

const dfaColors = {
  nodeBg: 'rgba(6, 182, 212, 0.15)',
  nodeBorder: '#06B6D4',
  text: '#A5F3FC',
  edge: 'rgba(6, 182, 212, 0.5)',
  edgeText: '#67E8F9',
  final: '#22D3EE',
};

function CytoscapeGraph({ elements, colorScheme, containerId }) {
  const containerRef = useRef(null);
  const cyRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (cyRef.current) {
      cyRef.current.destroy();
    }

    cyRef.current = cytoscape({
      container: containerRef.current,
      elements,
      style: baseStyle(colorScheme),
      layout: {
        name: elements.length <= 2 ? 'grid' : 'cose',
        animate: true,
        animationDuration: 500,
        randomize: false,
        nodeRepulsion: () => 8000,
        idealEdgeLength: () => 120,
        padding: 50,
        nodeDimensionsIncludeLabels: true,
        fit: true,
      },
      minZoom: 0.3,
      maxZoom: 2.5,
      wheelSensitivity: 0.3,
    });

    // Prevent overzoom on fit
    cyRef.current.on('layoutstop', () => {
      if (cyRef.current.zoom() > 1.3) {
        cyRef.current.zoom(1.3);
        cyRef.current.center();
      }
    });

    // Enable node grabbing
    cyRef.current.nodes().grabify();

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, [elements, colorScheme]);

  return (
    <div
      ref={containerRef}
      id={containerId}
      className="cytoscape-container"
    />
  );
}

export default function GraphVisualization() {
  const { nfa, dfa, currentStep, steps } = useAutomata();

  const nfaElements = useMemo(() => {
    if (!nfa) return [];
    return buildNFAElements(nfa);
  }, [nfa]);

  const dfaElements = useMemo(() => {
    if (!dfa || currentStep < 0) return [];
    return buildDFAElements(dfa, currentStep, steps);
  }, [dfa, currentStep, steps]);

  return (
    <div className="glass-card p-5 animate-slide-up" id="graph-visualization">
      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
        Graph Visualization
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* NFA Graph */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-nfa-500" />
            <span className="text-sm font-semibold gradient-text-nfa">Original NFA</span>
            <div className="flex-1 h-px bg-gradient-to-r from-nfa-600/30 to-transparent" />
          </div>
          {nfaElements.length > 0 ? (
            <CytoscapeGraph
              elements={nfaElements}
              colorScheme={nfaColors}
              containerId="nfa-graph"
            />
          ) : (
            <div className="cytoscape-container flex items-center justify-center text-gray-600 text-sm">
              NFA graph will appear here
            </div>
          )}
          {nfa && (
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="text-[10px] text-gray-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full border-2 border-accent-green" /> Start
              </span>
              <span className="text-[10px] text-gray-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full border-2 border-nfa-400 ring-1 ring-nfa-400/30 ring-offset-1 ring-offset-navy-800" /> Final
              </span>
            </div>
          )}
        </div>

        {/* DFA Graph */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-dfa-500" />
            <span className="text-sm font-semibold gradient-text-dfa">Resulting DFA</span>
            <div className="flex-1 h-px bg-gradient-to-r from-dfa-600/30 to-transparent" />
          </div>
          {dfaElements.length > 0 ? (
            <CytoscapeGraph
              elements={dfaElements}
              colorScheme={dfaColors}
              containerId="dfa-graph"
            />
          ) : (
            <div className="cytoscape-container flex items-center justify-center text-gray-600 text-sm">
              DFA graph builds as you step through
            </div>
          )}
          {dfa && currentStep >= 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="text-[10px] text-gray-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-accent-gold/30 border border-accent-gold" /> Active
              </span>
              <span className="text-[10px] text-gray-500 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-accent-green/30 border border-accent-green" /> New
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
