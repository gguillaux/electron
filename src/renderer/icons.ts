import type { ViewId } from '../shared/ipc';

const SVG_NS = 'http://www.w3.org/2000/svg';

type SvgElementSpec = {
  tag: 'path' | 'circle' | 'rect' | 'line' | 'polyline' | 'polygon' | 'ellipse';
  attrs: Record<string, string>;
};

export type UiIconName =
  | 'sun'
  | 'moon'
  | 'panelLeft'
  | 'search'
  | 'terminal'
  | 'shield'
  | 'layers'
  | 'sparkles'
  | 'arrowRight'
  | 'activity';

const VIEW_ICON_SPECS: Record<ViewId, readonly SvgElementSpec[]> = {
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

const UI_ICON_SPECS: Record<UiIconName, readonly SvgElementSpec[]> = {
  sun: [
    { tag: 'circle', attrs: { cx: '12', cy: '12', r: '4' } },
    { tag: 'path', attrs: { d: 'M12 2v2' } },
    { tag: 'path', attrs: { d: 'M12 20v2' } },
    { tag: 'path', attrs: { d: 'm4.93 4.93 1.41 1.41' } },
    { tag: 'path', attrs: { d: 'm17.66 17.66 1.41 1.41' } },
    { tag: 'path', attrs: { d: 'M2 12h2' } },
    { tag: 'path', attrs: { d: 'M20 12h2' } },
    { tag: 'path', attrs: { d: 'm6.34 17.66-1.41 1.41' } },
    { tag: 'path', attrs: { d: 'm19.07 4.93-1.41 1.41' } },
  ],
  moon: [
    {
      tag: 'path',
      attrs: { d: 'M12 3a6.5 6.5 0 0 0 9 9 9 9 0 1 1-9-9Z' },
    },
  ],
  panelLeft: [
    { tag: 'rect', attrs: { x: '3', y: '3', width: '18', height: '18', rx: '2' } },
    { tag: 'line', attrs: { x1: '9', y1: '3', x2: '9', y2: '21' } },
  ],
  search: VIEW_ICON_SPECS.search,
  terminal: [
    { tag: 'polyline', attrs: { points: '4 17 10 11 4 5' } },
    { tag: 'line', attrs: { x1: '12', y1: '19', x2: '20', y2: '19' } },
  ],
  shield: [
    {
      tag: 'path',
      attrs: { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z' },
    },
    { tag: 'path', attrs: { d: 'm9 12 2 2 4-4' } },
  ],
  layers: [
    { tag: 'polygon', attrs: { points: '12 2 2 7 12 12 22 7 12 2' } },
    { tag: 'polyline', attrs: { points: '2 17 12 22 22 17' } },
    { tag: 'polyline', attrs: { points: '2 12 12 17 22 12' } },
  ],
  sparkles: [
    {
      tag: 'path',
      attrs: {
        d: 'M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3Z',
      },
    },
  ],
  arrowRight: [
    { tag: 'line', attrs: { x1: '5', y1: '12', x2: '19', y2: '12' } },
    { tag: 'polyline', attrs: { points: '12 5 19 12 12 19' } },
  ],
  activity: [{ tag: 'polyline', attrs: { points: '22 12 18 12 15 21 9 3 6 12 2 12' } }],
};

function buildSvg(
  doc: Document,
  specs: readonly SvgElementSpec[],
  size: number,
  className: string,
): SVGSVGElement {
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.85');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add(className);

  for (const spec of specs) {
    const el = doc.createElementNS(SVG_NS, spec.tag);
    for (const [key, value] of Object.entries(spec.attrs)) {
      el.setAttribute(key, value);
    }
    svg.appendChild(el);
  }

  return svg;
}

export function createIconElement(doc: Document, viewId: ViewId, size = 22): SVGSVGElement {
  return buildSvg(doc, VIEW_ICON_SPECS[viewId], size, 'nav-icon');
}

export function createUiIcon(doc: Document, name: UiIconName, size = 18): SVGSVGElement {
  return buildSvg(doc, UI_ICON_SPECS[name], size, 'ui-icon');
}
