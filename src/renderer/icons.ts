import type { ViewId } from '../shared/ipc';

const SVG_NS = 'http://www.w3.org/2000/svg';

type SvgElementSpec = {
  tag: 'path' | 'circle' | 'rect' | 'line' | 'polyline' | 'polygon' | 'ellipse';
  attrs: Record<string, string>;
};

const ICON_SPECS: Record<ViewId, readonly SvgElementSpec[]> = {
  home: [
    { tag: 'path', attrs: { d: 'M3 10.5 12 3l9 7.5' } },
    { tag: 'path', attrs: { d: 'M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5' } },
    { tag: 'path', attrs: { d: 'M9.5 21v-6h5v6' } },
  ],
  download: [
    { tag: 'path', attrs: { d: 'M12 3v12' } },
    { tag: 'polyline', attrs: { points: '7 10 12 15 17 10' } },
    { tag: 'path', attrs: { d: 'M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2' } },
  ],
  money: [
    { tag: 'rect', attrs: { x: '2', y: '6', width: '20', height: '12', rx: '2' } },
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '3' } },
    { tag: 'path', attrs: { d: 'M6 12h.01M18 12h.01' } },
  ],
  world: [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '9' } },
    { tag: 'path', attrs: { d: 'M3 12h18' } },
    { tag: 'path', attrs: { d: 'M12 3a14 14 0 0 1 0 18' } },
    { tag: 'path', attrs: { d: 'M12 3a14 14 0 0 0 0 18' } },
  ],
  barchart: [
    { tag: 'path', attrs: { d: 'M4 20h16' } },
    { tag: 'rect', attrs: { x: '5', y: '11', width: '3.5', height: '9', rx: '0.75' } },
    { tag: 'rect', attrs: { x: '10.25', y: '5', width: '3.5', height: '15', rx: '0.75' } },
    { tag: 'rect', attrs: { x: '15.5', y: '8', width: '3.5', height: '12', rx: '0.75' } },
  ],
  list: [
    { tag: 'line', attrs: { x1: '9', y1: '6', x2: '20', y2: '6' } },
    { tag: 'line', attrs: { x1: '9', y1: '12', x2: '20', y2: '12' } },
    { tag: 'line', attrs: { x1: '9', y1: '18', x2: '20', y2: '18' } },
    { tag: 'circle', attrs: { cx: '4.5', cy: '6', r: '1.2' } },
    { tag: 'circle', attrs: { cx: '4.5', cy: '12', r: '1.2' } },
    { tag: 'circle', attrs: { cx: '4.5', cy: '18', r: '1.2' } },
  ],
  database: [
    { tag: 'ellipse', attrs: { cx: '12', cy: '5.5', rx: '8', ry: '3' } },
    { tag: 'path', attrs: { d: 'M4 5.5v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6' } },
    { tag: 'path', attrs: { d: 'M4 11.5v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6' } },
  ],
  search: [
    { tag: 'circle', attrs: { cx: '11', cy: '11', r: '7' } },
    { tag: 'line', attrs: { x1: '20', y1: '20', x2: '16.1', y2: '16.1' } },
  ],
  plane: [
    { tag: 'polygon', attrs: { points: '22 2 15 22 11 13 2 9 22 2' } },
    { tag: 'line', attrs: { x1: '22', y1: '2', x2: '11', y2: '13' } },
  ],
  code: [
    { tag: 'polyline', attrs: { points: '8 6 2 12 8 18' } },
    { tag: 'polyline', attrs: { points: '16 6 22 12 16 18' } },
    { tag: 'line', attrs: { x1: '14', y1: '4', x2: '10', y2: '20' } },
  ],
  agent: [
    { tag: 'path', attrs: { d: 'M12 3a4 4 0 0 0-4 4v2h8V7a4 4 0 0 0-4-4Z' } },
    { tag: 'path', attrs: { d: 'M3 11h18' } },
    { tag: 'circle', attrs: { cx: '8.5', cy: '15.5', r: '2.5' } },
    { tag: 'circle', attrs: { cx: '15.5', cy: '15.5', r: '2.5' } },
    { tag: 'line', attrs: { x1: '11', y1: '15.5', x2: '13', y2: '15.5' } },
  ],
};

export function createIconElement(doc: Document, viewId: ViewId): SVGSVGElement {
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '26');
  svg.setAttribute('height', '26');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('nav-icon');

  for (const spec of ICON_SPECS[viewId]) {
    const el = doc.createElementNS(SVG_NS, spec.tag);
    for (const [key, value] of Object.entries(spec.attrs)) {
      el.setAttribute(key, value);
    }
    svg.appendChild(el);
  }

  return svg;
}
