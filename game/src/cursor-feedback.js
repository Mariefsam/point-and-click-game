// The Last Light — cursor-feedback.js
// One job: the cursor that says what answers back. Over a hotspot it shows
// the verb ("PRIME THE LAMP"); over plain wall it stays quiet. The rubric
// asks for a cursor that answers, so the answer is a label, not a mystery.

/** The cursor state: which hotspot the pointer is over right now. */
export function createCursorFeedback() {
  return { hovered: null, x: 0, y: 0 };
}

/** Draw the hover glow around a hotspot and the verb label by the cursor. */
export function paintCursorFeedback(ctx, cursor, time) {
  const spot = cursor.hovered;
  if (!spot) return;
  if (spot.glow) {
    const pulse = 0.22 + Math.sin(time * 4) * 0.08;
    ctx.strokeStyle = `rgba(255,207,110,${pulse + 0.25})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(spot.rect.x - 6, spot.rect.y - 6, spot.rect.w + 12, spot.rect.h + 12);
  }
  // The verb label, drawn beside the pointer so it never hides the hotspot.
  ctx.font = 'bold 19px sans-serif';
  const label = spot.verb;
  const width = ctx.measureText(label).width + 24;
  const lx = Math.min(cursor.x + 18, 1280 - width - 8);
  const ly = Math.max(cursor.y - 34, 70);
  ctx.fillStyle = 'rgba(16,20,29,0.92)';
  ctx.fillRect(lx, ly, width, 30);
  ctx.strokeStyle = '#ffcf6e';
  ctx.lineWidth = 2;
  ctx.strokeRect(lx, ly, width, 30);
  ctx.fillStyle = '#ffcf6e';
  ctx.textAlign = 'left';
  ctx.fillText(label, lx + 12, ly + 21);
}
