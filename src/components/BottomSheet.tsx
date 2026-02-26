import { useState } from 'react';
import type { PatternData, GridSize, GameRule, ThemeColors } from '@/types';
import { ControlBar } from './ControlBar';
import { SpeedSlider } from './SpeedSlider';
import { PatternPicker } from './PatternPicker';
import { StatsPanel } from './StatsPanel';
import { GRID_SIZE_PRESETS, RULE_PRESETS } from '@/constants/defaults';
import {
  PaintIcon, ChevronUpIcon, ChevronDownIcon,
  ShareIcon, CameraIcon, CodeIcon,
} from './icons';

type TabKey = 'controls' | 'patterns' | 'settings';

interface BottomSheetProps {
  running: boolean;
  speed: number;
  paintMode: boolean;
  wrapEdges: boolean;
  showAging: boolean;
  selectedPattern: PatternData | null;
  customPatterns: PatternData[];
  gridSize: GridSize;
  rule: GameRule;
  populationHistory: number[];
  population: number;
  colors: ThemeColors;
  canUndo: boolean;
  canRedo: boolean;
  onToggleRunning: () => void;
  onStep: () => void;
  onClear: () => void;
  onRandomize: () => void;
  onSpeedChange: (speed: number) => void;
  onTogglePaintMode: () => void;
  onSelectPattern: (pattern: PatternData | null) => void;
  onRotatePattern: () => void;
  onFlipPattern: () => void;
  onToggleWrapEdges: () => void;
  onToggleAging: () => void;
  onGridSizeChange: (size: GridSize) => void;
  onRuleChange: (rule: GameRule) => void;
  onDeleteCustomPattern: (name: string) => void;
  onOpenRLE: () => void;
  onScreenshot: () => void;
  onShare: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

export function BottomSheet({
  running,
  speed,
  paintMode,
  wrapEdges,
  showAging,
  selectedPattern,
  customPatterns,
  gridSize,
  rule,
  populationHistory,
  population,
  colors,
  canUndo,
  canRedo,
  onToggleRunning,
  onStep,
  onClear,
  onRandomize,
  onSpeedChange,
  onTogglePaintMode,
  onSelectPattern,
  onRotatePattern,
  onFlipPattern,
  onToggleWrapEdges,
  onToggleAging,
  onGridSizeChange,
  onRuleChange,
  onDeleteCustomPattern,
  onOpenRLE,
  onScreenshot,
  onShare,
  onUndo,
  onRedo,
}: BottomSheetProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('controls');

  return (
    <div
      className="shrink-0 z-20 backdrop-blur-2xl bg-[var(--surface)]
                 border-t border-[var(--surface-border)]
                 transition-all duration-300 ease-out"
    >
      {/* Handle + Toggle */}
      <div className="flex items-center justify-between px-4 pt-2 pb-1">
        <button
          onClick={onTogglePaintMode}
          className={`w-9 h-9 flex items-center justify-center rounded-full
                     transition-all duration-150 active:scale-95
                     ${paintMode ? 'bg-[var(--accent)] text-white' : 'text-[var(--text)] hover:bg-[var(--surface)]'}`}
          aria-label={paintMode ? 'Disable paint mode' : 'Enable paint mode'}
        >
          <PaintIcon size={18} />
        </button>

        <div className="flex items-center gap-1">
          {/* Action buttons */}
          <button
            onClick={onScreenshot}
            className="w-8 h-8 flex items-center justify-center rounded-full
                       text-[var(--text-secondary)] hover:bg-[var(--surface-border)]
                       active:scale-95 transition-all duration-150"
            aria-label="Screenshot"
          >
            <CameraIcon size={15} />
          </button>
          <button
            onClick={onOpenRLE}
            className="w-8 h-8 flex items-center justify-center rounded-full
                       text-[var(--text-secondary)] hover:bg-[var(--surface-border)]
                       active:scale-95 transition-all duration-150"
            aria-label="RLE Import/Export"
          >
            <CodeIcon size={15} />
          </button>
          <button
            onClick={onShare}
            className="w-8 h-8 flex items-center justify-center rounded-full
                       text-[var(--text-secondary)] hover:bg-[var(--surface-border)]
                       active:scale-95 transition-all duration-150"
            aria-label="Share"
          >
            <ShareIcon size={15} />
          </button>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="w-9 h-9 flex items-center justify-center rounded-full
                     text-[var(--text-secondary)] hover:bg-[var(--surface)]
                     active:scale-95 transition-all duration-150"
          aria-label={expanded ? 'Collapse panel' : 'Expand panel'}
        >
          {expanded ? <ChevronDownIcon size={18} /> : <ChevronUpIcon size={18} />}
        </button>
      </div>

      {/* Main controls */}
      <div className="px-4 pb-3">
        <ControlBar
          running={running}
          canUndo={canUndo}
          canRedo={canRedo}
          onToggleRunning={onToggleRunning}
          onStep={onStep}
          onClear={onClear}
          onRandomize={onRandomize}
          onUndo={onUndo}
          onRedo={onRedo}
        />
      </div>

      {/* Expandable section with tabs */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-out ${
          expanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        {/* Tab buttons */}
        <div className="flex gap-1 mx-4 mb-3 p-1 rounded-xl bg-[var(--surface-border)]">
          {([
            { key: 'controls' as const, label: 'Controls' },
            { key: 'patterns' as const, label: 'Patterns' },
            { key: 'settings' as const, label: 'Settings' },
          ]).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all
                         ${activeTab === tab.key
                           ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm'
                           : 'text-[var(--text-secondary)]'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="px-4 pb-4 flex flex-col gap-3">
          {activeTab === 'controls' && (
            <>
              <SpeedSlider speed={speed} onSpeedChange={onSpeedChange} />
              <StatsPanel
                populationHistory={populationHistory}
                currentPopulation={population}
                colors={colors}
              />
            </>
          )}

          {activeTab === 'patterns' && (
            <PatternPicker
              selected={selectedPattern}
              customPatterns={customPatterns}
              onSelect={onSelectPattern}
              onRotate={onRotatePattern}
              onFlip={onFlipPattern}
              onDeleteCustom={onDeleteCustomPattern}
            />
          )}

          {activeTab === 'settings' && (
            <div className="flex flex-col gap-3">
              {/* Grid Size */}
              <div className="flex items-center gap-3 px-2">
                <span className="text-[var(--text-secondary)] text-xs font-medium w-16 shrink-0">Grid</span>
                <div className="flex gap-1.5 flex-1">
                  {GRID_SIZE_PRESETS.map((preset) => (
                    <button
                      key={`${preset.rows}x${preset.cols}`}
                      onClick={() => onGridSizeChange(preset)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-all
                                 ${gridSize.rows === preset.rows && gridSize.cols === preset.cols
                                   ? 'bg-[var(--accent)] text-white'
                                   : 'bg-[var(--surface-border)] text-[var(--text-secondary)]'}`}
                    >
                      {preset.cols}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rule Presets */}
              <div className="flex flex-col gap-1.5 px-2">
                <span className="text-[var(--text-secondary)] text-xs font-medium">Rules</span>
                <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-2 px-2 scrollbar-hide">
                  {RULE_PRESETS.map((preset) => {
                    const isActive =
                      JSON.stringify(rule.birth) === JSON.stringify(preset.rule.birth) &&
                      JSON.stringify(rule.survival) === JSON.stringify(preset.rule.survival);
                    return (
                      <button
                        key={preset.name}
                        onClick={() => onRuleChange(preset.rule)}
                        className={`shrink-0 px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all
                                   ${isActive
                                     ? 'bg-[var(--accent)] text-white'
                                     : 'bg-[var(--surface-border)] text-[var(--text-secondary)]'}`}
                      >
                        {preset.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-col gap-2 px-2">
                <ToggleRow label="Wrap edges (toroidal)" value={wrapEdges} onChange={onToggleWrapEdges} />
                <ToggleRow label="Cell aging colors" value={showAging} onChange={onToggleAging} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Safe area spacer for iOS */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </div>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[var(--text)] text-xs">{label}</span>
      <button
        onClick={onChange}
        className={`w-10 h-6 rounded-full transition-all duration-200 p-0.5
                   ${value ? 'bg-[var(--accent)]' : 'bg-[var(--surface-border)]'}`}
        role="switch"
        aria-checked={value}
      >
        <div
          className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200
                     ${value ? 'translate-x-4' : 'translate-x-0'}`}
        />
      </button>
    </div>
  );
}
