import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpToLine,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  GripVertical,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Shuffle,
  Trash2,
  UserX,
  X,
} from 'lucide-react';
import type { LayoutMode, SeatingConfig, SeatMetadata } from '../types';
import {
  buildSeatMetadata,
  evaluateConstraints,
  getGroupGridColumns,
  parseRosterNames,
} from '../utils/seatingEngine';
import {
  copyChartImageToClipboard,
  downloadChartPNG,
  exportChartToCSV,
} from '../utils/exporters';

interface SeatingToolProps {
  config: SeatingConfig;
  onUpdateRoster: (rosterText: string) => void;
  onUpdateRoomTitle: (roomTitle: string) => void;
  onChangeLayoutMode: (mode: LayoutMode) => void;
  onResizeGrid: (updates: {
    rows?: number;
    cols?: number;
    groupCount?: number;
    seatsPerGroup?: number;
  }) => void;
  onSwapSeats: (indexA: number, indexB: number) => void;
  onShuffle: () => void;
  onResetLayout: () => void;
  onLoadSample: () => void;
  onClearRoster: () => void;
  onToggleFrontRow: (studentName: string) => void;
  onAddKeepApartPair: (studentA: string, studentB: string) => void;
  onRemoveKeepApartPair: (pairId: string) => void;
  onQuickExpandSeats: () => void;
}

type FeedbackState = { type: 'success' | 'info' | 'error'; message: string } | null;

export function SeatingTool({
  config,
  onUpdateRoster,
  onUpdateRoomTitle,
  onChangeLayoutMode,
  onResizeGrid,
  onSwapSeats,
  onShuffle,
  onResetLayout,
  onLoadSample,
  onClearRoster,
  onToggleFrontRow,
  onAddKeepApartPair,
  onRemoveKeepApartPair,
  onQuickExpandSeats,
}: SeatingToolProps) {
  const [selectedSeatIndex, setSelectedSeatIndex] = useState<number | null>(null);
  const [draggedSeatIndex, setDraggedSeatIndex] = useState<number | null>(null);
  const [dragOverSeatIndex, setDragOverSeatIndex] = useState<number | null>(null);
  const [pairA, setPairA] = useState('');
  const [pairB, setPairB] = useState('');
  const [activeControlTab, setActiveControlTab] = useState<'roster' | 'rules'>('roster');
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  const roster = useMemo(() => parseRosterNames(config.rosterText), [config.rosterText]);
  const seatMeta = useMemo(
    () =>
      buildSeatMetadata(
        config.layoutMode,
        config.rows,
        config.cols,
        config.groupCount,
        config.seatsPerGroup
      ),
    [config.layoutMode, config.rows, config.cols, config.groupCount, config.seatsPerGroup]
  );
  const report = useMemo(() => evaluateConstraints(config), [config]);
  const frontRowSet = useMemo(() => new Set(config.frontRowStudents), [config.frontRowStudents]);
  const conflictSet = useMemo(() => new Set(report.conflictingStudents), [report.conflictingStudents]);

  const showToast = (type: 'success' | 'info' | 'error', message: string) => {
    setFeedback({ type, message });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const handleSeatClick = (index: number) => {
    if (selectedSeatIndex === null) {
      setSelectedSeatIndex(index);
      return;
    }
    if (selectedSeatIndex === index) {
      setSelectedSeatIndex(null);
      return;
    }
    onSwapSeats(selectedSeatIndex, index);
    setSelectedSeatIndex(null);
    showToast('info', 'Seats swapped.');
  };

  const handleSeatKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Escape') {
      setSelectedSeatIndex(null);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSeatClick(index);
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedSeatIndex(index);
    setSelectedSeatIndex(null);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSeatIndex !== index) {
      setDragOverSeatIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('text/plain');
    const sourceIndex = draggedSeatIndex ?? (raw !== '' ? Number(raw) : null);
    setDraggedSeatIndex(null);
    setDragOverSeatIndex(null);

    if (sourceIndex !== null && !Number.isNaN(sourceIndex) && sourceIndex !== targetIndex) {
      onSwapSeats(sourceIndex, targetIndex);
      showToast('info', 'Seats swapped.');
    }
  };

  const handleDragEnd = () => {
    setDraggedSeatIndex(null);
    setDragOverSeatIndex(null);
  };

  const handleAddPair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pairA || !pairB) return;
    if (pairA === pairB) {
      showToast('error', 'Choose two different students to keep apart.');
      return;
    }
    const exists = config.keepApartPairs.some(
      (p) =>
        (p.studentA === pairA && p.studentB === pairB) ||
        (p.studentA === pairB && p.studentB === pairA)
    );
    if (exists) {
      showToast('info', 'That keep-apart pair is already listed.');
      return;
    }
    onAddKeepApartPair(pairA, pairB);
    setPairA('');
    setPairB('');
    showToast('success', 'Keep-apart rule added. Click Shuffle to apply.');
  };

  const handleShuffleClick = () => {
    setSelectedSeatIndex(null);
    onShuffle();
    showToast('success', 'Chart shuffled using your rules.');
  };

  const handlePrint = () => {
    setSelectedSeatIndex(null);
    window.print();
  };

  const handleDownloadPNG = () => {
    try {
      downloadChartPNG(config);
      showToast('success', 'PNG image downloaded.');
    } catch {
      showToast('error', 'Could not export image in this browser.');
    }
  };

  const handleCopyImage = async () => {
    const result = await copyChartImageToClipboard(config);
    if (result === 'copied') {
      showToast('success', 'Chart image copied to clipboard.');
    } else {
      downloadChartPNG(config);
      showToast('info', 'Clipboard image copy unavailable—downloaded PNG instead.');
    }
  };

  const handleDownloadCSV = () => {
    try {
      exportChartToCSV(config);
      showToast('success', 'CSV file downloaded.');
    } catch {
      showToast('error', 'Could not download CSV file.');
    }
  };

  const renderSeatCard = (meta: SeatMetadata, compact = false) => {
    const student = config.seatAssignments[meta.index] ?? null;
    const isSelected = selectedSeatIndex === meta.index;
    const isDragOver = dragOverSeatIndex === meta.index && draggedSeatIndex !== meta.index;
    const isDragging = draggedSeatIndex === meta.index;
    const isFrontPref = student !== null && frontRowSet.has(student);
    const hasConflict = student !== null && conflictSet.has(student);

    const ariaLabel = student
      ? `${meta.label}: ${student}${isFrontPref ? ', front-row preference' : ''}${hasConflict ? ', keep-apart conflict' : ''}. ${isSelected ? 'Selected for swapping.' : 'Drag or press Enter to swap.'}`
      : `${meta.label}: Empty seat. ${isSelected ? 'Selected for swapping.' : 'Drop a student here or press Enter to swap.'}`;

    const borderClass = isSelected
      ? 'border-blue-800 ring-2 ring-blue-800/20 bg-blue-50/40'
      : isDragOver
        ? 'border-blue-700 bg-blue-50/60 ring-2 ring-blue-700/15'
        : hasConflict
          ? 'border-amber-600 bg-amber-50/40'
          : student
            ? isFrontPref
              ? 'border-blue-700/60 bg-white hover:border-blue-800'
              : 'border-slate-200 bg-white hover:border-slate-400'
            : 'border-dashed border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-100/60';

    return (
      <div
        key={meta.index}
        role="button"
        tabIndex={0}
        draggable
        aria-label={ariaLabel}
        aria-pressed={isSelected}
        onClick={() => handleSeatClick(meta.index)}
        onKeyDown={(e) => handleSeatKeyDown(e, meta.index)}
        onDragStart={(e) => handleDragStart(e, meta.index)}
        onDragOver={(e) => handleDragOver(e, meta.index)}
        onDragLeave={() => setDragOverSeatIndex((prev) => (prev === meta.index ? null : prev))}
        onDrop={(e) => handleDrop(e, meta.index)}
        onDragEnd={handleDragEnd}
        className={`group relative flex cursor-grab flex-col justify-between rounded-lg border text-left transition-all duration-150 select-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 ${
          compact ? 'min-h-[72px] p-2.5' : 'min-h-[88px] p-3'
        } ${isDragging ? 'opacity-40' : 'opacity-100'} ${student ? 'print-seat-card' : 'print-seat-empty'} ${borderClass}`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums">
            {compact ? `S${(meta.seatInGroup ?? 0) + 1}` : meta.shortCoord}
          </span>
          <div className="flex items-center gap-1">
            {isFrontPref && (
              <span
                className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-blue-800"
                title="Front-row preference"
              >
                <ArrowUpToLine className="h-3 w-3" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Front</span>
              </span>
            )}
            {hasConflict && (
              <span
                className="no-print inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-800"
                title="Keep-apart conflict"
              >
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                <span className="sr-only">Conflict</span>
              </span>
            )}
            <GripVertical
              className="no-print h-3.5 w-3.5 text-slate-300 opacity-0 transition-opacity group-hover:opacity-100"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="mt-1.5">
          {student ? (
            <p className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
              {student}
            </p>
          ) : (
            <p className="text-xs font-medium text-slate-400">Empty</p>
          )}
        </div>

        {isSelected && (
          <span className="no-print mt-1 text-[10px] font-semibold text-blue-800">
            Select target seat
          </span>
        )}
      </div>
    );
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const groupGridCols = getGroupGridColumns(config.groupCount);
  const innerGroupCols = config.seatsPerGroup <= 2 ? config.seatsPerGroup : 2;
  const activeFrontCount = roster.filter((n) => frontRowSet.has(n)).length;

  return (
    <section
      id="tool-workspace"
      aria-label="Classroom seating chart workspace"
      className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Control Deck */}
        <div className="no-print rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-4">
          {/* Segmented panel toggle */}
          <div
            role="tablist"
            aria-label="Workspace controls"
            className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeControlTab === 'roster'}
              onClick={() => setActiveControlTab('roster')}
              className={`min-h-[38px] cursor-pointer rounded-md px-3 text-sm font-medium transition-colors whitespace-nowrap ${
                activeControlTab === 'roster'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Roster & Layout
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeControlTab === 'rules'}
              onClick={() => setActiveControlTab('rules')}
              className={`min-h-[38px] cursor-pointer rounded-md px-3 text-sm font-medium transition-colors whitespace-nowrap ${
                activeControlTab === 'rules'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rules ({config.keepApartPairs.length + activeFrontCount})
            </button>
          </div>

          {activeControlTab === 'roster' ? (
            <div className="mt-6 space-y-6">
              {/* Room title */}
              <div>
                <label htmlFor="room-title-input" className="block text-sm font-medium text-slate-900">
                  Chart title
                </label>
                <input
                  id="room-title-input"
                  type="text"
                  value={config.roomTitle}
                  onChange={(e) => onUpdateRoomTitle(e.target.value)}
                  placeholder="e.g., Room 204 — Period 2"
                  className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                />
              </div>

              {/* Layout mode segmented control */}
              <div>
                <span className="block text-sm font-medium text-slate-900">Room layout</span>
                <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    aria-pressed={config.layoutMode === 'rows'}
                    onClick={() => onChangeLayoutMode('rows')}
                    className={`min-h-[38px] cursor-pointer rounded-md px-2 text-sm font-medium transition-colors whitespace-nowrap ${
                      config.layoutMode === 'rows'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Rows & Columns
                  </button>
                  <button
                    type="button"
                    aria-pressed={config.layoutMode === 'groups'}
                    onClick={() => onChangeLayoutMode('groups')}
                    className={`min-h-[38px] cursor-pointer rounded-md px-2 text-sm font-medium transition-colors whitespace-nowrap ${
                      config.layoutMode === 'groups'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Table Groups
                  </button>
                </div>

                {/* Dimension steppers */}
                {config.layoutMode === 'rows' ? (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <StepperControl
                      id="rows-stepper"
                      label="Rows"
                      value={config.rows}
                      min={1}
                      max={8}
                      onChange={(rows) => onResizeGrid({ rows })}
                    />
                    <StepperControl
                      id="cols-stepper"
                      label="Columns"
                      value={config.cols}
                      min={2}
                      max={10}
                      onChange={(cols) => onResizeGrid({ cols })}
                    />
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <StepperControl
                      id="groups-stepper"
                      label="Tables"
                      value={config.groupCount}
                      min={2}
                      max={12}
                      onChange={(groupCount) => onResizeGrid({ groupCount })}
                    />
                    <StepperControl
                      id="seats-group-stepper"
                      label="Seats / table"
                      value={config.seatsPerGroup}
                      min={2}
                      max={8}
                      onChange={(seatsPerGroup) => onResizeGrid({ seatsPerGroup })}
                    />
                  </div>
                )}
              </div>

              {/* Student roster textarea */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="student-roster-input" className="text-sm font-medium text-slate-900">
                    Student names
                  </label>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {roster.length} {roster.length === 1 ? 'name' : 'names'}
                  </span>
                </div>
                <textarea
                  id="student-roster-input"
                  rows={9}
                  value={config.rosterText}
                  onChange={(e) => onUpdateRoster(e.target.value)}
                  placeholder={'Paste one student per line\nMaya Lin\nNoah Patel\nSofia Ramirez'}
                  className="mt-2 block w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  One student per line. Duplicates are ignored automatically.
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadSample();
                      showToast('success', 'Sample class loaded.');
                    }}
                    className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 whitespace-nowrap"
                  >
                    Sample class
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearRoster();
                      setSelectedSeatIndex(null);
                      showToast('info', 'Roster cleared.');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear list
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {/* Keep-Apart Pairs */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Keep-apart pairs</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {config.layoutMode === 'rows'
                    ? 'Shuffle avoids placing these students side by side, front-to-back, or diagonally.'
                    : 'Shuffle places these students at different table groups whenever space allows.'}
                </p>

                <form onSubmit={handleAddPair} className="mt-3 space-y-2.5">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label htmlFor="pair-student-a" className="sr-only">
                        First student
                      </label>
                      <select
                        id="pair-student-a"
                        value={pairA}
                        onChange={(e) => setPairA(e.target.value)}
                        className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                      >
                        <option value="">First student</option>
                        {roster.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="pair-student-b" className="sr-only">
                        Second student
                      </label>
                      <select
                        id="pair-student-b"
                        value={pairB}
                        onChange={(e) => setPairB(e.target.value)}
                        className="block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-800/15"
                      >
                        <option value="">Second student</option>
                        {roster.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={!pairA || !pairB}
                    className="w-full cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Add keep-apart rule
                  </button>
                </form>

                {config.keepApartPairs.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">No keep-apart pairs added yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
                    {config.keepApartPairs.map((pair) => {
                      const activeConflict = report.conflicts.some((c) => c.pairId === pair.id);
                      return (
                        <li
                          key={pair.id}
                          className="flex items-center justify-between gap-2 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {pair.studentA} <span className="text-slate-400">&amp;</span>{' '}
                              {pair.studentB}
                            </p>
                            {activeConflict && (
                              <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-amber-800">
                                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                                Currently seated too close
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveKeepApartPair(pair.id)}
                            aria-label={`Remove keep-apart rule for ${pair.studentA} and ${pair.studentB}`}
                            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">Front-row preferences</h3>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {activeFrontCount} marked
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {config.layoutMode === 'rows'
                    ? 'Marked students are placed in Row 1 when you shuffle.'
                    : 'Marked students are placed in the front row of table groups when you shuffle.'}
                </p>

                {roster.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">Add student names first to mark preferences.</p>
                ) : (
                  <ul className="mt-3 max-h-60 space-y-1 overflow-y-auto pr-1">
                    {roster.map((name) => {
                      const checked = frontRowSet.has(name);
                      return (
                        <li key={name}>
                          <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1 text-sm transition-colors hover:bg-slate-50">
                            <span className="truncate text-slate-800">{name}</span>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleFrontRow(name)}
                              className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-blue-800"
                            />
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Interactive Stage */}
        <div className="min-w-0 lg:col-span-8">
          {/* Action Toolbar */}
          <div className="no-print mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleShuffleClick}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-blue-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 whitespace-nowrap"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                Shuffle Seats
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetLayout();
                  setSelectedSeatIndex(null);
                  showToast('info', 'Seats reset in roster order.');
                }}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset Order
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print Chart
              </button>
              <button
                type="button"
                onClick={handleCopyImage}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Image
              </button>
              <button
                type="button"
                onClick={handleDownloadPNG}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                PNG
              </button>
              <button
                type="button"
                onClick={handleDownloadCSV}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                CSV
              </button>
            </div>
          </div>

          {/* Printable Chart Root */}
          <div
            id="printable-seating-chart"
            className="print-chart-root rounded-xl border border-slate-200 bg-white p-5 sm:p-7"
          >
            {/* Chart Title & Summary Metadata (unboxed quiet text with · separators) */}
            <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                  {config.roomTitle.trim() || 'Classroom Seating Chart'}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 tabular-nums sm:text-sm">
                  <span>{report.studentCount} students</span>
                  <span aria-hidden="true">·</span>
                  <span>{report.seatCount} seats</span>
                  <span aria-hidden="true">·</span>
                  <span>{report.emptySeatCount} empty</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {config.layoutMode === 'rows'
                      ? `${config.rows} rows × ${config.cols} columns`
                      : `${config.groupCount} groups × ${config.seatsPerGroup} seats`}
                  </span>
                  <span className="print-only" aria-hidden="true">
                    ·
                  </span>
                  <span className="print-only">{todayFormatted}</span>
                </div>
              </div>

              <div className="no-print flex items-center gap-3 text-xs text-slate-500">
                {report.frontRowTotal > 0 && (
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <ArrowUpToLine className="h-3.5 w-3.5 text-blue-800" aria-hidden="true" />
                    Front row {report.frontRowMet}/{report.frontRowTotal}
                  </span>
                )}
              </div>
            </div>

            {/* Subtle interaction guidance */}
            <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                {selectedSeatIndex !== null
                  ? `Selected ${seatMeta[selectedSeatIndex]?.label}. Click another seat to swap, or press Escape.`
                  : 'Drag any desk to swap seats, or click two seats in sequence.'}
              </span>
              {feedback && (
                <span
                  role="status"
                  className={`inline-flex items-center gap-1 font-medium ${
                    feedback.type === 'error'
                      ? 'text-amber-800'
                      : feedback.type === 'success'
                        ? 'text-emerald-800'
                        : 'text-blue-800'
                  }`}
                >
                  {feedback.type === 'success' && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  {feedback.type === 'error' && (
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {feedback.message}
                </span>
              )}
            </div>

            {/* Front of Room Bar */}
            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-100/90 px-4 py-2.5 text-center text-xs font-semibold tracking-wide text-slate-700">
              Front of Classroom — Teacher Desk &amp; Whiteboard
            </div>

            {/* Interactive Grid Area */}
            <div className="mt-5 overflow-x-auto pb-2">
              {config.layoutMode === 'rows' ? (
                <div
                  className="grid gap-2.5 sm:gap-3"
                  style={{
                    gridTemplateColumns: `repeat(${config.cols}, minmax(98px, 1fr))`,
                  }}
                >
                  {seatMeta.map((meta) => renderSeatCard(meta, false))}
                </div>
              ) : (
                <div
                  className="grid gap-4"
                  style={{
                    gridTemplateColumns: `repeat(${groupGridCols}, minmax(210px, 1fr))`,
                  }}
                >
                  {Array.from({ length: config.groupCount }, (_, gIdx) => {
                    const groupSeats = seatMeta.filter((s) => s.groupIndex === gIdx);
                    const isFrontTable = groupSeats[0]?.isFrontRow ?? false;
                    return (
                      <div
                        key={gIdx}
                        className="print-table-group rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                      >
                        <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                          <span>Table {gIdx + 1}</span>
                          {isFrontTable && (
                            <span className="font-normal text-blue-800">Front row</span>
                          )}
                        </div>
                        <div
                          className="grid gap-2"
                          style={{
                            gridTemplateColumns: `repeat(${innerGroupCols}, minmax(84px, 1fr))`,
                          }}
                        >
                          {groupSeats.map((meta) => renderSeatCard(meta, true))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Print footer note */}
            <div className="print-only mt-6 border-t border-slate-200 pt-3 text-xs text-slate-500">
              {config.roomTitle || 'Classroom Seating Chart'} · Generated with SeatPlan
            </div>

            {/* Rule validation notices (hidden when printing) */}
            {(report.conflicts.length > 0 ||
              report.frontRowMissed.length > 0 ||
              report.overflowStudents.length > 0) && (
              <div className="no-print mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                {report.conflicts.length > 0 && (
                  <div
                    role="alert"
                    className="rounded-lg border border-amber-300 bg-amber-50/80 px-4 py-3 text-xs text-amber-950"
                  >
                    <p className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                      Keep-apart conflicts detected ({report.conflicts.length})
                    </p>
                    <ul className="mt-1.5 space-y-1 pl-5 list-disc">
                      {report.conflicts.map((conflict) => (
                        <li key={conflict.pairId}>
                          <span className="font-medium">
                            {conflict.studentA} &amp; {conflict.studentB}
                          </span>{' '}
                          — {conflict.reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {report.frontRowMissed.length > 0 && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Front-row note: </span>
                    {report.frontRowMissed.join(', ')}{' '}
                    {report.frontRowMissed.length === 1 ? 'is' : 'are'} not currently in the front
                    row. Click Shuffle Seats or drag {report.frontRowMissed.length === 1 ? 'them' : 'them'} forward.
                  </div>
                )}

                {report.overflowStudents.length > 0 && (
                  <div className="flex flex-col justify-between gap-3 rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-800 sm:flex-row sm:items-center">
                    <div>
                      <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                        <UserX className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                        {report.overflowStudents.length} unseated{' '}
                        {report.overflowStudents.length === 1 ? 'student' : 'students'}
                      </p>
                      <p className="mt-1 text-slate-600">
                        {report.overflowStudents.join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onQuickExpandSeats}
                      className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 font-medium text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
                    >
                      {config.layoutMode === 'rows' ? 'Add 1 row' : 'Add 1 table'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {report.conflicts.length === 0 && config.keepApartPairs.length > 0 && roster.length > 0 && (
              <p className="no-print mt-4 flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                All {config.keepApartPairs.length} keep-apart{' '}
                {config.keepApartPairs.length === 1 ? 'rule is' : 'rules are'} satisfied.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

interface StepperControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}

function StepperControl({ id, label, value, min, max, onChange }: StepperControlProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600">
        {label}
      </label>
      <div className="mt-1.5 flex items-center justify-between rounded-lg border border-slate-300 bg-white p-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <output
          id={id}
          className="font-mono text-sm font-semibold text-slate-900 tabular-nums"
        >
          {value}
        </output>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label.toLowerCase()}`}
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
