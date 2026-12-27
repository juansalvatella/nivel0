export type Point = { x: number; y: number };
export type Box = { left: number; top: number; right: number; bottom: number };

const PAD = 5;

function inflate(box: Box, pad = PAD): Box {
  return { left: box.left - pad, top: box.top - pad, right: box.right + pad, bottom: box.bottom + pad };
}

function inside(point: Point, box: Box) {
  return point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom;
}

function orient(a: Point, b: Point, c: Point) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function segmentsCross(a: Point, b: Point, c: Point, d: Point) {
  const o1 = orient(a, b, c);
  const o2 = orient(a, b, d);
  const o3 = orient(c, d, a);
  const o4 = orient(c, d, b);
  return o1 * o2 < 0 && o3 * o4 < 0;
}

export function segmentHitsBox(a: Point, b: Point, box: Box) {
  const r = inflate(box);
  if (inside(a, r) || inside(b, r)) return true;
  const tl = { x: r.left, y: r.top };
  const tr = { x: r.right, y: r.top };
  const br = { x: r.right, y: r.bottom };
  const bl = { x: r.left, y: r.bottom };
  return (
    segmentsCross(a, b, tl, tr) ||
    segmentsCross(a, b, tr, br) ||
    segmentsCross(a, b, br, bl) ||
    segmentsCross(a, b, bl, tl)
  );
}

export function pathHits(points: Point[], boxes: Box[]) {
  for (let i = 0; i < points.length - 1; i += 1) {
    if (points[i].x === points[i + 1].x && points[i].y === points[i + 1].y) continue;
    for (const box of boxes) {
      if (segmentHitsBox(points[i], points[i + 1], box)) return true;
    }
  }
  return false;
}

function unique(values: number[]) {
  return [...new Set(values.map((value) => Math.round(value * 10) / 10))];
}

function channels(boxes: Box[], boardWidth: number) {
  const xs = [8, Math.max(8, boardWidth - 8)];
  const edges = boxes.flatMap((box) => [box.left - PAD, box.right + PAD]).sort((a, b) => a - b);
  for (let i = 0; i < edges.length - 1; i += 1) {
    if (edges[i + 1] - edges[i] >= 12) xs.push((edges[i] + edges[i + 1]) / 2);
  }
  return unique(xs).filter((x) => x >= 4 && x <= boardWidth - 4);
}

function corridors(boxes: Box[], start: Point, end: Point) {
  const ys = [start.y, end.y, (start.y + end.y) / 2];
  if (boxes.length) {
    ys.push(Math.min(...boxes.map((box) => box.top)) - 16);
    ys.push(Math.max(...boxes.map((box) => box.bottom)) + 16);
  }
  const edges = boxes.flatMap((box) => [box.top - PAD, box.bottom + PAD]).sort((a, b) => a - b);
  for (let i = 0; i < edges.length - 1; i += 1) {
    if (edges[i + 1] - edges[i] >= 10) ys.push((edges[i] + edges[i + 1]) / 2);
  }
  return unique(ys);
}

function length(points: Point[]) {
  let total = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    total += Math.abs(points[i + 1].x - points[i].x) + Math.abs(points[i + 1].y - points[i].y);
  }
  return total;
}

export function routeConnector(start: Point, end: Point, boxes: Box[], boardWidth: number): Point[] {
  const candidates: Point[][] = [
    [start, end],
    [start, { x: start.x, y: end.y }, end],
    [start, { x: end.x, y: start.y }, end],
  ];
  const midY = (start.y + end.y) / 2;
  candidates.push([start, { x: start.x, y: midY }, { x: end.x, y: midY }, end]);

  for (const x of channels(boxes, boardWidth)) {
    for (const y1 of corridors(boxes, start, end)) {
      for (const y2 of corridors(boxes, start, end)) {
        candidates.push([
          start,
          { x: start.x, y: y1 },
          { x, y: y1 },
          { x, y: y2 },
          { x: end.x, y: y2 },
          end,
        ]);
      }
    }
  }

  const clear = candidates
    .filter((path) => !pathHits(path, boxes))
    .sort((a, b) => length(a) - length(b));
  if (clear[0]) return clear[0];

  const below = (boxes.length ? Math.max(...boxes.map((box) => box.bottom)) : Math.max(start.y, end.y)) + 18;
  const side = boardWidth - 8;
  const fallback = [start, { x: start.x, y: below }, { x: end.x, y: below }, end];
  if (!pathHits(fallback, boxes)) return fallback;
  return [start, { x: side, y: start.y }, { x: side, y: below }, { x: end.x, y: below }, end];
}

export function pathD(points: Point[]) {
  return points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
}
