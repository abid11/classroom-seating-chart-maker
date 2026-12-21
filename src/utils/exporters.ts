import type { SeatingConfig } from '../types';
import {
  buildSeatMetadata,
  evaluateConstraints,
  getGroupGridColumns,
} from './seatingEngine';

function escapeCsvCell(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return /[",\n\r]/.test(escaped) ? `"${escaped}"` : escaped;
}

export function exportChartToCSV(config: SeatingConfig): void {
  const seatMeta = buildSeatMetadata(
    config.layoutMode,
    config.rows,
    config.cols,
    config.groupCount,
    config.seatsPerGroup
  );
  const frontSet = new Set(config.frontRowStudents);

  const header =
    config.layoutMode === 'rows'
      ? ['Row', 'Column', 'Coordinate', 'Student', 'Front Row Area', 'Front Row Preference']
      : ['Table Group', 'Seat', 'Coordinate', 'Student', 'Front Row Area', 'Front Row Preference'];

  const lines: string[] = [header.map(escapeCsvCell).join(',')];

  for (let i = 0; i < seatMeta.length; i++) {
    const meta = seatMeta[i];
    const student = config.seatAssignments[i];
    const rowLabel =
      config.layoutMode === 'rows' ? String(meta.row + 1) : `Table ${(meta.groupIndex ?? 0) + 1}`;
    const colLabel =
      config.layoutMode === 'rows' ? String(meta.col + 1) : String((meta.seatInGroup ?? 0) + 1);

    const row = [
      rowLabel,
      colLabel,
      meta.shortCoord,
      student ?? 'Empty',
      meta.isFrontRow ? 'Yes' : 'No',
      student && frontSet.has(student) ? 'Preferred' : 'Standard',
    ];
    lines.push(row.map(escapeCsvCell).join(','));
  }

  const csvContent = lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug =
    config.roomTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'classroom-seating-chart';
  link.href = url;
  link.download = `${slug}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const attempt = current ? `${current} ${word}` : word;
    if (ctx.measureText(attempt).width <= maxWidth) {
      current = attempt;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    let finalLine = current;
    while (ctx.measureText(finalLine).width > maxWidth && finalLine.length > 3) {
      finalLine = `${finalLine.slice(0, -2)}…`;
    }
    lines.push(finalLine);
  }
  return lines;
}

export function renderChartToCanvas(config: SeatingConfig): HTMLCanvasElement {
  const scale = 2;
  const paddingX = 56;
  const paddingTop = 48;
  const headerHeight = 86;
  const frontBarHeight = 44;
  const footerHeight = 44;
  const report = evaluateConstraints(config);
  const frontSet = new Set(config.frontRowStudents);
  const seatMeta = buildSeatMetadata(
    config.layoutMode,
    config.rows,
    config.cols,
    config.groupCount,
    config.seatsPerGroup
  );

  let logicalWidth = 1200;
  let bodyHeight = 480;

  if (config.layoutMode === 'rows') {
    const gap = 14;
    const seatW = 152;
    const seatH = 84;
    const gridW = config.cols * seatW + (config.cols - 1) * gap;
    logicalWidth = Math.max(960, gridW + paddingX * 2);
    bodyHeight = config.rows * seatH + (config.rows - 1) * gap;
  } else {
    const groupCols = getGroupGridColumns(config.groupCount);
    const groupRows = Math.ceil(config.groupCount / groupCols);
    const seatW = 132;
    const seatH = 68;
    const innerGap = 10;
    const groupPad = 16;
    const groupTitleH = 30;
    const innerCols = config.seatsPerGroup <= 2 ? config.seatsPerGroup : 2;
    const innerRows = Math.ceil(config.seatsPerGroup / innerCols);
    const groupW = groupPad * 2 + innerCols * seatW + (innerCols - 1) * innerGap;
    const groupH = groupPad * 2 + groupTitleH + innerRows * seatH + (innerRows - 1) * innerGap;
    const groupGap = 24;
    const totalGridW = groupCols * groupW + (groupCols - 1) * groupGap;
    logicalWidth = Math.max(980, totalGridW + paddingX * 2);
    bodyHeight = groupRows * groupH + (groupRows - 1) * groupGap;
  }

  const logicalHeight =
    paddingTop + headerHeight + 24 + frontBarHeight + 24 + bodyHeight + 32 + footerHeight;

  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * scale;
  canvas.height = logicalHeight * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  // Clean crisp background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);

  // Header
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 28px "Bricolage Grotesque", "DM Sans", system-ui, sans-serif';
  ctx.textBaseline = 'top';
  const titleText = config.roomTitle.trim() || 'Classroom Seating Chart';
  ctx.fillText(titleText, paddingX, paddingTop);

  const dateLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const modeLabel =
    config.layoutMode === 'rows'
      ? `${config.rows} rows × ${config.cols} columns`
      : `${config.groupCount} table groups × ${config.seatsPerGroup} seats`;
  const summaryLine = `${report.studentCount} students · ${report.seatCount} seats · ${report.emptySeatCount} empty · ${modeLabel} · ${dateLabel}`;

  ctx.fillStyle = '#475569';
  ctx.font = '400 14px "DM Sans", system-ui, sans-serif';
  ctx.fillText(summaryLine, paddingX, paddingTop + 42);

  // Hairline divider
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(paddingX, paddingTop + headerHeight - 8);
  ctx.lineTo(logicalWidth - paddingX, paddingTop + headerHeight - 8);
  ctx.stroke();

  // Front of room indicator
  const frontY = paddingTop + headerHeight + 16;
  const frontW = logicalWidth - paddingX * 2;
  drawRoundedRect(ctx, paddingX, frontY, frontW, frontBarHeight, 8);
  ctx.fillStyle = '#f1f5f9';
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = '600 13px "DM Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Front of Classroom  —  Teacher Desk & Whiteboard', logicalWidth / 2, frontY + frontBarHeight / 2);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const gridTop = frontY + frontBarHeight + 24;

  const drawSeatCard = (
    x: number,
    y: number,
    w: number,
    h: number,
    coord: string,
    student: string | null,
    isFrontPref: boolean
  ) => {
    drawRoundedRect(ctx, x, y, w, h, 8);
    if (student) {
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = isFrontPref ? '#1e40af' : '#cbd5e1';
      ctx.lineWidth = isFrontPref ? 1.5 : 1;
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(coord, x + 12, y + 10);

      if (isFrontPref) {
        ctx.fillStyle = '#1e40af';
        ctx.font = '600 10px "DM Sans", system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('Front', x + w - 12, y + 11);
        ctx.textAlign = 'left';
      }

      ctx.fillStyle = '#0f172a';
      ctx.font = '600 14px "DM Sans", system-ui, sans-serif';
      const lines = wrapTextLines(ctx, student, w - 24, 2);
      lines.forEach((line, idx) => {
        ctx.fillText(line, x + 12, y + 32 + idx * 18);
      });
    } else {
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(coord, x + 12, y + 10);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 13px "DM Sans", system-ui, sans-serif';
      ctx.fillText('Empty seat', x + 12, y + h / 2 - 2);
    }
  };

  if (config.layoutMode === 'rows') {
    const gap = 14;
    const seatW = 152;
    const seatH = 84;
    const gridW = config.cols * seatW + (config.cols - 1) * gap;
    const startX = (logicalWidth - gridW) / 2;

    for (const meta of seatMeta) {
      const x = startX + meta.col * (seatW + gap);
      const y = gridTop + meta.row * (seatH + gap);
      const student = config.seatAssignments[meta.index] ?? null;
      drawSeatCard(x, y, seatW, seatH, meta.shortCoord, student, !!student && frontSet.has(student));
    }
  } else {
    const groupCols = getGroupGridColumns(config.groupCount);
    const seatW = 132;
    const seatH = 68;
    const innerGap = 10;
    const groupPad = 16;
    const groupTitleH = 30;
    const innerCols = config.seatsPerGroup <= 2 ? config.seatsPerGroup : 2;
    const innerRows = Math.ceil(config.seatsPerGroup / innerCols);
    const groupW = groupPad * 2 + innerCols * seatW + (innerCols - 1) * innerGap;
    const groupH = groupPad * 2 + groupTitleH + innerRows * seatH + (innerRows - 1) * innerGap;
    const groupGap = 24;
    const totalGridW = groupCols * groupW + (groupCols - 1) * groupGap;
    const startX = (logicalWidth - totalGridW) / 2;

    for (let g = 0; g < config.groupCount; g++) {
      const gRow = Math.floor(g / groupCols);
      const gCol = g % groupCols;
      const gx = startX + gCol * (groupW + groupGap);
      const gy = gridTop + gRow * (groupH + groupGap);

      drawRoundedRect(ctx, gx, gy, groupW, groupH, 12);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#334155';
      ctx.font = '600 13px "DM Sans", system-ui, sans-serif';
      ctx.fillText(`Table ${g + 1}${gRow === 0 ? ' · Front' : ''}`, gx + groupPad, gy + groupPad);

      const groupSeats = seatMeta.filter((s) => s.groupIndex === g);
      groupSeats.forEach((meta, idx) => {
        const sRow = Math.floor(idx / innerCols);
        const sCol = idx % innerCols;
        const sx = gx + groupPad + sCol * (seatW + innerGap);
        const sy = gy + groupPad + groupTitleH + sRow * (seatH + innerGap);
        const student = config.seatAssignments[meta.index] ?? null;
        drawSeatCard(sx, sy, seatW, seatH, `S${idx + 1}`, student, !!student && frontSet.has(student));
      });
    }
  }

  // Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 12px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Created with SeatPlan — Free Printable Classroom Seating Chart Maker', paddingX, logicalHeight - footerHeight + 12);

  return canvas;
}

export function downloadChartPNG(config: SeatingConfig): void {
  const canvas = renderChartToCanvas(config);
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const slug =
    config.roomTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'classroom-seating-chart';
  link.href = url;
  link.download = `${slug}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function copyChartImageToClipboard(
  config: SeatingConfig
): Promise<'copied' | 'unsupported'> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    typeof navigator.clipboard.write !== 'function' ||
    typeof ClipboardItem === 'undefined'
  ) {
    return 'unsupported';
  }

  const canvas = renderChartToCanvas(config);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return 'unsupported';

  try {
    const item = new ClipboardItem({ 'image/png': blob });
    await navigator.clipboard.write([item]);
    return 'copied';
  } catch {
    return 'unsupported';
  }
}
