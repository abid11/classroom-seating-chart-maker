export interface FaqItem {
  question: string;
  answer: string;
}

export interface PageMeta {
  title: string;
  description: string;
}

export const SITE_EMAIL = 'm.huzaifa1abid@gmail.com';
export const SITE_NAME = 'SeatPlan';

export const PAGE_META: Record<'home' | 'blog' | 'about' | 'privacy' | 'contact', PageMeta> = {
  home: {
    title: 'Classroom Seating Chart Maker — Free Printable Charts',
    description:
      'Free classroom seating chart maker and seating chart generator for teachers. Build rows or table groups, keep pairs apart, mark front-row seats, print cleanly, or export PNG and CSV.',
  },
  blog: {
    title: 'Teacher Seating Guides & Classroom Blog — SeatPlan',
    description:
      'Practical classroom seating chart guides for teachers covering rows vs table groups, dignified front-row accommodations, and fair keep-apart shuffling rules.',
  },
  about: {
    title: 'About SeatPlan — Free Classroom Seating Chart Maker',
    description:
      'Learn why we built SeatPlan as a fast, privacy-first, zero-login classroom seating chart generator that keeps student names entirely inside your browser.',
  },
  privacy: {
    title: 'Privacy Policy & Cookies — SeatPlan',
    description:
      'Read SeatPlan’s privacy policy covering client-side student data handling, local storage, cookies, third-party Google AdSense cookies, and how to opt out.',
  },
  contact: {
    title: 'Contact Us — SeatPlan Classroom Seating Chart Maker',
    description:
      'Get in touch with SeatPlan for feedback, feature requests, bug reports, or classroom layout suggestions via email at m.huzaifa1abid@gmail.com.',
  },
};

export const HOW_TO_STEPS = [
  {
    number: '01',
    title: 'Paste your student roster',
    body: 'Drop one student name per line straight from your gradebook or spreadsheet. SeatPlan counts students automatically and updates the room layout live without creating an account.',
  },
  {
    number: '02',
    title: 'Choose rows or table groups',
    body: 'Switch between classic Rows & Columns for lectures and exams, or Table Groups for collaborative pods. Adjust counts with one click and spot empty seats immediately.',
  },
  {
    number: '03',
    title: 'Add seating rules before shuffling',
    body: 'Mark students who need front-row seating and pair up any names that should stay apart. Hit Shuffle & Apply Rules to generate a fair layout that honors every constraint possible.',
  },
  {
    number: '04',
    title: 'Fine-tune, print, or export',
    body: 'Drag and drop any desk to swap seats—or click two desks on touchscreens and keyboards. Print a spotless chart with one click, copy it as an image, or download PNG and CSV files.',
  },
];

export const ARRANGEMENT_PATTERNS = [
  {
    title: 'Rows & Columns',
    bestFor: 'Direct instruction, exams, and quiet reset weeks',
    description:
      'Keeps every student facing the whiteboard and projector with predictable aisles. Easy for substitute teachers to take attendance quickly and verify empty seats at a glance.',
    recommendedConfig: '5 × 6 grid · 30 seats',
  },
  {
    title: 'Four-Seat Table Groups',
    bestFor: 'Lab discussions, peer feedback, and project units',
    description:
      'Creates natural learning pods where four students share materials and ideas. Our keep-apart solver places separated students at entirely different tables whenever capacity allows.',
    recommendedConfig: '6 groups × 4 seats · 24 seats',
  },
  {
    title: 'Front-Row Priority Zones',
    bestFor: 'Vision, hearing, and focus accommodations',
    description:
      'Flags preferred seats silently while shuffling the rest of the roster naturally around them. Printed charts stay clean and discreet—without highlighting student notes on the wall.',
    recommendedConfig: 'Row 1 or frontmost tables',
  },
  {
    title: 'Buffer & Empty Seats',
    bestFor: 'Extra breathing room or flexible late-transfer desks',
    description:
      'When your room has more desks than students, open seats remain clearly labeled as Empty so you can leave quiet margins beside walkways or seat a transfer student without rebuilding the chart.',
    recommendedConfig: '2–6 open buffer desks',
  },
];

export const HOME_FAQ: FaqItem[] = [
  {
    question: 'Is this classroom seating chart maker really free with no sign-up?',
    answer:
      'Yes. SeatPlan is completely free with no account, login, email gate, or subscription required. Open the page, paste your roster, and export a printable chart right away.',
  },
  {
    question: 'Are my students’ names sent to any server or stored online?',
    answer:
      'Never. This seating chart generator runs 100% client-side inside your browser. Your student names, room title, front-row selections, and keep-apart pairs stay on your own device and are never uploaded anywhere.',
  },
  {
    question: 'How does the keep-apart pair rule work?',
    answer:
      'In Rows & Columns mode, the shuffle solver checks horizontal, vertical, and diagonal neighbors so keep-apart pairs are not placed side by side or diagonally across a desk corner. In Table Groups mode, separated pairs are assigned to different table clusters. If a layout is mathematically too tight to separate everyone, SeatPlan warns you clearly below the chart.',
  },
  {
    question: 'Can I swap seats on a tablet, phone, or keyboard without dragging?',
    answer:
      'Yes. Alongside drag-and-drop, every seat supports click-to-swap: click or press Enter on the first seat to select it, then click or press Enter on any second seat (including an empty seat) to swap them instantly. Press Escape to cancel.',
  },
  {
    question: 'Will printing hide the menus, controls, and website footer?',
    answer:
      'Yes. Clicking Print Chart triggers a custom landscape print stylesheet designed for standard Letter and A4 paper. Headers, buttons, roster inputs, blog guides, and cookie notices are hidden automatically so only your clean chart prints.',
  },
  {
    question: 'What is the difference between Copy Image, Download PNG, and Download CSV?',
    answer:
      'Download PNG saves a crisp high-resolution chart image ready for slide decks or school portals. Copy Image puts that same chart directly on your clipboard so you can paste it into emails, Docs, or Slides. Download CSV creates a spreadsheet file listing every seat coordinate and student name.',
  },
];
