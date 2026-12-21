import type {
  ConflictDetail,
  ConstraintReport,
  KeepApartPair,
  LayoutMode,
  SeatMetadata,
  SeatingConfig,
} from '../types';

export function parseRosterNames(rosterText: string): string[] {
  const seen = new Set<string>();
  const names: string[] = [];

  for (const rawLine of rosterText.split(/\r?\n/)) {
    const cleaned = rawLine.trim().replace(/\s+/g, ' ');
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(cleaned);
  }

  return names;
}

export function getSeatCount(
  layoutMode: LayoutMode,
  rows: number,
  cols: number,
  groupCount: number,
  seatsPerGroup: number
): number {
  return layoutMode === 'rows' ? rows * cols : groupCount * seatsPerGroup;
}

/**
 * Determine how many table groups fit per visual row so the layout balances cleanly.
 */
export function getGroupGridColumns(groupCount: number): number {
  if (groupCount <= 2) return groupCount;
  if (groupCount <= 4) return 2;
  if (groupCount <= 6) return 3;
  if (groupCount <= 8) return 4;
  if (groupCount === 9) return 3;
  return 4;
}

export function buildSeatMetadata(
  layoutMode: LayoutMode,
  rows: number,
  cols: number,
  groupCount: number,
  seatsPerGroup: number
): SeatMetadata[] {
  const seats: SeatMetadata[] = [];

  if (layoutMode === 'rows') {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        seats.push({
          index: r * cols + c,
          label: `Row ${r + 1}, Column ${c + 1}`,
          shortCoord: `R${r + 1} · C${c + 1}`,
          row: r,
          col: c,
          isFrontRow: r === 0,
        });
      }
    }
  } else {
    const groupGridCols = getGroupGridColumns(groupCount);
    for (let g = 0; g < groupCount; g++) {
      const groupRow = Math.floor(g / groupGridCols);
      const groupCol = g % groupGridCols;
      for (let s = 0; s < seatsPerGroup; s++) {
        seats.push({
          index: g * seatsPerGroup + s,
          label: `Table ${g + 1}, Seat ${s + 1}`,
          shortCoord: `T${g + 1} · S${s + 1}`,
          row: groupRow,
          col: groupCol,
          groupIndex: g,
          seatInGroup: s,
          // In table groups mode, the entire frontmost row of tables counts as front-row area
          isFrontRow: groupRow === 0,
        });
      }
    }
  }

  return seats;
}

export function areSeatsConflictAdjacent(
  seatA: SeatMetadata,
  seatB: SeatMetadata,
  layoutMode: LayoutMode
): boolean {
  if (seatA.index === seatB.index) return false;
  if (layoutMode === 'groups') {
    return seatA.groupIndex === seatB.groupIndex;
  }
  // Rows & Columns mode: orthogonal AND diagonal neighbors count as too close
  const rowDiff = Math.abs(seatA.row - seatB.row);
  const colDiff = Math.abs(seatA.col - seatB.col);
  return rowDiff <= 1 && colDiff <= 1;
}

export function syncAssignmentsWithRoster(
  previousAssignments: (string | null)[],
  roster: string[],
  seatCount: number
): (string | null)[] {
  const rosterSet = new Set(roster);
  const next: (string | null)[] = Array(seatCount).fill(null);
  const placed = new Set<string>();

  // Preserve existing placements for students who are still on the roster
  const preserveLimit = Math.min(previousAssignments.length, seatCount);
  for (let i = 0; i < preserveLimit; i++) {
    const student = previousAssignments[i];
    if (student && rosterSet.has(student) && !placed.has(student)) {
      next[i] = student;
      placed.add(student);
    }
  }

  // Place any unseated/new students into open seats in order
  const unseated = roster.filter((name) => !placed.has(name));
  let cursor = 0;
  for (let i = 0; i < seatCount && cursor < unseated.length; i++) {
    if (next[i] === null) {
      next[i] = unseated[cursor++];
    }
  }

  return next;
}

export function evaluateConstraints(config: SeatingConfig): ConstraintReport {
  const roster = parseRosterNames(config.rosterText);
  const seatMeta = buildSeatMetadata(
    config.layoutMode,
    config.rows,
    config.cols,
    config.groupCount,
    config.seatsPerGroup
  );
  const seatCount = seatMeta.length;
  const rosterSet = new Set(roster);
  const studentSeatMap = new Map<string, SeatMetadata>();
  let seatedCount = 0;

  for (let i = 0; i < seatCount; i++) {
    const name = config.seatAssignments[i];
    if (name && rosterSet.has(name) && !studentSeatMap.has(name)) {
      studentSeatMap.set(name, seatMeta[i]);
      seatedCount++;
    }
  }

  const overflowStudents = roster.filter((name) => !studentSeatMap.has(name));
  const emptySeatCount = Math.max(0, seatCount - seatedCount);

  const conflicts: ConflictDetail[] = [];
  const conflictingSet = new Set<string>();

  for (const pair of config.keepApartPairs) {
    if (!rosterSet.has(pair.studentA) || !rosterSet.has(pair.studentB)) continue;
    const seatA = studentSeatMap.get(pair.studentA);
    const seatB = studentSeatMap.get(pair.studentB);
    if (!seatA || !seatB) continue;

    if (areSeatsConflictAdjacent(seatA, seatB, config.layoutMode)) {
      const reason =
        config.layoutMode === 'groups'
          ? `Both seated at Table ${(seatA.groupIndex ?? 0) + 1}`
          : `Too close (${seatA.shortCoord} & ${seatB.shortCoord})`;
      conflicts.push({
        pairId: pair.id,
        studentA: pair.studentA,
        studentB: pair.studentB,
        reason,
      });
      conflictingSet.add(pair.studentA);
      conflictingSet.add(pair.studentB);
    }
  }

  const activeFrontPrefs = config.frontRowStudents.filter((name) => rosterSet.has(name));
  let frontRowMet = 0;
  const frontRowMissed: string[] = [];

  for (const student of activeFrontPrefs) {
    const seat = studentSeatMap.get(student);
    if (seat && seat.isFrontRow) {
      frontRowMet++;
    } else {
      frontRowMissed.push(student);
    }
  }

  return {
    studentCount: roster.length,
    seatCount,
    seatedCount,
    emptySeatCount,
    overflowStudents,
    conflicts,
    conflictingStudents: Array.from(conflictingSet),
    frontRowTotal: activeFrontPrefs.length,
    frontRowMet,
    frontRowMissed,
  };
}

function shuffleArray<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildAdjacencyPairs(
  roster: string[],
  keepApartPairs: KeepApartPair[]
): [string, string][] {
  const set = new Set(roster);
  const active: [string, string][] = [];
  for (const pair of keepApartPairs) {
    if (pair.studentA !== pair.studentB && set.has(pair.studentA) && set.has(pair.studentB)) {
      active.push([pair.studentA, pair.studentB]);
    }
  }
  return active;
}

function scoreCandidate(
  assignments: (string | null)[],
  seatMeta: SeatMetadata[],
  layoutMode: LayoutMode,
  frontSet: Set<string>,
  activePairs: [string, string][]
): number {
  const location = new Map<string, SeatMetadata>();
  for (let i = 0; i < seatMeta.length; i++) {
    const name = assignments[i];
    if (name) location.set(name, seatMeta[i]);
  }

  let penalty = 0;

  // Heavy penalty for keep-apart violations
  for (const [a, b] of activePairs) {
    const seatA = location.get(a);
    const seatB = location.get(b);
    if (seatA && seatB && areSeatsConflictAdjacent(seatA, seatB, layoutMode)) {
      penalty += 1000;
    }
  }

  // Secondary penalty for front-row preferences missed
  for (const student of frontSet) {
    const seat = location.get(student);
    if (seat && !seat.isFrontRow) {
      penalty += 100 + seat.row * 5;
    } else if (!seat) {
      penalty += 120;
    }
  }

  return penalty;
}

/**
 * Constraint-aware randomized seating shuffle.
 * Runs multiple randomized seeds + local swap hill-climbing to satisfy
 * keep-apart pairs and front-row preferences as closely as possible.
 */
export function shuffleSeatingChart(config: SeatingConfig): (string | null)[] {
  const roster = parseRosterNames(config.rosterText);
  const seatMeta = buildSeatMetadata(
    config.layoutMode,
    config.rows,
    config.cols,
    config.groupCount,
    config.seatsPerGroup
  );
  const seatCount = seatMeta.length;
  if (seatCount === 0) return [];
  if (roster.length === 0) return Array(seatCount).fill(null);

  const rosterSet = new Set(roster);
  const frontList = config.frontRowStudents.filter((name) => rosterSet.has(name));
  const frontSet = new Set(frontList);
  const otherList = roster.filter((name) => !frontSet.has(name));
  const activePairs = buildAdjacencyPairs(roster, config.keepApartPairs);

  const frontIndices = seatMeta.filter((s) => s.isFrontRow).map((s) => s.index);
  const nonFrontIndices = seatMeta.filter((s) => !s.isFrontRow).map((s) => s.index);

  let bestAssignment: (string | null)[] = Array(seatCount).fill(null);
  let bestScore = Number.POSITIVE_INFINITY;

  const TRIALS = 180;

  for (let t = 0; t < TRIALS; t++) {
    const candidate: (string | null)[] = Array(seatCount).fill(null);

    if (t % 3 === 0) {
      // Strategy A: random fill everywhere (good diversity when front row is crowded)
      const shuffledStudents = shuffleArray(roster);
      const shuffledSeats = shuffleArray(seatMeta.map((s) => s.index));
      const limit = Math.min(shuffledStudents.length, shuffledSeats.length);
      for (let i = 0; i < limit; i++) {
        candidate[shuffledSeats[i]] = shuffledStudents[i];
      }
    } else {
      // Strategy B: prioritize placing front-row students into front seats first
      const shuffledFrontStudents = shuffleArray(frontList);
      const shuffledFrontSeats = shuffleArray(frontIndices);
      const shuffledOthers = shuffleArray(otherList);

      const usedSeats = new Set<number>();
      let frontIdx = 0;
      while (frontIdx < shuffledFrontStudents.length && frontIdx < shuffledFrontSeats.length) {
        const targetSeat = shuffledFrontSeats[frontIdx];
        candidate[targetSeat] = shuffledFrontStudents[frontIdx];
        usedSeats.add(targetSeat);
        frontIdx++;
      }

      // Overflow front-row students join the remaining pool
      const remainingStudents = shuffleArray([
        ...shuffledFrontStudents.slice(frontIdx),
        ...shuffledOthers,
      ]);

      const openFrontSeats = shuffledFrontSeats.filter((idx) => !usedSeats.has(idx));
      const openSeats = [...shuffleArray(openFrontSeats), ...shuffleArray(nonFrontIndices)];

      const limit = Math.min(remainingStudents.length, openSeats.length);
      for (let i = 0; i < limit; i++) {
        candidate[openSeats[i]] = remainingStudents[i];
      }
    }

    let currentScore = scoreCandidate(candidate, seatMeta, config.layoutMode, frontSet, activePairs);

    // Quick local repair pass: try random swaps to eliminate any remaining penalty
    if (currentScore > 0) {
      for (let step = 0; step < 60 && currentScore > 0; step++) {
        const a = Math.floor(Math.random() * seatCount);
        const b = Math.floor(Math.random() * seatCount);
        if (a === b || (candidate[a] === null && candidate[b] === null)) continue;

        const tmp = candidate[a];
        candidate[a] = candidate[b];
        candidate[b] = tmp;

        const newScore = scoreCandidate(
          candidate,
          seatMeta,
          config.layoutMode,
          frontSet,
          activePairs
        );
        if (newScore <= currentScore) {
          currentScore = newScore;
        } else {
          // revert swap
          candidate[b] = candidate[a];
          candidate[a] = tmp;
        }
      }
    }

    if (currentScore < bestScore) {
      bestScore = currentScore;
      bestAssignment = candidate;
      if (bestScore === 0 && t > 24) {
        // Still allow a few random trials so repeated shuffles feel genuinely fresh!
        break;
      }
    }
  }

  return bestAssignment;
}
