export type LayoutMode = 'rows' | 'groups';

export type ViewRoute = 'home' | 'blog' | 'article' | 'about' | 'privacy' | 'contact';

export interface KeepApartPair {
  id: string;
  studentA: string;
  studentB: string;
}

export interface SeatingConfig {
  roomTitle: string;
  layoutMode: LayoutMode;
  rows: number;
  cols: number;
  groupCount: number;
  seatsPerGroup: number;
  rosterText: string;
  /** Ordered array of student names matching seat indices (null = empty seat). */
  seatAssignments: (string | null)[];
  /** Set of student names that prefer the front row / front tables. */
  frontRowStudents: string[];
  keepApartPairs: KeepApartPair[];
}

export interface SeatMetadata {
  index: number;
  label: string;
  shortCoord: string;
  row: number; // 0-based visual row (used for front-row detection in both modes)
  col: number;
  groupIndex?: number; // 0-based for table groups mode
  seatInGroup?: number; // 0-based for table groups mode
  isFrontRow: boolean;
}

export interface ConflictDetail {
  pairId: string;
  studentA: string;
  studentB: string;
  reason: string;
}

export interface ConstraintReport {
  studentCount: number;
  seatCount: number;
  seatedCount: number;
  emptySeatCount: number;
  overflowStudents: string[];
  conflicts: ConflictDetail[];
  conflictingStudents: string[];
  frontRowTotal: number;
  frontRowMet: number;
  frontRowMissed: string[];
}

export interface BlogArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    title: string;
    body: string;
  };
}

export interface BlogArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: string;
  publishedDate: string;
  readTime: string;
  author: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  sections: BlogArticleSection[];
  takeaways: string[];
}

export type CookieConsentValue = 'accepted' | 'declined' | null;
