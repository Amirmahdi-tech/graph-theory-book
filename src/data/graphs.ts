import type { GraphSpec } from '../types/graph';

function circleNodes(
  ids: string[],
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  r3d: number,
  y3d = 0
) {
  return ids.map((id, i) => {
    const a = (2 * Math.PI * i) / ids.length - Math.PI / 2;
    return {
      id,
      label: id,
      x2d: Math.round(cx + Math.cos(a) * rx),
      y2d: Math.round(cy + Math.sin(a) * ry),
      x3d: Number((Math.cos(a) * r3d).toFixed(2)),
      y3d,
      z3d: Number((Math.sin(a) * r3d).toFixed(2)),
    };
  });
}

// 1. Cover: Petersen Graph in 3D
const petersenOuter = circleNodes(['1', '2', '3', '4', '5'], 180, 110, 82, 82, 2.2, 0.75);
const petersenInner = circleNodes(['6', '7', '8', '9', '10'], 180, 110, 40, 40, 1.15, -0.55).map((n) => ({
  ...n,
  group: 'gold' as const,
}));

export const PETERSEN_GRAPH: GraphSpec = {
  id: 'petersen-cover',
  title: 'گراف پترسن (نماد کتاب)',
  subtitle: '۱۰ رأس، ۱۵ یال، $3$-منتظم، بدون دور ۳ و ۴ (دور کوتاه $= 5$)',
  nodes: [...petersenOuter, ...petersenInner],
  edges: [
    { id: 'po1', u: '1', v: '2', style: 'lapis' },
    { id: 'po2', u: '2', v: '3', style: 'lapis' },
    { id: 'po3', u: '3', v: '4', style: 'lapis' },
    { id: 'po4', u: '4', v: '5', style: 'lapis' },
    { id: 'po5', u: '5', v: '1', style: 'lapis' },
    { id: 'ps1', u: '1', v: '6', style: 'teal' },
    { id: 'ps2', u: '2', v: '7', style: 'teal' },
    { id: 'ps3', u: '3', v: '8', style: 'teal' },
    { id: 'ps4', u: '4', v: '9', style: 'teal' },
    { id: 'ps5', u: '5', v: '10', style: 'teal' },
    { id: 'pi1', u: '6', v: '8', style: 'gold' },
    { id: 'pi2', u: '8', v: '10', style: 'gold' },
    { id: 'pi3', u: '10', v: '7', style: 'gold' },
    { id: 'pi4', u: '7', v: '9', style: 'gold' },
    { id: 'pi5', u: '9', v: '6', style: 'gold' },
  ],
  steps: [
    {
      title: 'نمای کامل گراف پترسن',
      caption: 'پنج‌ضلعی بیرونی (لاجوردی) + پنج‌پر درونی (طلایی) در دو ارتفاع متفاوت.',
    },
    {
      title: 'وجود دور فرد (طول ۵) $\\leftarrow$ نادوبخشی بودن',
      caption: 'دور پنج‌ضلعی بیرونی طول ۵ دارد؛ پس پترسن نمی‌تواند دوبخشی باشد!',
      activeNodes: ['1', '2', '3', '4', '5'],
      activeEdges: ['po1', 'po2', 'po3', 'po4', 'po5'],
      pulseEdges: ['po1', 'po2', 'po3', 'po4', 'po5'],
    },
  ],
};

// 2. Lecture 01 Fig 1: Multigraph with loops (i, j) and multiple edges (e, f)
export const LECTURE01_MULTIGRAPH: GraphSpec = {
  id: 'lec01-multigraph',
  title: 'شکل ۱ جزوه‌ی ۱ · گراف چندگانه با طوقه و یال موازی',
  subtitle: '$V=\\{u,v,w,x,y\\}$، دو طوقه‌ی $i$ و $j$، و دو یال چندگانه‌ی $e$ و $f$',
  nodes: [
    { id: 'u', label: 'u', x2d: 110, y2d: 55, x3d: -1.3, y3d: 0.9, z3d: -0.7, group: 'lapis' },
    { id: 'v', label: 'v', x2d: 250, y2d: 55, x3d: 1.3, y3d: 0.9, z3d: -0.7, group: 'lapis' },
    { id: 'x', label: 'x', x2d: 100, y2d: 160, x3d: -1.4, y3d: -0.5, z3d: 0.9, group: 'teal' },
    { id: 'y', label: 'y', x2d: 260, y2d: 160, x3d: 1.4, y3d: -0.5, z3d: 0.9, group: 'teal' },
    { id: 'w', label: 'w', x2d: 180, y2d: 192, x3d: 0, y3d: -1.0, z3d: 1.6, group: 'gold' },
  ],
  edges: [
    { id: 'e', u: 'u', v: 'v', label: 'e', curve: -0.42, style: 'lapis' },
    { id: 'f', u: 'u', v: 'v', label: 'f', curve: 0.42, style: 'lapis' },
    { id: 'g', u: 'u', v: 'x', label: 'g' },
    { id: 'h', u: 'v', v: 'y', label: 'h' },
    { id: 'k', u: 'v', v: 'x', label: 'k' },
    { id: 'l', u: 'u', v: 'y', label: 'l' },
    { id: 'm', u: 'w', v: 'y', label: 'm' },
    { id: 'n', u: 'x', v: 'w', label: 'n' },
    { id: 'i', u: 'v', v: 'v', label: 'i', isLoop: true, loopAngle: -0.5, style: 'clay' },
    { id: 'j', u: 'u', v: 'u', label: 'j', isLoop: true, loopAngle: -2.6, style: 'clay' },
  ],
  steps: [
    {
      title: 'گراف کامل با طوقه و یال چندگانه',
      caption: 'طوقه‌های $i$ و $j$ به یک رأس برمی‌گردند (سفالی)؛ یال‌های $e$ و $f$ بین زوجِ یکسان $\\{u,v\\}$ هستند.',
    },
    {
      title: 'حذف طوقه‌ها و یال‌های تکراری $\\leftarrow$ گراف ساده‌ی زمینه',
      caption: 'با حذف $i, j$ و یکی از دو یال $e, f$، گراف ساده‌ی زمینه‌ی $G$ حاصل می‌شود.',
      hiddenEdges: ['i', 'j', 'f'],
      cutFlashEdges: ['i', 'j', 'f'],
    },
  ],
};

// 3. Lecture 03 Fig 1: Isomorphic but non-equal graphs G and H
export const ISO_G: GraphSpec = {
  id: 'iso-g',
  title: 'گراف $G$ (جزوه‌ی ۳ شکل ۱)',
  subtitle: '$u$ با $w$ مجاور است',
  nodes: [
    { id: 'u', label: 'u', x2d: 100, y2d: 55, x3d: -1.3, y3d: 0.8, z3d: -0.8, group: 'lapis' },
    { id: 'v', label: 'v', x2d: 260, y2d: 55, x3d: 1.3, y3d: 0.8, z3d: -0.8, group: 'teal' },
    { id: 'w', label: 'w', x2d: 260, y2d: 165, x3d: 1.3, y3d: -0.6, z3d: 0.8, group: 'gold' },
    { id: 'x', label: 'x', x2d: 100, y2d: 165, x3d: -1.3, y3d: -0.6, z3d: 0.8, group: 'clay' },
    { id: 'z', label: 'z', x2d: 180, y2d: 110, x3d: 0, y3d: 0.4, z3d: 0, group: 'lapis' },
  ],
  edges: [
    { id: 'a', u: 'u', v: 'v' },
    { id: 'b', u: 'v', v: 'w' },
    { id: 'c', u: 'w', v: 'x' },
    { id: 'd', u: 'x', v: 'u' },
    { id: 'e', u: 'u', v: 'w', style: 'gold' },
    { id: 'f', u: 'z', v: 'v' },
    { id: 'g', u: 'z', v: 'x' },
  ],
  steps: [
    {
      title: 'گراف $G$ با یال قطری $uw$',
      caption: 'رأس $u$ در $G$ با $w$ مجاور است (درجه‌ی ۳).',
      activeEdges: ['e'],
    },
    {
      title: 'تبدیل ریخت (Morph) به ساختار $H$',
      caption: 'اگر جای برچسب‌ها جابه‌جا شود، ساختار دقیقاً یکسان می‌ماند.',
      morphPositions: {
        u: [1.3, 0.8, -0.8],
        v: [-1.3, 0.8, -0.8],
        w: [-1.3, -0.6, 0.8],
        x: [1.3, -0.6, 0.8],
        z: [0, 0.4, 0],
      },
    },
  ],
};

export const ISO_H: GraphSpec = {
  id: 'iso-h',
  title: 'گراف $H$ (ناهمسان با $G$ ولی یک‌ریخت)',
  subtitle: 'رأس‌ها همانند، اما $u$ با $w$ مجاور نیست!',
  nodes: [
    { id: 'u', label: 'u', x2d: 100, y2d: 55, x3d: -1.3, y3d: 0.8, z3d: -0.8, group: 'clay' },
    { id: 'v', label: 'v', x2d: 260, y2d: 55, x3d: 1.3, y3d: 0.8, z3d: -0.8, group: 'lapis' },
    { id: 'w', label: 'w', x2d: 180, y2d: 110, x3d: 0, y3d: 0.4, z3d: 0, group: 'teal' },
    { id: 'z', label: 'z', x2d: 260, y2d: 165, x3d: 1.3, y3d: -0.6, z3d: 0.8, group: 'gold' },
    { id: 'x', label: 'x', x2d: 100, y2d: 165, x3d: -1.3, y3d: -0.6, z3d: 0.8, group: 'lapis' },
  ],
  edges: [
    { id: 'h1', u: 'u', v: 'v' },
    { id: 'h2', u: 'v', v: 'z' },
    { id: 'h3', u: 'z', v: 'x' },
    { id: 'h4', u: 'x', v: 'u' },
    { id: 'h5', u: 'v', v: 'x', style: 'gold' },
    { id: 'h6', u: 'w', v: 'u' },
    { id: 'h7', u: 'w', v: 'z' },
  ],
  steps: [
    {
      title: 'گراف $H$: ساختار یکسان با نام‌گذاری متفاوت',
      caption: 'در $H$ دیگر $uw$ یال نیست (پس $G \\neq H$)، اما با نگاشت $f$، $G \\cong H$ برقرار است.',
      activeEdges: ['h5'],
    },
  ],
};

// Lecture 03 Fig 2: Matrix Graph H (4 vertices, 8 edges including e8 loop on v4)
export const MATRIX_GRAPH_H: GraphSpec = {
  id: 'lec03-matrix-h',
  title: 'شکل ۲ جزوه‌ی ۳ · گراف $H$ برای ماتریس مجاورت و وقوع',
  subtitle: '۴ رأس، ۳ یال موازی بین $v_1$ و $v_4$، و طوقه‌ی $e_8$ روی $v_4$',
  nodes: [
    { id: 'v1', label: 'v1', x2d: 105, y2d: 55, x3d: -1.4, y3d: 0.9, z3d: -0.7, group: 'lapis' },
    { id: 'v2', label: 'v2', x2d: 255, y2d: 55, x3d: 1.4, y3d: 0.9, z3d: -0.7, group: 'teal' },
    { id: 'v3', label: 'v3', x2d: 105, y2d: 165, x3d: -1.4, y3d: -0.6, z3d: 0.8, group: 'gold' },
    { id: 'v4', label: 'v4', x2d: 255, y2d: 165, x3d: 1.4, y3d: -0.6, z3d: 0.8, group: 'clay' },
  ],
  edges: [
    { id: 'e1', u: 'v3', v: 'v4', label: 'e1' },
    { id: 'e2', u: 'v1', v: 'v4', label: 'e2', curve: -0.45, style: 'lapis' },
    { id: 'e3', u: 'v1', v: 'v4', label: 'e3', curve: 0, style: 'lapis' },
    { id: 'e4', u: 'v1', v: 'v4', label: 'e4', curve: 0.45, style: 'lapis' },
    { id: 'e5', u: 'v1', v: 'v2', label: 'e5' },
    { id: 'e6', u: 'v1', v: 'v3', label: 'e6' },
    { id: 'e7', u: 'v2', v: 'v4', label: 'e7' },
    { id: 'e8', u: 'v4', v: 'v4', label: 'e8', isLoop: true, loopAngle: 0.6, style: 'clay' },
  ],
};

// Textbook Fig 1-6: Subgraphs (Spanning, G-v, G-{a,e,d}, G[{u,v,z}], G[{a,e,f}])
export const SUBGRAPH_FIG_1_6: GraphSpec = {
  id: 'fig-1-6-subgraphs',
  title: 'شکل ۱-۶ کتاب · انواع زیرگراف‌ها',
  subtitle: 'روی مراحل بزنید تا هر نوع زیرگراف روی گراف پایه تفکیک شود',
  nodes: [
    { id: 'w', label: 'w', x2d: 115, y2d: 50, x3d: -1.3, y3d: 0.9, z3d: -0.8 },
    { id: 'z', label: 'z', x2d: 245, y2d: 50, x3d: 1.3, y3d: 0.9, z3d: -0.8 },
    { id: 'u', label: 'u', x2d: 115, y2d: 170, x3d: -1.3, y3d: -0.6, z3d: 0.8 },
    { id: 'v', label: 'v', x2d: 245, y2d: 170, x3d: 1.3, y3d: -0.6, z3d: 0.8 },
  ],
  edges: [
    { id: 'f', u: 'w', v: 'z', label: 'f', curve: -0.4 },
    { id: 'e', u: 'w', v: 'z', label: 'e', curve: 0.4 },
    { id: 'b', u: 'w', v: 'u', label: 'b' },
    { id: 'c', u: 'w', v: 'v', label: 'c' },
    { id: 'd', u: 'z', v: 'v', label: 'd' },
    { id: 'a', u: 'u', v: 'v', label: 'a' },
  ],
  steps: [
    {
      title: '۱. گراف اصلی $G$',
      caption: 'شامل هر ۴ رأس و هر ۶ یال ($a, b, c, d, e, f$).',
    },
    {
      title: '۲. زیرگراف فراگیر $G$',
      caption: 'همه‌ی رئوس $V(G)$ حفظ شده‌اند و فقط برخی یال‌ها (مثل $b$ و $f$) حذف شده‌اند.',
      hiddenEdges: ['b', 'f'],
      cutFlashEdges: ['b', 'f'],
      edgeColors: { a: 'teal', c: 'teal', d: 'teal', e: 'teal' },
    },
    {
      title: '۳. زیرگراف القایی رأسی $G - v = G[\\{u,w,z\\}]$',
      caption: 'با حذف رأس $v$، همه‌ی یال‌های متصل به $v$ (یعنی $a, c, d$) هم خودکار حذف می‌شوند.',
      hiddenNodes: ['v'],
      hiddenEdges: ['a', 'c', 'd'],
      cutFlashNodes: ['v'],
    },
    {
      title: '۴. زیرگراف القایی رأسی $G[\\{u, v, z\\}]$',
      caption: 'رأس‌های $u, v, z$ و تمام یال‌هایی از $G$ که هر دو سرشان در $\\{u, v, z\\}$ باشد ($a$ و $d$).',
      hiddenNodes: ['w'],
      hiddenEdges: ['b', 'c', 'e', 'f'],
      activeNodes: ['u', 'v', 'z'],
      edgeColors: { a: 'gold', d: 'gold' },
    },
    {
      title: '۵. زیرگراف القایی یالی $G[\\{a, e, f\\}]$',
      caption: 'فقط یال‌های $\\{a, e, f\\}$ و دو سرِ آن‌ها انتخاب می‌شوند (پس یال‌های $b, c, d$ نمی‌آیند!).',
      hiddenEdges: ['b', 'c', 'd'],
      activeEdges: ['a', 'e', 'f'],
      edgeColors: { a: 'lapis', e: 'lapis', f: 'lapis' },
    },
  ],
};

// Textbook Fig 1-7: Walk (ueveukymw), Trail (uevfukymw), Path (uevhymw)
export const WALK_TRAIL_PATH_FIG: GraphSpec = {
  id: 'fig-1-7-walk',
  title: 'شکل ۱-۷ کتاب · گشت، گذرگاه و مسیر',
  subtitle: 'تماشای ذره‌ی نورانی و هشدار تکرار در سه‌بعدی',
  nodes: [
    { id: 'u', label: 'u', x2d: 110, y2d: 52, x3d: -1.4, y3d: 0.9, z3d: -0.8 },
    { id: 'v', label: 'v', x2d: 250, y2d: 52, x3d: 1.4, y3d: 0.9, z3d: -0.8 },
    { id: 'x', label: 'x', x2d: 90, y2d: 145, x3d: -1.7, y3d: -0.3, z3d: 0.5 },
    { id: 'y', label: 'y', x2d: 270, y2d: 145, x3d: 1.7, y3d: -0.3, z3d: 0.5 },
    { id: 'w', label: 'w', x2d: 180, y2d: 196, x3d: 0, y3d: -1.0, z3d: 1.5 },
  ],
  edges: [
    { id: 'e', u: 'u', v: 'v', label: 'e', curve: -0.4 },
    { id: 'f', u: 'u', v: 'v', label: 'f', curve: 0.4 },
    { id: 'g', u: 'u', v: 'x', label: 'g' },
    { id: 'h', u: 'v', v: 'y', label: 'h' },
    { id: 'k', u: 'u', v: 'y', label: 'k' },
    { id: 'l', u: 'v', v: 'x', label: 'l' },
    { id: 'm', u: 'w', v: 'y', label: 'm' },
    { id: 'n', u: 'x', v: 'w', label: 'n' },
  ],
  steps: [
    {
      title: '۱. گشت (Walk): $u e v e u k y m w$',
      caption: 'در گشت تکرار یال و رأس آزاد است؛ دقت کنید از یال $e$ دو بار رفت‌وآمد می‌شود (هشدار قرمز)!',
      activeEdges: ['e', 'k', 'm'],
      edgeColors: { e: 'clay', k: 'gold', m: 'gold' },
      walkSequence: [
        { nodeId: 'u' },
        { nodeId: 'v', edgeId: 'e' },
        { nodeId: 'u', edgeId: 'e', repeatWarning: 'edge' },
        { nodeId: 'y', edgeId: 'k' },
        { nodeId: 'w', edgeId: 'm' },
      ],
    },
    {
      title: '۲. گذرگاه (Trail): $u e v f u k y m w$',
      caption: 'هیچ یالی تکرار نمی‌شود (از $e$ می‌رود و از $f$ برمی‌گردد)، اما رأس $u$ دو بار دیده می‌شود!',
      activeEdges: ['e', 'f', 'k', 'm'],
      edgeColors: { e: 'gold', f: 'gold', k: 'gold', m: 'gold' },
      walkSequence: [
        { nodeId: 'u' },
        { nodeId: 'v', edgeId: 'e' },
        { nodeId: 'u', edgeId: 'f', repeatWarning: 'vertex' },
        { nodeId: 'y', edgeId: 'k' },
        { nodeId: 'w', edgeId: 'm' },
      ],
    },
    {
      title: '۳. مسیر (Path): $u e v h y m w$',
      caption: 'همه‌ی یال‌ها و همه‌ی رئوس متمایزند — هیچ تکراری رخ نمی‌دهد.',
      activeEdges: ['e', 'h', 'm'],
      edgeColors: { e: 'teal', h: 'teal', m: 'teal' },
      walkSequence: [
        { nodeId: 'u' },
        { nodeId: 'v', edgeId: 'e' },
        { nodeId: 'y', edgeId: 'h' },
        { nodeId: 'w', edgeId: 'm' },
      ],
    },
  ],
};

// Textbook Fig 1-8: Distance, Eccentricity, Radius, Diameter
export const DISTANCE_FIG_1_8: GraphSpec = {
  id: 'fig-1-8-distance',
  title: 'شکل ۱-۸ کتاب · فاصله، خروج از مرکز، شعاع و قطر',
  subtitle: 'بررسی کوتاه‌ترین مسیرها از رأس مرکزی',
  nodes: [
    { id: 'v1', label: 'v1', x2d: 36, y2d: 110, x3d: -2.8, y3d: 0, z3d: 0 },
    { id: 'v3', label: 'v3', x2d: 92, y2d: 50, x3d: -1.7, y3d: 0.9, z3d: -0.7 },
    { id: 'v2', label: 'v2', x2d: 92, y2d: 170, x3d: -1.7, y3d: -0.6, z3d: 0.7 },
    { id: 'v4', label: 'v4', x2d: 148, y2d: 110, x3d: -0.5, y3d: 0.2, z3d: 0, group: 'gold' },
    { id: 'v6', label: 'v6', x2d: 212, y2d: 110, x3d: 0.5, y3d: 0.2, z3d: 0, group: 'gold' },
    { id: 'v5', label: 'v5', x2d: 268, y2d: 50, x3d: 1.7, y3d: 0.9, z3d: -0.7 },
    { id: 'v7', label: 'v7', x2d: 268, y2d: 170, x3d: 1.7, y3d: -0.6, z3d: 0.7 },
    { id: 'v8', label: 'v8', x2d: 324, y2d: 110, x3d: 2.8, y3d: 0, z3d: 0 },
  ],
  edges: [
    { id: 'd1', u: 'v1', v: 'v3' },
    { id: 'd2', u: 'v1', v: 'v2' },
    { id: 'd3', u: 'v3', v: 'v2' },
    { id: 'd4', u: 'v3', v: 'v4' },
    { id: 'd5', u: 'v2', v: 'v4' },
    { id: 'd6', u: 'v4', v: 'v6', style: 'gold' },
    { id: 'd7', u: 'v6', v: 'v5' },
    { id: 'd8', u: 'v6', v: 'v7' },
    { id: 'd9', u: 'v5', v: 'v8' },
    { id: 'd10', u: 'v7', v: 'v8' },
  ],
  steps: [
    {
      title: 'فاصله‌ها و مرکز گراف',
      caption: 'موج فاصله از $v_4$ و $v_6$ به بقیه‌ی رئوس؛ طولانی‌ترین کوتاه‌ترین مسیر میان $v_1$ و $v_8$ است (قطر $= 5$، شعاع $= 3$).',
      activeNodes: ['v4', 'v6'],
      activeEdges: ['d6'],
      waveOriginNode: 'v4',
    },
    {
      title: 'قطر گراف: مسیر $v_1$ تا $v_8$',
      caption: 'کوتاه‌ترین مسیر از $v_1$ به $v_8$ از ۵ یال می‌گذرد.',
      activeNodes: ['v1', 'v3', 'v4', 'v6', 'v5', 'v8'],
      activeEdges: ['d1', 'd4', 'd6', 'd7', 'd9'],
      edgeColors: { d1: 'clay', d4: 'clay', d6: 'clay', d7: 'clay', d9: 'clay' },
      pulseEdges: ['d1', 'd4', 'd6', 'd7', 'd9'],
    },
  ],
};

// Special Families: K5, Q3, W4, K3,3, Complement G vs Gc
export const GRAPH_K5: GraphSpec = {
  id: 'family-k5',
  title: 'گراف کامل $K_5$',
  subtitle: 'هر دو رأس مجاورند · $4$-منتظم · ۱۰ یال',
  nodes: circleNodes(['1', '2', '3', '4', '5'], 180, 110, 78, 78, 1.9, 0.2),
  edges: [
    ['1', '2'], ['1', '3'], ['1', '4'], ['1', '5'],
    ['2', '3'], ['2', '4'], ['2', '5'],
    ['3', '4'], ['3', '5'], ['4', '5'],
  ].map(([u, v], i) => ({ id: `k5_${i}`, u, v })),
};

export const GRAPH_Q3: GraphSpec = {
  id: 'family-q3',
  title: 'گراف ۳-مکعب ($Q_3$)',
  subtitle: '۸ رأس با برچسب باینری ۳بیتی، $3$-منتظم، دوبخشی!',
  nodes: [
    { id: '000', label: '000', x2d: 120, y2d: 155, x3d: -1.1, y3d: -1.0, z3d: 1.1, group: 'lapis' },
    { id: '001', label: '001', x2d: 215, y2d: 155, x3d: 1.1, y3d: -1.0, z3d: 1.1, group: 'gold' },
    { id: '011', label: '011', x2d: 215, y2d: 75, x3d: 1.1, y3d: 1.0, z3d: 1.1, group: 'lapis' },
    { id: '010', label: '010', x2d: 120, y2d: 75, x3d: -1.1, y3d: 1.0, z3d: 1.1, group: 'gold' },
    { id: '100', label: '100', x2d: 155, y2d: 185, x3d: -1.1, y3d: -1.0, z3d: -1.1, group: 'gold' },
    { id: '101', label: '101', x2d: 250, y2d: 185, x3d: 1.1, y3d: -1.0, z3d: -1.1, group: 'lapis' },
    { id: '111', label: '111', x2d: 250, y2d: 45, x3d: 1.1, y3d: 1.0, z3d: -1.1, group: 'gold' },
    { id: '110', label: '110', x2d: 155, y2d: 45, x3d: -1.1, y3d: 1.0, z3d: -1.1, group: 'lapis' },
  ],
  edges: [
    ['000', '001'], ['001', '011'], ['011', '010'], ['010', '000'],
    ['100', '101'], ['101', '111'], ['111', '110'], ['110', '100'],
    ['000', '100'], ['001', '101'], ['011', '111'], ['010', '110'],
  ].map(([u, v], i) => ({ id: `q${i}`, u, v })),
  steps: [
    {
      title: 'مکعب واقعی در سه‌بعدی',
      caption: 'دو رأس به هم وصل‌اند اگر و فقط اگر دقیقاً در ۱ بیت اختلاف داشته باشند (دوبخشی: وزن زوج در برابر فرد).',
    },
  ],
};

export const GRAPH_K33: GraphSpec = {
  id: 'family-k33',
  title: 'گراف کامل دوبخشی $K_{3,3}$',
  subtitle: 'رئوس به دو بخش $X$ (لاجوردی) و $Y$ (طلایی) افراز شده‌اند',
  nodes: [
    { id: 'x1', label: 'x1', x2d: 95, y2d: 50, x3d: -1.6, y3d: 0.9, z3d: -1.0, group: 'lapis' },
    { id: 'x2', label: 'x2', x2d: 180, y2d: 50, x3d: 0, y3d: 0.9, z3d: -1.0, group: 'lapis' },
    { id: 'x3', label: 'x3', x2d: 265, y2d: 50, x3d: 1.6, y3d: 0.9, z3d: -1.0, group: 'lapis' },
    { id: 'y1', label: 'y1', x2d: 95, y2d: 170, x3d: -1.6, y3d: -0.7, z3d: 1.0, group: 'gold' },
    { id: 'y2', label: 'y2', x2d: 180, y2d: 170, x3d: 0, y3d: -0.7, z3d: 1.0, group: 'gold' },
    { id: 'y3', label: 'y3', x2d: 265, y2d: 170, x3d: 1.6, y3d: -0.7, z3d: 1.0, group: 'gold' },
  ],
  edges: ['x1', 'x2', 'x3'].flatMap((x) =>
    ['y1', 'y2', 'y3'].map((y) => ({ id: `${x}${y}`, u: x, v: y }))
  ),
};

export const GRAPH_W4: GraphSpec = {
  id: 'family-w4',
  title: 'گراف چرخ $W_4$ (یا $W_5$ در برخی منابع)',
  subtitle: 'دور $C_4$ به اضافه‌ی یک رأس مرکزیِ متصل به همه‌ی رئوس دور',
  nodes: [
    { id: 'c', label: 'c', x2d: 180, y2d: 110, x3d: 0, y3d: 1.3, z3d: 0, group: 'gold' },
    { id: '1', label: '1', x2d: 105, y2d: 45, x3d: -1.4, y3d: -0.3, z3d: -1.1 },
    { id: '2', label: '2', x2d: 255, y2d: 45, x3d: 1.4, y3d: -0.3, z3d: -1.1 },
    { id: '3', label: '3', x2d: 255, y2d: 175, x3d: 1.4, y3d: -0.3, z3d: 1.1 },
    { id: '4', label: '4', x2d: 105, y2d: 175, x3d: -1.4, y3d: -0.3, z3d: 1.1 },
  ],
  edges: [
    ['1', '2'], ['2', '3'], ['3', '4'], ['4', '1'],
    ['c', '1'], ['c', '2'], ['c', '3'], ['c', '4'],
  ].map(([u, v], i) => ({ id: `w${i}`, u, v })),
};

export const COMPLEMENT_C5: GraphSpec = {
  id: 'complement-c5',
  title: 'مکمل گراف $G \\leftrightarrow G^c$ (گراف خودمکمل $C_5$)',
  subtitle: 'هر یالِ موجود حذف و هر یالِ غایب اضافه می‌شود!',
  nodes: circleNodes(['1', '2', '3', '4', '5'], 180, 110, 78, 78, 1.9, 0.2),
  edges: [
    { id: 'c1', u: '1', v: '2', style: 'lapis' },
    { id: 'c2', u: '2', v: '3', style: 'lapis' },
    { id: 'c3', u: '3', v: '4', style: 'lapis' },
    { id: 'c4', u: '4', v: '5', style: 'lapis' },
    { id: 'c5', u: '5', v: '1', style: 'lapis' },
    { id: 's1', u: '1', v: '3', style: 'dashed' },
    { id: 's2', u: '3', v: '5', style: 'dashed' },
    { id: 's3', u: '5', v: '2', style: 'dashed' },
    { id: 's4', u: '2', v: '4', style: 'dashed' },
    { id: 's5', u: '4', v: '1', style: 'dashed' },
  ],
  steps: [
    {
      title: '۱. گراف $G$ (پنج‌ضلعی $C_5$)',
      caption: 'یال‌های آبی در $G$ هستند و یال‌های نقطه‌چین غایب‌اند.',
      hiddenEdges: ['s1', 's2', 's3', 's4', 's5'],
    },
    {
      title: '۲. گراف مکمل $G^c$ (پنج‌پر)',
      caption: 'یال‌های $G$ حذف و یال‌های مکمل ظاهر شدند؛ چون $C_5 \\cong C_5^c$ است، خودمکمل است!',
      hiddenEdges: ['c1', 'c2', 'c3', 'c4', 'c5'],
      cutFlashEdges: ['c1', 'c2', 'c3', 'c4', 'c5'],
      edgeColors: { s1: 'gold', s2: 'gold', s3: 'gold', s4: 'gold', s5: 'gold' },
    },
  ],
};

// Non-Bipartite C5 for puzzle
export const GRAPH_C5: GraphSpec = {
  id: 'c5-puzzle',
  title: 'دور فرد $C_5$ (غیر دوبخشی)',
  nodes: circleNodes(['1', '2', '3', '4', '5'], 180, 110, 76, 76, 1.8, 0.1),
  edges: [
    { id: 'e1', u: '1', v: '2' },
    { id: 'e2', u: '2', v: '3' },
    { id: 'e3', u: '3', v: '4' },
    { id: 'e4', u: '4', v: '5' },
    { id: 'e5', u: '5', v: '1' },
  ],
};

// Chapter 2: Fig 2-3 Cut Edges & Cut Vertices
export const FIG_2_3_CUTS: GraphSpec = {
  id: 'fig-2-3-cuts',
  title: 'شکل ۲-۳ کتاب · یال‌های برشی و رئوس برشی',
  subtitle: 'یال‌های $e_4$ و $e_5$ برشی‌اند؛ رئوس $v_2$، $v_3$ و $v_5$ رئوس برشی‌اند',
  nodes: [
    { id: 'v1', label: 'v1', x2d: 55, y2d: 165, x3d: -2.3, y3d: -0.6, z3d: 0.9 },
    { id: 'v2', label: 'v2', x2d: 130, y2d: 165, x3d: -1.1, y3d: -0.6, z3d: 0.9, group: 'clay' },
    { id: 'v3', label: 'v3', x2d: 92, y2d: 100, x3d: -1.7, y3d: 0.3, z3d: -0.2, group: 'clay' },
    { id: 'v4', label: 'v4', x2d: 92, y2d: 35, x3d: -1.7, y3d: 1.3, z3d: -0.9, group: 'gold' },
    { id: 'v5', label: 'v5', x2d: 215, y2d: 165, x3d: 0.8, y3d: -0.6, z3d: 0.9, group: 'clay' },
    { id: 'v6', label: 'v6', x2d: 295, y2d: 165, x3d: 2.2, y3d: -0.6, z3d: 0.9 },
    { id: 'v7', label: 'v7', x2d: 295, y2d: 85, x3d: 2.2, y3d: 0.6, z3d: -0.6 },
    { id: 'v8', label: 'v8', x2d: 215, y2d: 85, x3d: 0.8, y3d: 0.6, z3d: -0.6 },
  ],
  edges: [
    { id: 'e1', u: 'v1', v: 'v2', label: 'e1' },
    { id: 'e2', u: 'v2', v: 'v3', label: 'e2' },
    { id: 'e3', u: 'v1', v: 'v3', label: 'e3' },
    { id: 'e4', u: 'v3', v: 'v4', label: 'e4', style: 'clay' },
    { id: 'e5', u: 'v2', v: 'v5', label: 'e5', style: 'clay' },
    { id: 'e6', u: 'v5', v: 'v6', label: 'e6' },
    { id: 'e7', u: 'v6', v: 'v7', label: 'e7' },
    { id: 'e8', u: 'v7', v: 'v8', label: 'e8' },
    { id: 'e9', u: 'v8', v: 'v5', label: 'e9' },
  ],
  steps: [
    {
      title: 'گراف همبند اولیه $G$',
      caption: 'یال‌های $e_4$ و $e_5$ روی هیچ دوری قرار ندارند.',
      activeEdges: ['e4', 'e5'],
    },
    {
      title: 'حذف یال برشی $e_5$ $\\leftarrow$ دو مؤلفه!',
      caption: 'با قطع‌شدن $e_5$، دو تکه‌ی گراف از هم در فضا جدا می‌شوند.',
      hiddenEdges: ['e5'],
      cutFlashEdges: ['e5'],
      splitComponents: {
        v1: [-2.8, -0.6, 0.9],
        v2: [-1.6, -0.6, 0.9],
        v3: [-2.2, 0.3, -0.2],
        v4: [-2.2, 1.3, -0.9],
        v5: [1.3, -0.6, 0.9],
        v6: [2.7, -0.6, 0.9],
        v7: [2.7, 0.6, -0.6],
        v8: [1.3, 0.6, -0.6],
      },
    },
  ],
};

// Spanning tree puzzle graph (6 vertices)
export const SPANNING_PUZZLE_GRAPH: GraphSpec = {
  id: 'spanning-puzzle-6',
  title: 'گراف ۶رأسی برای ساخت درخت فراگیر',
  nodes: [
    { id: 'A', label: 'A', x2d: 75, y2d: 60, x3d: -1.8, y3d: 0.8, z3d: -0.6 },
    { id: 'B', label: 'B', x2d: 180, y2d: 40, x3d: 0, y3d: 1.1, z3d: -0.9 },
    { id: 'C', label: 'C', x2d: 285, y2d: 60, x3d: 1.8, y3d: 0.8, z3d: -0.6 },
    { id: 'D', label: 'D', x2d: 75, y2d: 165, x3d: -1.8, y3d: -0.6, z3d: 0.8 },
    { id: 'E', label: 'E', x2d: 180, y2d: 180, x3d: 0, y3d: -0.8, z3d: 1.0 },
    { id: 'F', label: 'F', x2d: 285, y2d: 165, x3d: 1.8, y3d: -0.6, z3d: 0.8 },
  ],
  edges: [
    { id: 'AB', u: 'A', v: 'B' },
    { id: 'BC', u: 'B', v: 'C' },
    { id: 'AD', u: 'A', v: 'D' },
    { id: 'BD', u: 'B', v: 'D' },
    { id: 'BE', u: 'B', v: 'E' },
    { id: 'DE', u: 'D', v: 'E' },
    { id: 'EF', u: 'E', v: 'F' },
    { id: 'CF', u: 'C', v: 'F' },
    { id: 'CE', u: 'C', v: 'E' },
  ],
};

// Ch.2 Ex. 5: City Railway MST (800 km)
export const CITY_RAIL_MST_GRAPH: GraphSpec = {
  id: 'ch2-ex5-rail',
  title: 'تمرین ۵ فصل ۲ · کمترین ریل راه‌آهن بین ۱۰ شهر ($A\\dots J$)',
  subtitle: 'الگوریتم کروسکال: حداقل متراژ $= 800$ کیلومتر',
  nodes: [
    { id: 'A', label: 'A', x2d: 65, y2d: 45, x3d: -2.4, y3d: 1.0, z3d: -0.9 },
    { id: 'D', label: 'D', x2d: 60, y2d: 115, x3d: -2.4, y3d: 0, z3d: 0 },
    { id: 'H', label: 'H', x2d: 90, y2d: 185, x3d: -1.8, y3d: -0.9, z3d: 1.0 },
    { id: 'E', label: 'E', x2d: 135, y2d: 115, x3d: -0.8, y3d: 0.1, z3d: 0.1 },
    { id: 'B', label: 'B', x2d: 195, y2d: 42, x3d: 0.2, y3d: 1.1, z3d: -0.9 },
    { id: 'I', label: 'I', x2d: 185, y2d: 185, x3d: 0.1, y3d: -0.9, z3d: 1.0 },
    { id: 'C', label: 'C', x2d: 295, y2d: 45, x3d: 2.0, y3d: 1.0, z3d: -0.9 },
    { id: 'F', label: 'F', x2d: 245, y2d: 115, x3d: 1.2, y3d: 0.1, z3d: 0.1 },
    { id: 'G', label: 'G', x2d: 315, y2d: 115, x3d: 2.4, y3d: 0.1, z3d: 0.2 },
    { id: 'J', label: 'J', x2d: 315, y2d: 185, x3d: 2.4, y3d: -0.9, z3d: 1.1 },
  ],
  edges: [
    { id: 'AD', u: 'A', v: 'D', weight: 75, style: 'teal' },
    { id: 'AE', u: 'A', v: 'E', weight: 110, style: 'dashed' },
    { id: 'DE', u: 'D', v: 'E', weight: 60, style: 'teal' },
    { id: 'DH', u: 'D', v: 'H', weight: 90, style: 'teal' },
    { id: 'EH', u: 'E', v: 'H', weight: 100, style: 'dashed' },
    { id: 'BE', u: 'B', v: 'E', weight: 95, style: 'teal' },
    { id: 'EI', u: 'E', v: 'I', weight: 115, style: 'dashed' },
    { id: 'BI', u: 'B', v: 'I', weight: 400, style: 'dashed' },
    { id: 'BC', u: 'B', v: 'C', weight: 109, style: 'teal' },
    { id: 'BF', u: 'B', v: 'F', weight: 89, style: 'teal' },
    { id: 'CF', u: 'C', v: 'F', weight: 200, style: 'dashed' },
    { id: 'FI', u: 'F', v: 'I', weight: 105, style: 'teal' },
    { id: 'FG', u: 'F', v: 'G', weight: 100, style: 'teal' },
    { id: 'GJ', u: 'G', v: 'J', weight: 77, style: 'teal' },
  ],
  steps: [
    {
      title: '۱. همه‌ی جاده‌های موجود بین ۱۰ شهر',
      caption: 'برای اتصال ۱۰ شهر با کمترین هزینه باید یک درخت فراگیر کمینه (۹ یال) انتخاب کنیم.',
    },
    {
      title: '۲. درخت فراگیر کمینه (مجموع $= 800$ کیلومتر)',
      caption: 'یال‌های سبز ($DE=60, AD=75, GJ=77, BF=89, DH=90, BE=95, FG=100, FI=105, BC=109$) بدون هیچ دوری انتخاب می‌شوند.',
      activeEdges: ['AD', 'DE', 'DH', 'BE', 'BC', 'BF', 'FI', 'FG', 'GJ'],
      hiddenEdges: ['AE', 'EH', 'EI', 'BI', 'CF'],
    },
  ],
};

// Textbook Ch.2 Ex. 4 graph (for page 13)
export const CH2_EX4_GRAPH: GraphSpec = {
  id: 'ch2-ex4-deg3',
  title: 'تمرین ۴ فصل ۲ · شمارش درختان فراگیر با شرط $\\deg(u) = 3$',
  subtitle: 'شامل دو بخش: بخشِ $K_5$ منهای یک یال + آویزه‌های چپ و راست',
  nodes: [
    { id: 'l1', label: 'a', x2d: 35, y2d: 105, x3d: -2.8, y3d: 0, z3d: 0 },
    { id: 'l2', label: 'b', x2d: 72, y2d: 105, x3d: -2.0, y3d: 0, z3d: 0 },
    { id: 'l3', label: 'c', x2d: 72, y2d: 165, x3d: -2.0, y3d: -1.0, z3d: 0.4 },
    { id: 'u', label: 'u', x2d: 120, y2d: 105, x3d: -1.0, y3d: 0.2, z3d: 0, group: 'gold' },
    { id: 't', label: 't', x2d: 175, y2d: 40, x3d: 0, y3d: 1.2, z3d: -0.6 },
    { id: 'p1', label: 'p1', x2d: 140, y2d: 175, x3d: -0.6, y3d: -0.9, z3d: 0.8 },
    { id: 'p2', label: 'p2', x2d: 210, y2d: 175, x3d: 0.6, y3d: -0.9, z3d: 0.8 },
    { id: 'w', label: 'w', x2d: 230, y2d: 105, x3d: 1.0, y3d: 0.2, z3d: 0 },
    { id: 'r1', label: 'r1', x2d: 280, y2d: 105, x3d: 2.0, y3d: 0, z3d: 0 },
    { id: 'r2', label: 'r2', x2d: 325, y2d: 105, x3d: 2.8, y3d: 0, z3d: 0 },
  ],
  edges: [
    { id: 'x1', u: 'l1', v: 'l2', style: 'clay' },
    { id: 'x2', u: 'l2', v: 'l3', style: 'clay' },
    { id: 'x3', u: 'l2', v: 'u', style: 'clay' },
    { id: 'x4', u: 'w', v: 'r1', style: 'clay' },
    { id: 'x5', u: 'r1', v: 'r2', style: 'clay' },
    { id: 'c1', u: 'u', v: 't' },
    { id: 'c2', u: 't', v: 'w' },
    { id: 'c3', u: 'w', v: 'p2' },
    { id: 'c4', u: 'p2', v: 'p1' },
    { id: 'c5', u: 'p1', v: 'u' },
    { id: 'c6', u: 'u', v: 'p2' },
    { id: 'c7', u: 't', v: 'p1' },
    { id: 'c8', u: 't', v: 'p2' },
    { id: 'c9', u: 'p1', v: 'w' },
  ],
  steps: [
    {
      title: 'ساختار گراف تمرین ۴',
      caption: 'یال‌های قرمز همه برشی‌اند و حتماً در هر درخت فراگیر حضور دارند؛ پس یال $u-b$ اجباری است و از بین $\\{u-t, u-p_1, u-p_2\\}$ باید دقیقاً ۲ تا انتخاب شود!',
      activeNodes: ['u'],
      activeEdges: ['x1', 'x2', 'x3', 'x4', 'x5'],
    },
  ],
};

// Textbook Fig 2-13: G1..G4 Connectivity Comparison
export const CONNECTIVITY_G1_G4: GraphSpec = {
  id: 'fig-2-13-g3-g4',
  title: 'شکل ۲-۱۳ کتاب · مقایسه‌ی همبندی گراف $G_4$ ($4$-همبند)',
  subtitle: 'نمونه‌ی گراف $4$-همبند از شکل ۲-۱۳ کتاب ($\\kappa = 4$)',
  nodes: circleNodes(['1', '2', '3', '4', '5'], 180, 110, 78, 78, 1.9, 0.2),
  edges: [
    ['1', '2'], ['2', '3'], ['3', '4'], ['4', '5'], ['5', '1'],
    ['1', '3'], ['3', '5'], ['5', '2'], ['2', '4'], ['4', '1'],
  ].map(([u, v], i) => ({ id: `k5e${i}`, u, v })),
};
