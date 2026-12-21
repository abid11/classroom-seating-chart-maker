import type { SeatingConfig } from '../types';

export const SAMPLE_ROOM_TITLE = 'Room 204 — Period 2 Science';

export const SAMPLE_STUDENTS: string[] = [
  'Maya Lin',
  'Noah Patel',
  'Sofia Ramirez',
  'Liam O’Connor',
  'Amara Okafor',
  'Ethan Brooks',
  'Chloe Kim',
  'Lucas Fernandez',
  'Hannah Nguyen',
  'Owen Murphy',
  'Zara Hassan',
  'Caleb Wright',
  'Priya Sharma',
  'Jackson Reed',
  'Elena Petrova',
  'Mateo Silva',
  'Avery Johnson',
  'Daniel Park',
  'Nadia Benali',
  'Benjamin Cruz',
  'Grace Chen',
  'Samuel Foster',
  'Tessa Morales',
  'Isaac Alvarez',
];

export function createSampleConfig(): SeatingConfig {
  const rows = 5;
  const cols = 6;
  const seatCount = rows * cols;
  const frontRowStudents = ['Maya Lin', 'Liam O’Connor', 'Priya Sharma', 'Daniel Park'];
  const keepApartPairs = [
    { id: 'pair-1', studentA: 'Ethan Brooks', studentB: 'Lucas Fernandez' },
    { id: 'pair-2', studentA: 'Chloe Kim', studentB: 'Avery Johnson' },
  ];

  // Build an initial neat layout that honors sample preferences
  const assignments: (string | null)[] = Array(seatCount).fill(null);
  const frontSet = new Set(frontRowStudents);
  const remaining = SAMPLE_STUDENTS.filter((name) => !frontSet.has(name));

  // Place front-row preferred students across Row 1 evenly
  assignments[0] = 'Maya Lin';
  assignments[2] = 'Liam O’Connor';
  assignments[3] = 'Priya Sharma';
  assignments[5] = 'Daniel Park';

  let cursor = 0;
  for (let i = 0; i < seatCount && cursor < remaining.length; i++) {
    if (assignments[i] !== null) continue;
    assignments[i] = remaining[cursor++];
  }

  return {
    roomTitle: SAMPLE_ROOM_TITLE,
    layoutMode: 'rows',
    rows,
    cols,
    groupCount: 6,
    seatsPerGroup: 4,
    rosterText: SAMPLE_STUDENTS.join('\n'),
    seatAssignments: assignments,
    frontRowStudents,
    keepApartPairs,
  };
}

export function createInitialConfig(): SeatingConfig {
  return createSampleConfig();
}
