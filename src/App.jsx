import React from 'react';
import { AutomataProvider, useAutomata } from './context/AutomataContext';
import Layout from './components/Layout';
import NFAInput from './components/NFAInput';
import GraphVisualization from './components/GraphVisualization';
import TransitionTable from './components/TransitionTable';
import StepExplanation from './components/StepExplanation';
import ControlPanel from './components/ControlPanel';

function AppContent() {
  const { phase } = useAutomata();

  return (
    <Layout>
      {phase === 'input' && <NFAInput />}

      {phase === 'visualizing' && (
        <>
          <StepExplanation />
          <ControlPanel />
          <GraphVisualization />
          <TransitionTable />
        </>
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <AutomataProvider>
      <AppContent />
    </AutomataProvider>
  );
}
