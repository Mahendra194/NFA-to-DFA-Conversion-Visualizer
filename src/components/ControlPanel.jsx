import React from 'react';
import { useAutomata } from '../context/AutomataContext';
import { exportAsJSON, exportAsImage } from '../utils/export';

export default function ControlPanel() {
  const {
    currentStep,
    steps,
    isPlaying,
    playSpeed,
    dfa,
    nextStep,
    prevStep,
    firstStep,
    lastStep,
    togglePlay,
    setSpeed,
    backToInput,
  } = useAutomata();

  const isFirst = currentStep <= 0;
  const isLast = currentStep >= steps.length - 1;

  return (
    <div className="glass-card p-4 animate-slide-up">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Navigation Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={firstStep}
            disabled={isFirst}
            className="btn-icon tooltip"
            data-tooltip="First Step"
            id="btn-first"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={prevStep}
            disabled={isFirst}
            className="btn-icon tooltip"
            data-tooltip="Previous"
            id="btn-prev"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            onClick={togglePlay}
            disabled={isLast && !isPlaying}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
              isPlaying
                ? 'bg-accent-red/20 border border-accent-red/30 text-accent-red hover:bg-accent-red/30'
                : 'text-white hover:scale-105'
            }`}
            style={!isPlaying ? {
              background: 'linear-gradient(135deg, #8B5CF6, #06B6D4)',
              boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
            } : {}}
            id="btn-play"
          >
            {isPlaying ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 9v6m4-6v6" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <button
            onClick={nextStep}
            disabled={isLast}
            className="btn-icon tooltip"
            data-tooltip="Next"
            id="btn-next"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <button
            onClick={lastStep}
            disabled={isLast}
            className="btn-icon tooltip"
            data-tooltip="Last Step"
            id="btn-last"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Speed Control */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 font-medium">Speed</span>
          <div className="flex items-center gap-1">
            {[0.5, 1, 1.5, 2].map((speed) => (
              <button
                key={speed}
                onClick={() => setSpeed(speed)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  playSpeed === speed
                    ? 'bg-nfa-600/30 text-nfa-300 border border-nfa-500/30'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}
                id={`speed-${speed}`}
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={backToInput}
            className="btn-secondary flex items-center gap-1.5 text-xs"
            id="btn-back"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
            </svg>
            Edit NFA
          </button>

          {dfa && (
            <>
              <button
                onClick={() => exportAsJSON(dfa)}
                className="btn-secondary flex items-center gap-1.5 text-xs"
                id="btn-export-json"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                JSON
              </button>

              <button
                onClick={() => exportAsImage('graph-visualization')}
                className="btn-secondary flex items-center gap-1.5 text-xs"
                id="btn-export-png"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                PNG
              </button>
            </>
          )}
        </div>
      </div>

      {/* Step counter */}
      <div className="mt-3 flex items-center justify-center gap-2">
        <span className="text-xs text-gray-500">
          Step {currentStep + 1} / {steps.length}
        </span>
        <div className="flex-1 max-w-xs progress-bar">
          <div
            className="progress-bar-fill"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
