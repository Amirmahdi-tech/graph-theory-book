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

// 3. Lecture 03 Fig 1 (Textbook Fig 1-3): Bowtie graphs — Non-identical (G ≠ H) yet Isomorphic (G ≅ H)
export const ISO_G: GraphSpec = {
  id: 'iso-g',
  title: 'گراف $G$ (شکل ۱ جزوه‌ی ۳ · شکل ۱-۳ کتاب)',
  subtitle: 'شکل پاپیونی با مرکز $w$: رأس $u$ به $w$ متصل است (دو مثلث با رأس مشترک $w$)',
  nodes: [
    { id: 'z', label: 'z', x2d: 85, y2d: 48, x3d: -1.8, y3d: 0.9, z3d: -0.7, group: 'lapis' },
    { id: 'u', label: 'u', x2d: 85, y2d: 172, x3d: -1.8, y3d: -0.7, z3d: 0.7, group: 'teal' },
    { id: 'w', label: 'w', x2d: 180, y2d: 110, x3d: 0, y3d: 0.15, z3d: 0, group: 'gold' },
    { id: 'x', label: 'x', x2d: 275, y2d: 48, x3d: 1.8, y3d: 0.9, z3d: -0.7, group: 'clay' },
    { id: 'v', label: 'v', x2d: 275, y2d: 172, x3d: 1.8, y3d: -0.7, z3d: 0.7, group: 'lapis' },
  ],
  edges: [
    { id: 'zu', u: 'z', v: 'u' },
    { id: 'zw', u: 'z', v: 'w' },
    { id: 'uw', u: 'u', v: 'w', style: 'gold' },
    { id: 'xv', u: 'x', v: 'v' },
    { id: 'xw', u: 'x', v: 'w' },
    { id: 'vw', u: 'v', v: 'w' },
  ],
  steps: [
    {
      title: 'گراف $G$ با رأس مرکزی $w$ ($u$ و $w$ مجاورند)',
      caption: 'در گراف $G$، رأس $w$ درجه‌ی ۴ دارد (مرکز پاپیون) و یال $uw$ موجود است.',
      activeNodes: ['u', 'w'],
      activeEdges: ['uw'],
      nodeBadges: { w: 'مرکز (deg=4)', x: 'گوشه (deg=2)' },
    },
    {
      title: 'تبدیل ریخت (Morph) با جابه‌جایی $w \\leftrightarrow x$',
      caption: 'با نگاشت $f(w)=x$ و $f(x)=w$ و ثابت‌نگه‌داشتن $u, v, z$، ساختار عیناً به گراف $H$ تبدیل می‌شود!',
      morphPositions: {
        w: [1.8, 0.9, -0.7],
        x: [0, 0.15, 0],
      },
      activeNodes: ['w', 'x'],
      nodeBadges: { w: 'جا به گوشه', x: 'جا به مرکز' },
    },
  ],
};

export const ISO_H: GraphSpec = {
  id: 'iso-h',
  title: 'گراف $H$ (ناهمسان با $G$ ولی یک‌ریخت: $G \\neq H$ و $G \\cong H$)',
  subtitle: 'همان ۵ رأس $\\{u,v,w,x,z\\}$ اما با مرکزیت $x$؛ اینجا $u$ و $w$ دیگر مجاور نیستند!',
  nodes: [
    { id: 'z', label: 'z', x2d: 85, y2d: 48, x3d: -1.8, y3d: 0.9, z3d: -0.7, group: 'lapis' },
    { id: 'u', label: 'u', x2d: 85, y2d: 172, x3d: -1.8, y3d: -0.7, z3d: 0.7, group: 'teal' },
    { id: 'x', label: 'x', x2d: 180, y2d: 110, x3d: 0, y3d: 0.15, z3d: 0, group: 'gold' },
    { id: 'w', label: 'w', x2d: 275, y2d: 48, x3d: 1.8, y3d: 0.9, z3d: -0.7, group: 'clay' },
    { id: 'v', label: 'v', x2d: 275, y2d: 172, x3d: 1.8, y3d: -0.7, z3d: 0.7, group: 'lapis' },
  ],
  edges: [
    { id: 'h1', u: 'z', v: 'u' },
    { id: 'h2', u: 'z', v: 'x' },
    { id: 'h3', u: 'u', v: 'x', style: 'teal' },
    { id: 'h4', u: 'w', v: 'v' },
    { id: 'h5', u: 'w', v: 'x' },
    { id: 'h6', u: 'v', v: 'x' },
  ],
  steps: [
    {
      title: 'گراف $H$: ساختار پاپیونی با مرکزیت $x$ ($uw \\notin E(H)$)',
      caption: 'در $H$ بین $u$ و $w$ هیچ یالی نیست پس $\\psi_G \\neq \\psi_H$ (ناهمسان: $G \\neq H$)؛ اما شکل هندسی یکسان است ($G \\cong H$).',
      activeNodes: ['u', 'w', 'x'],
      activeEdges: ['h3', 'h5'],
      nodeBadges: { x: 'مرکز (deg=4)', w: 'گوشه (deg=2)' },
    },
  ],
};

// Lecture 03 Fig 2: Matrix Graph H (v3, v4 on top; v1, v2 on bottom; 3 parallel edges v1-v4 and loop e8 on v4)
export const MATRIX_GRAPH_H: GraphSpec = {
  id: 'lec03-matrix-h',
  title: 'شکل ۲ جزوه‌ی ۳ · گراف $H$ برای ماتریس مجاورت و وقوع',
  subtitle: '۴ رأس ($v_1,v_2$ پایین و $v_3,v_4$ بالا)، ۳ یال موازی بین $v_1$ و $v_4$، و طوقه‌ی $e_8$ روی $v_4$',
  nodes: [
    { id: 'v1', label: 'v1', x2d: 105, y2d: 165, x3d: -1.4, y3d: -0.6, z3d: 0.8, group: 'lapis' },
    { id: 'v2', label: 'v2', x2d: 255, y2d: 165, x3d: 1.4, y3d: -0.6, z3d: 0.8, group: 'teal' },
    { id: 'v3', label: 'v3', x2d: 105, y2d: 55, x3d: -1.4, y3d: 0.9, z3d: -0.7, group: 'gold' },
    { id: 'v4', label: 'v4', x2d: 255, y2d: 55, x3d: 1.4, y3d: 0.9, z3d: -0.7, group: 'clay' },
  ],
  edges: [
    { id: 'e1', u: 'v3', v: 'v4', label: 'e1' },
    { id: 'e2', u: 'v1', v: 'v4', label: 'e2', curve: -0.45, style: 'lapis' },
    { id: 'e3', u: 'v1', v: 'v4', label: 'e3', curve: 0, style: 'lapis' },
    { id: 'e4', u: 'v1', v: 'v4', label: 'e4', curve: 0.45, style: 'lapis' },
    { id: 'e5', u: 'v1', v: 'v2', label: 'e5' },
    { id: 'e6', u: 'v1', v: 'v3', label: 'e6' },
    { id: 'e7', u: 'v2', v: 'v4', label: 'e7' },
    { id: 'e8', u: 'v4', v: 'v4', label: 'e8', isLoop: true, loopAngle: -0.45, style: 'clay' },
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

// Textbook Fig 1-8 (Lecture 02 Fig 4): Distance, Eccentricity, Radius=2, Diameter=4
export const DISTANCE_FIG_1_8: GraphSpec = {
  id: 'fig-1-8-distance',
  title: 'شکل ۱-۸ کتاب (شکل ۴ جزوه‌ی ۲) · فاصله، خروج از مرکز، شعاع و قطر',
  subtitle: 'بررسی کوتاه‌ترین مسیرها از رأس مرکزی $v_4$ ($\\operatorname{rad}=2,\\;\\operatorname{diam}=4$)',
  nodes: [
    { id: 'v1', label: 'v1', x2d: 36, y2d: 110, x3d: -2.8, y3d: 0, z3d: 0 },
    { id: 'v3', label: 'v3', x2d: 92, y2d: 50, x3d: -1.7, y3d: 0.9, z3d: -0.7 },
    { id: 'v2', label: 'v2', x2d: 92, y2d: 170, x3d: -1.7, y3d: -0.6, z3d: 0.7 },
    { id: 'v4', label: 'v4', x2d: 148, y2d: 110, x3d: -0.5, y3d: 0.2, z3d: 0, group: 'gold' },
    { id: 'v6', label: 'v6', x2d: 212, y2d: 110, x3d: 0.5, y3d: 0.2, z3d: 0, group: 'teal' },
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
    { id: 'd11', u: 'v6', v: 'v8', style: 'teal' },
  ],
  steps: [
    {
      title: 'مرکز گراف ($\\varepsilon(v_4)=2$) و شعاع $= 2$',
      caption: 'رأس $v_4$ حداکثر به فاصله‌ی ۲ به همه‌ی رئوس می‌رسد ($d(v_4,v_8)=2$ از مسیر $v_4 - v_6 - v_8$)؛ پس $\\operatorname{rad}(G) = 2$.',
      activeNodes: ['v4'],
      activeEdges: ['d6', 'd11'],
      waveOriginNode: 'v4',
      nodeBadges: { v4: 'مرکز (ε=2)', v6: 'ε=3', v1: 'ε=4', v8: 'ε=4' },
    },
    {
      title: 'قطر گراف: مسیر $v_1$ تا $v_8$ به طول ۴',
      caption: 'کوتاه‌ترین مسیر از $v_1$ به $v_8$ از ۴ یال می‌گذرد ($v_1 - v_3 - v_4 - v_6 - v_8$)؛ پس $\\operatorname{diam}(G) = 4$.',
      activeNodes: ['v1', 'v3', 'v4', 'v6', 'v8'],
      activeEdges: ['d1', 'd4', 'd6', 'd11'],
      edgeColors: { d1: 'clay', d4: 'clay', d6: 'clay', d11: 'clay' },
      pulseEdges: ['d1', 'd4', 'd6', 'd11'],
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

// Textbook Ch.2 Ex. 4 graph (for page 13): central K5 + 5 bridge pendant edges => T(5, 2) = 48
export const CH2_EX4_GRAPH: GraphSpec = {
  id: 'ch2-ex4-deg3',
  title: 'تمرین ۴ فصل ۲ · شمارش درختان فراگیر با شرط $\\deg(u) = 3$',
  subtitle: 'بخش میانی یک گراف کامل $K_5$ است + آویزه‌های چپ و راست (۵ یال برشی)',
  nodes: [
    { id: 'l1', label: 'a', x2d: 35, y2d: 105, x3d: -2.8, y3d: 0, z3d: 0 },
    { id: 'l2', label: 'b', x2d: 72, y2d: 105, x3d: -2.0, y3d: 0, z3d: 0 },
    { id: 'l3', label: 'c', x2d: 72, y2d: 165, x3d: -2.0, y3d: -1.0, z3d: 0.4 },
    { id: 'u', label: 'u', x2d: 120, y2d: 105, x3d: -1.0, y3d: 0.2, z3d: 0, group: 'gold' },
    { id: 't', label: 't', x2d: 175, y2d: 40, x3d: 0, y3d: 1.2, z3d: -0.6 },
    { id: 'p1', label: 'p1', x2d: 145, y2d: 175, x3d: -0.6, y3d: -0.9, z3d: 0.8 },
    { id: 'p2', label: 'p2', x2d: 205, y2d: 175, x3d: 0.6, y3d: -0.9, z3d: 0.8 },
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
    { id: 'c10', u: 'u', v: 'w' },
  ],
  steps: [
    {
      title: 'ساختار گراف تمرین ۴ ($K_5$ میانی + ۵ یال برشی)',
      caption: 'یال‌های قرمز همگی برشی و اجباری‌اند؛ پس یال $u-b$ یک واحد از درجه‌ی $u$ را مصرف می‌کند و درونِ بخشِ مرکزی ($K_5$) رأس $u$ باید درجه‌ی $3 - 1 = 2$ داشته باشد: $T(5, 2) = 48$.',
      activeNodes: ['u'],
      activeEdges: ['x1', 'x2', 'x3', 'x4', 'x5'],
      nodeBadges: { u: '1 (برشی) + 2 (در K5) = 3' },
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

// ============================================================
// Professor Lecture Figures (Files 01–09 + همبندی گراف‌ها.pdf)
// ============================================================

// File 01 Fig 2: Degrees (z, x, w, u, v with parallel edges on uv)
export const LEC01_FIG2_DEGREE: GraphSpec = {
  id: 'lec01-fig2-degree',
  title: 'شکل ۲ جزوه‌ی ۱ · درجه‌ی رئوس، زوج/فرد و $\\delta, \\Delta$',
  subtitle: '$\\deg(z)=2,\\;\\deg(x)=2,\\;\\deg(w)=4,\\;\\deg(u)=3,\\;\\deg(v)=3$',
  nodes: [
    { id: 'z', label: 'z', x2d: 58, y2d: 55, x3d: -2.0, y3d: 0.9, z3d: -0.4, group: 'lapis' },
    { id: 'x', label: 'x', x2d: 58, y2d: 165, x3d: -2.0, y3d: -0.8, z3d: 0.5, group: 'lapis' },
    { id: 'w', label: 'w', x2d: 165, y2d: 110, x3d: -0.2, y3d: 0.1, z3d: 0, group: 'gold' },
    { id: 'u', label: 'u', x2d: 278, y2d: 55, x3d: 1.8, y3d: 0.9, z3d: -0.4, group: 'clay' },
    { id: 'v', label: 'v', x2d: 278, y2d: 165, x3d: 1.8, y3d: -0.8, z3d: 0.5, group: 'clay' },
  ],
  edges: [
    { id: 'zx', u: 'z', v: 'x' },
    { id: 'zw', u: 'z', v: 'w' },
    { id: 'xw', u: 'x', v: 'w' },
    { id: 'wu', u: 'w', v: 'u' },
    { id: 'wv', u: 'w', v: 'v' },
    { id: 'uv1', u: 'u', v: 'v', curve: 0.42, style: 'gold' },
    { id: 'uv2', u: 'u', v: 'v', curve: -0.42, style: 'gold' },
  ],
  steps: [
    {
      title: '۱. رئوس زوج ($z, x, w$) و رئوس فرد ($u, v$)',
      caption: 'رأس $w$ بیشترین درجه ($\\Delta = 4$) و رئوس $z, x$ کمترین درجه ($\\delta = 2$) را دارند؛ تعداد رئوس فرد ($u,v$) برابر ۲ (زوج) است.',
      activeNodes: ['w', 'u', 'v'],
      nodeBadges: { z: 'deg=2 (زوج)', x: 'deg=2 (زوج)', w: 'Δ=4 (زوج)', u: 'deg=3 (فرد)', v: 'deg=3 (فرد)' },
    },
    {
      title: '۲. دو یال مجاور و دو یال موازی',
      caption: 'دو یالِ $zw$ و $xw$ در رأس $w$ مشترکند (دو یال مجاور)؛ دو یال بین $u$ و $v$ هر کدام ۱ درجه به $u$ و $v$ اضافه می‌کنند.',
      activeEdges: ['zw', 'xw', 'uv1', 'uv2'],
      edgeBadges: { zw: 'مجاور با xw', uv1: 'یال موازی' },
    },
  ],
};

// File 04 Fig 2: Hypercubes Q1 subset Q2 subset Q3
export const LEC04_FIG2_Q1_Q2_Q3: GraphSpec = {
  id: 'lec04-fig2-hypercubes',
  title: 'شکل ۲ جزوه‌ی ۴ · سلسله‌مراتب ابرمکعب‌ها ($Q_1 \\subset Q_2 \\subset Q_3$)',
  subtitle: '$Q_k$ دارای $2^k$ رأس، $k\\cdot 2^{k-1}$ یال، $k$-منتظم و دوبخشی است',
  nodes: [
    { id: '000', label: '000', x2d: 120, y2d: 145, x3d: -1.1, y3d: -0.9, z3d: 1.0, group: 'lapis' },
    { id: '001', label: '001', x2d: 225, y2d: 145, x3d: 1.1, y3d: -0.9, z3d: 1.0, group: 'gold' },
    { id: '011', label: '011', x2d: 225, y2d: 65, x3d: 1.1, y3d: 0.9, z3d: 1.0, group: 'lapis' },
    { id: '010', label: '010', x2d: 120, y2d: 65, x3d: -1.1, y3d: 0.9, z3d: 1.0, group: 'gold' },
    { id: '100', label: '100', x2d: 155, y2d: 178, x3d: -1.1, y3d: -0.9, z3d: -1.0, group: 'gold' },
    { id: '101', label: '101', x2d: 260, y2d: 178, x3d: 1.1, y3d: -0.9, z3d: -1.0, group: 'lapis' },
    { id: '111', label: '111', x2d: 260, y2d: 98, x3d: 1.1, y3d: 0.9, z3d: -1.0, group: 'gold' },
    { id: '110', label: '110', x2d: 155, y2d: 98, x3d: -1.1, y3d: 0.9, z3d: -1.0, group: 'lapis' },
  ],
  edges: [
    { id: 'q1', u: '000', v: '001' },
    { id: 'q2a', u: '001', v: '011' },
    { id: 'q2b', u: '011', v: '010' },
    { id: 'q2c', u: '010', v: '000' },
    { id: 'b1', u: '100', v: '101' },
    { id: 'b2', u: '101', v: '111' },
    { id: 'b3', u: '111', v: '110' },
    { id: 'b4', u: '110', v: '100' },
    { id: 'c1', u: '000', v: '100' },
    { id: 'c2', u: '001', v: '101' },
    { id: 'c3', u: '011', v: '111' },
    { id: 'c4', u: '010', v: '110' },
  ],
  steps: [
    {
      title: '۱. ابرمکعب $Q_1 \\cong K_2$ (یک بُعد)',
      caption: 'دو رأس با رشته‌های دودوییِ طول ۱ (یا پیشوند $00$) و ۱ یال بینشان.',
      activeNodes: ['000', '001'],
      activeEdges: ['q1'],
      hiddenEdges: ['q2a', 'q2b', 'q2c', 'b1', 'b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'c4'],
      nodeBadges: { '000': 'زوج', '001': 'فرد' },
    },
    {
      title: '۲. ابرمکعب $Q_2 \\cong C_4$ (مربع دو بعدی)',
      caption: 'دو نسخه‌ی $Q_1$ موازی می‌شوند و رئوس هم‌نام با رشته‌ی طول ۲ وصل می‌گردند ($4$ رأس، $4$ یال).',
      activeNodes: ['000', '001', '011', '010'],
      activeEdges: ['q1', 'q2a', 'q2b', 'q2c'],
      hiddenEdges: ['b1', 'b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'c4'],
    },
    {
      title: '۳. ابرمکعب $Q_3$ (مکعب سه‌بعدی دوبخشی)',
      caption: 'دو نسخه‌ی $Q_2$ (وجه‌جلو و وجه‌عقب) با ۴ یالِ عمقی متصل می‌شوند؛ هر رأس دقیقاً با رشته‌هایی با اختلاف ۱ بیت مجاور است.',
      activeNodes: ['000', '001', '011', '010', '100', '101', '111', '110'],
      activeEdges: ['q1', 'q2a', 'q2b', 'q2c', 'b1', 'b2', 'b3', 'b4', 'c1', 'c2', 'c3', 'c4'],
      partitionHalos: [
        { id: 'q3-even', nodeIds: ['000', '011', '101', '110'], color: 'lapis', label: 'وزن زوج' },
      ],
    },
  ],
};

// File 06 Fig 2: City metro network (A, B, C, D, E, F, G)
export const LEC06_FIG2_CITY_METRO: GraphSpec = {
  id: 'lec06-fig2-metro',
  title: 'شکل ۲ جزوه‌ی ۶ · شبکه‌ی ایستگاه‌های شهر ($A$ تا $G$)',
  subtitle: 'انتخاب کمترین خط مترو برای اتصال همه‌ی ۷ ایستگاه بدون دور ($7 - 1 = 6$ یال)',
  nodes: [
    { id: 'A', label: 'A', x2d: 55, y2d: 55, x3d: -2.2, y3d: 0.9, z3d: -0.5, group: 'lapis' },
    { id: 'B', label: 'B', x2d: 165, y2d: 45, x3d: -0.2, y3d: 1.1, z3d: -0.6 },
    { id: 'D', label: 'D', x2d: 85, y2d: 155, x3d: -1.6, y3d: -0.7, z3d: 0.6 },
    { id: 'C', label: 'C', x2d: 195, y2d: 130, x3d: 0.2, y3d: -0.2, z3d: 0.1, group: 'gold' },
    { id: 'E', label: 'E', x2d: 295, y2d: 55, x3d: 2.1, y3d: 0.9, z3d: -0.6 },
    { id: 'F', label: 'F', x2d: 185, y2d: 195, x3d: 0.1, y3d: -1.1, z3d: 1.0 },
    { id: 'G', label: 'G', x2d: 300, y2d: 165, x3d: 2.1, y3d: -0.7, z3d: 0.7 },
  ],
  edges: [
    { id: 'AB', u: 'A', v: 'B' },
    { id: 'AD', u: 'A', v: 'D' },
    { id: 'BC', u: 'B', v: 'C' },
    { id: 'CD', u: 'C', v: 'D' },
    { id: 'CE', u: 'C', v: 'E' },
    { id: 'CG', u: 'C', v: 'G' },
    { id: 'DF', u: 'D', v: 'F' },
    { id: 'FG', u: 'F', v: 'G' },
  ],
  steps: [
    {
      title: '۱. شبکه‌ی اولیه با ۸ خط (دارای ۲ دور مستقل)',
      caption: 'بین ۷ ایستگاه در کل ۸ خط وجود دارد؛ برای بیشینه‌صرفه‌جویی باید ۲ خطِ اضافه (از هر دور یکی) حذف شوند.',
      pulseEdges: ['AD', 'CG'],
    },
    {
      title: '۲. درخت متروی کمینه (۶ خط بدون دور)',
      caption: 'با حذف $AD$ و $CG$، ۶ خطِ باقی‌مانده همه‌ی ۷ ایستگاه را همبند نگه می‌دارند و دیگر دوری وجود ندارد.',
      activeEdges: ['AB', 'BC', 'CD', 'CE', 'DF', 'FG'],
      hiddenEdges: ['AD', 'CG'],
      cutFlashEdges: ['AD', 'CG'],
    },
  ],
};

// File 07 Fig 3: G, G-e, G.e on {u, v, w, z}
export const LEC07_FIG3_DEL_CON: GraphSpec = {
  id: 'lec07-fig3-del-con',
  title: 'شکل ۳ جزوه‌ی ۷ · نمایش هم‌زمان $G$، $G - e$ و $G \\cdot e$',
  subtitle: 'تبدیل گراف روی رئوس $\\{u, v, w, z\\}$ با حذف یا انقباض یال $e = uv$',
  nodes: [
    { id: 'w', label: 'w', x2d: 180, y2d: 42, x3d: 0, y3d: 1.3, z3d: -0.5, group: 'lapis' },
    { id: 'u', label: 'u', x2d: 100, y2d: 120, x3d: -1.3, y3d: 0.1, z3d: 0.3, group: 'gold' },
    { id: 'v', label: 'v', x2d: 260, y2d: 120, x3d: 1.3, y3d: 0.1, z3d: 0.3, group: 'teal' },
    { id: 'z', label: 'z', x2d: 180, y2d: 190, x3d: 0, y3d: -1.0, z3d: 0.9 },
  ],
  edges: [
    { id: 'wu', u: 'w', v: 'u' },
    { id: 'wv', u: 'w', v: 'v' },
    { id: 'e', u: 'u', v: 'v', label: 'e', style: 'clay' },
    { id: 'uz', u: 'u', v: 'z' },
    { id: 'vz', u: 'v', v: 'z' },
  ],
  steps: [
    {
      title: '۱. گراف اصلی $G$',
      caption: 'پنج یال روی ۴ رأس $\\{u, v, w, z\\}$؛ یالِ میانی $e = uv$ هدف عملیات حذف و انقباض است.',
      activeEdges: ['e'],
      edgeBadges: { e: 'یال e' },
    },
    {
      title: '۲. گراف $G - e$ (حذف یال $e$)',
      caption: 'یال $e$ حذف می‌شود و دو رأس $u, v$ سر جای خود باقی می‌مانند ($4$ رأس، $4$ یال؛ دور $C_4$).',
      hiddenEdges: ['e'],
      cutFlashEdges: ['e'],
    },
    {
      title: '۳. گراف $G \\cdot e$ (انقباض یال $e$)',
      caption: 'دو سرِ $u$ و $v$ به هم می‌چسبند (کاهش ۱ رأس و ۱ یال)؛ یال‌های $wu, wv$ با هم موازی و $uz, vz$ با هم موازی می‌شوند.',
      hiddenEdges: ['e'],
      contractEdge: { edgeId: 'e', keepNode: 'u', mergeNode: 'v' },
      activeNodes: ['u'],
      nodeBadges: { u: 'ادغام uv' },
    },
  ],
};

// File 07 Fig 5: HW Triangle + self-loop + 2 parallel hanging edges
export const LEC07_FIG5_HW: GraphSpec = {
  id: 'lec07-fig5-hw',
  title: 'شکل ۵ جزوه‌ی ۷ · مثلث با طوقه و جفت یال موازی',
  subtitle: 'محاسبه‌ی سریع تعداد درختان فراگیر $\\tau(G)$ با قاعده‌ی ضرب مؤلفه‌ها',
  nodes: [
    { id: 't', label: 't', x2d: 75, y2d: 75, x3d: -2.0, y3d: 0.7, z3d: 0, group: 'gold' },
    { id: 'a', label: 'a', x2d: 185, y2d: 75, x3d: 0, y3d: 0.7, z3d: 0, group: 'lapis' },
    { id: 'b', label: 'b', x2d: 145, y2d: 168, x3d: -0.7, y3d: -0.9, z3d: 0.4 },
    { id: 'c', label: 'c', x2d: 265, y2d: 168, x3d: 1.6, y3d: -0.9, z3d: 0.4 },
  ],
  edges: [
    { id: 'p1', u: 't', v: 'a', curve: 0.42, style: 'gold' },
    { id: 'p2', u: 't', v: 'a', curve: -0.42, style: 'gold' },
    { id: 'ab', u: 'a', v: 'b' },
    { id: 'bc', u: 'b', v: 'c' },
    { id: 'ac', u: 'a', v: 'c' },
    { id: 'lp', u: 'b', v: 'b', isLoop: true, loopAngle: 2.35, style: 'clay' },
  ],
  steps: [
    {
      title: '۱. حذف طوقه و تحلیل مستقل مثلث + دو یال موازی',
      caption: 'طوقه‌ی رأس $b$ در هیچ درختی نمی‌آید. جفت یال موازیِ $(t,a)$ دارای ۲ انتخاب و مثلث $K_3$ دارای $\\tau(K_3)=3$ انتخاب است؛ پس $\\tau(G)=2 \\times 3 = 6$.',
      activeEdges: ['p1', 'p2', 'ab', 'bc', 'ac'],
      edgeBadges: { p1: '۲ انتخاب موازی', bc: 'K3 (۳ درخت)' },
    },
  ],
};

// File 09 Fig 5: HW K5 with loop on top vertex v + bridge + 3 parallel edges
export const LEC09_FIG5_HW: GraphSpec = {
  id: 'lec09-fig5-hw',
  title: 'شکل ۵ جزوه‌ی ۹ · گراف $K_5$ با طوقه روی $v$ و بسته‌ی ۳ یال موازی',
  subtitle: '$\\tau(G) = 125 \\times 1 \\times 3 = 375$ و تعداد درختانِ با $\\deg_T(v)=2$ برابر $64 \\times 3 = 192$',
  nodes: [
    { id: 'y', label: 'y', x2d: 45, y2d: 68, x3d: -2.8, y3d: 0.9, z3d: 0, group: 'teal' },
    { id: 'x', label: 'x', x2d: 120, y2d: 68, x3d: -1.4, y3d: 0.9, z3d: 0 },
    { id: 'v', label: 'v', x2d: 215, y2d: 68, x3d: 0.5, y3d: 1.0, z3d: -0.2, group: 'gold' },
    { id: 'k1', label: '1', x2d: 165, y2d: 125, x3d: -0.2, y3d: 0.1, z3d: 0.7 },
    { id: 'k2', label: '2', x2d: 265, y2d: 125, x3d: 1.6, y3d: 0.1, z3d: 0.7 },
    { id: 'k3', label: '3', x2d: 185, y2d: 185, x3d: 0.1, y3d: -0.9, z3d: -0.2 },
    { id: 'k4', label: '4', x2d: 245, y2d: 185, x3d: 1.3, y3d: -0.9, z3d: -0.2 },
  ],
  edges: [
    { id: 'par1', u: 'y', v: 'x', curve: 0.45, style: 'teal' },
    { id: 'par2', u: 'y', v: 'x', curve: 0, style: 'teal' },
    { id: 'par3', u: 'y', v: 'x', curve: -0.45, style: 'teal' },
    { id: 'br', u: 'x', v: 'v', label: 'برشی', style: 'clay' },
    { id: 'vlp', u: 'v', v: 'v', isLoop: true, loopAngle: -Math.PI / 2, style: 'clay' },
    { id: 'e1', u: 'v', v: 'k1' },
    { id: 'e2', u: 'v', v: 'k2' },
    { id: 'e3', u: 'v', v: 'k3' },
    { id: 'e4', u: 'v', v: 'k4' },
    { id: 'e5', u: 'k1', v: 'k2' },
    { id: 'e6', u: 'k1', v: 'k3' },
    { id: 'e7', u: 'k1', v: 'k4' },
    { id: 'e8', u: 'k2', v: 'k3' },
    { id: 'e9', u: 'k2', v: 'k4' },
    { id: 'e10', u: 'k3', v: 'k4' },
  ],
  steps: [
    {
      title: '۱. کل درختان فراگیر $\\tau(G) = 375$',
      caption: 'یالِ $xv$ برشی است و طوقه‌ی $v$ حذف می‌شود. از بین ۳ یال موازی دقیقاً ۱ تا ($3$ راه) و از $K_5$ دقیقاً $5^3=125$ درخت داریم: $125\\times 3 = 375$.',
      activeNodes: ['v', 'x', 'y'],
      activeEdges: ['par1', 'par2', 'par3', 'br'],
      edgeBadges: { par2: '۳ یال موازی', br: 'یال برشی (۱ راه)' },
      nodeBadges: { v: 'طوقه بی‌اثر' },
    },
    {
      title: '۲. شرط $\\deg_T(v) = 2$: کاهش به $\\deg_{K_5}(v) = 1$',
      caption: 'چون یال برشی $xv$ اجباراً ۱ واحد از درجه‌ی $v$ را مصرف می‌کند، در بخش $K_5$ رأس $v$ باید درجه‌ی $1$ داشته باشد: $T(5,1)\\times 3 = 64 \\times 3 = 192$.',
      activeNodes: ['v'],
      activeEdges: ['br', 'e1'],
      nodeBadges: { v: '1 (برشی) + 1 (K5) = 2' },
    },
  ],
};

// File 09 Fig 6: HW Two K5 cliques joined by P4
export const LEC09_FIG6_HW: GraphSpec = {
  id: 'lec09-fig6-hw',
  title: 'شکل ۶ جزوه‌ی ۹ · دو $K_5$ متصل با مسیر ۳-یالی $P_4$',
  subtitle: '$\\tau(H) = \\tau(K_5) \\times 1 \\times \\tau(K_5) = 125^2 = 15\\,625$',
  nodes: [
    ...circleNodes(['l1', 'l2', 'l3', 'l4', 'l5'], 65, 112, 42, 46, 0.95, 0.1).map((n) => ({
      ...n,
      x3d: n.x3d - 1.9,
      group: 'lapis' as const,
    })),
    { id: 'm1', label: 'm1', x2d: 152, y2d: 112, x3d: -0.45, y3d: 0.1, z3d: 0, group: 'gold' },
    { id: 'm2', label: 'm2', x2d: 208, y2d: 112, x3d: 0.45, y3d: 0.1, z3d: 0, group: 'gold' },
    ...circleNodes(['r1', 'r2', 'r3', 'r4', 'r5'], 295, 112, 42, 46, 0.95, 0.1).map((n) => ({
      ...n,
      x3d: n.x3d + 1.9,
      group: 'teal' as const,
    })),
  ],
  edges: [
    ...['l1', 'l2', 'l3', 'l4', 'l5'].flatMap((u, i, arr) =>
      arr.slice(i + 1).map((v) => ({ id: `${u}${v}`, u, v }))
    ),
    { id: 'p1', u: 'l1', v: 'm1', style: 'clay' as const },
    { id: 'p2', u: 'm1', v: 'm2', style: 'clay' as const },
    { id: 'p3', u: 'm2', v: 'r3', style: 'clay' as const },
    ...['r1', 'r2', 'r3', 'r4', 'r5'].flatMap((u, i, arr) =>
      arr.slice(i + 1).map((v) => ({ id: `${u}${v}`, u, v }))
    ),
  ],
  steps: [
    {
      title: 'سه یالِ مسیر $P_4$ همگی برشی و اجباری‌اند',
      caption: 'دو $K_5$ به‌طور مستقل درخت فراگیر می‌سازند ($125 \\times 125$) و هر ۳ یالِ میانی بدون انتخاب اضافه در درخت می‌آیند.',
      activeEdges: ['p1', 'p2', 'p3'],
      edgeBadges: { p2: '۳ یال برشی (۱ راه)' },
    },
  ],
};

// همبندی گراف‌ها.pdf Fig 1 (Textbook Fig 2-13): Exact 4 five-vertex graphs G1, G2, G3, G4
const CONN_5_LAYOUT = [
  { id: '1', label: '1', x2d: 88, y2d: 52, x3d: -1.6, y3d: 0.9, z3d: -0.7, group: 'lapis' as const },
  { id: '2', label: '2', x2d: 88, y2d: 170, x3d: -1.6, y3d: -0.7, z3d: 0.7, group: 'lapis' as const },
  { id: 'c', label: 'c', x2d: 180, y2d: 111, x3d: 0, y3d: 0.15, z3d: 0, group: 'clay' as const },
  { id: '3', label: '3', x2d: 272, y2d: 52, x3d: 1.6, y3d: 0.9, z3d: -0.7, group: 'teal' as const },
  { id: '4', label: '4', x2d: 272, y2d: 170, x3d: 1.6, y3d: -0.7, z3d: 0.7, group: 'teal' as const },
];

export const CONN_FIG1_G1: GraphSpec = {
  id: 'conn-fig1-g1',
  title: 'شکل ۱ همبندی · گراف $G_1$ ($\\kappa = 1, \\; \\kappa\' = 1, \\; \\delta = 1$)',
  subtitle: 'درخت ۵رأسیِ شکل کتاب/جزوه: با حذف رأس برشی $c$ (یا یال‌هایش) گراف ناهمبند می‌شود',
  nodes: CONN_5_LAYOUT,
  edges: [
    { id: 'g1_12', u: '1', v: '2' },
    { id: 'g1_2c', u: '2', v: 'c', style: 'clay' },
    { id: 'g1_c3', u: 'c', v: '3', style: 'clay' },
    { id: 'g1_c4', u: 'c', v: '4', style: 'clay' },
  ],
  steps: [
    {
      title: 'حذف رأس برشی $c$ (یا هر یالِ آن): $\\kappa = \\kappa\' = \\delta = 1$',
      caption: 'چون $G_1$ درخت است هر ۴ یال برشی‌اند ($\\kappa\'=1$) و حذف رأس $c$ (یا رأس $2$) گراف را ناهمبند می‌کند ($\\kappa=1$).',
      hiddenNodes: ['c'],
      hiddenEdges: ['g1_2c', 'g1_c3', 'g1_c4'],
      cutFlashNodes: ['c'],
      nodeBadges: { 1: 'مؤلفه ۱', 3: 'مؤلفه ۲', 4: 'مؤلفه ۳' },
    },
  ],
};

export const CONN_FIG1_G2: GraphSpec = {
  id: 'conn-fig1-g2',
  title: 'شکل ۱ همبندی · گراف $G_2$ ($\\kappa = 1, \\; \\kappa\' = 2, \\; \\delta = 2$)',
  subtitle: 'پاپیون (دو مثلث متصل در رأس مشترک $c$): رأس برشی دارد ولی هیچ یال برشی ندارد!',
  nodes: CONN_5_LAYOUT,
  edges: [
    { id: 'g2_12', u: '1', v: '2' },
    { id: 'g2_1c', u: '1', v: 'c' },
    { id: 'g2_2c', u: '2', v: 'c' },
    { id: 'g2_c3', u: 'c', v: '3' },
    { id: 'g2_c4', u: 'c', v: '4' },
    { id: 'g2_34', u: '3', v: '4' },
  ],
  steps: [
    {
      title: 'نامساوی اکید ویتنی: $\\kappa(G_2) = 1 < \\kappa\'(G_2) = 2 = \\delta(G_2)$',
      caption: 'با حذف تنها رأس $c$ گراف دوپاره می‌شود ($\\kappa=1$)؛ اما هر یال روی یک مثلث است پس حداقل ۲ یال برای برش لازم است ($\\kappa\'=2$).',
      hiddenNodes: ['c'],
      hiddenEdges: ['g2_1c', 'g2_2c', 'g2_c3', 'g2_c4'],
      cutFlashNodes: ['c'],
      nodeBadges: { 1: 'مثلث چپ', 3: 'مثلث راست' },
    },
  ],
};

export const CONN_FIG1_G3: GraphSpec = {
  id: 'conn-fig1-g3',
  title: 'شکل ۱ همبندی · گراف $G_3 = W_4$ ($3$-همبند: $\\kappa = \\kappa\' = \\delta = 3$)',
  subtitle: 'چرخ ۴پره‌ای روی ۵ رأس: با حذف ۱ یا ۲ رأس ناهمبند نمی‌شود (برش مینیمم $۳$تایی)',
  nodes: CONN_5_LAYOUT.map((n) => (n.id === 'c' ? { ...n, y3d: 1.05, group: 'gold' as const } : n)),
  edges: [
    { id: 'g3_12', u: '1', v: '2' },
    { id: 'g3_24', u: '2', v: '4' },
    { id: 'g3_43', u: '4', v: '3' },
    { id: 'g3_31', u: '3', v: '1' },
    { id: 'g3_c1', u: 'c', v: '1', style: 'gold' },
    { id: 'g3_c2', u: 'c', v: '2', style: 'gold' },
    { id: 'g3_c3', u: 'c', v: '3', style: 'gold' },
    { id: 'g3_c4', u: 'c', v: '4', style: 'gold' },
  ],
  steps: [
    {
      title: 'گراف $3$-همبند $G_3$ ($\\kappa = \\kappa\' = \\delta = 3$)',
      caption: 'رئوس گوشه درجه‌ی $3$ دارند؛ با حذف $\\{2, 3, c\\}$ دو رأس مقابلِ $1$ و $4$ جدا می‌شوند پس $\\kappa(G_3) = 3$.',
      activeNodes: ['2', '3', 'c'],
      nodeBadges: { 1: 'جداشده اگر {2,3,c} برود', c: 'deg = 4' },
    },
  ],
};

export const CONN_FIG1_G4: GraphSpec = {
  id: 'conn-fig1-g4',
  title: 'شکل ۱ همبندی · گراف $G_4 = K_5$ ($4$-همبند: $\\kappa = 4$)',
  subtitle: 'در گراف کامل $K_n$ هیچ برش رأسی زیر $n-1$ رأس وجود ندارد ($\\kappa(K_5) = 5 - 1 = 4$)',
  nodes: circleNodes(['1', '2', '3', '4', '5'], 180, 110, 78, 78, 1.9, 0.2),
  edges: [
    ['1', '2'], ['2', '3'], ['3', '4'], ['4', '5'], ['5', '1'],
    ['1', '3'], ['3', '5'], ['5', '2'], ['2', '4'], ['4', '1'],
  ].map(([u, v], i) => ({ id: `g4k5_${i}`, u, v })),
  steps: [
    {
      title: 'همبندی بیشینه در $K_5$ ($\\kappa = 4$)',
      caption: 'هر ۲ رأس مستقیماً به هم یال دارند؛ باید حداقل $n - 1 = 4$ رأس را حذف کرد تا تک‌رأسِ ایزوله ($K_1$) بماند.',
      nodeBadges: { 1: 'deg = 4' },
    },
  ],
};

// ============================================================
// Additional Persian Textbook & Lecture 02 Figures (v4)
// ============================================================

// Lecture 02 Video Fig 3: Disconnected graph with 3 components (diamond + isolated v5 + triangle)
export const LEC02_FIG3_DISCONNECTED: GraphSpec = {
  id: 'lec02-fig3-disconnected',
  title: 'شکل ۳ جزوه‌ی ۲ · گراف ناهمبند با ۳ مؤلفه‌ی همبندی ($\\omega(G) = 3$)',
  subtitle: 'افراز رئوس به $V_1=\\{v_1,v_2,v_3,v_4\\}$، $V_2=\\{v_5\\}$ (تک‌رأس ایزوله) و $V_3=\\{v_6,v_7,v_8\\}$',
  nodes: [
    { id: 'v1', label: 'v1', x2d: 52, y2d: 112, x3d: -2.4, y3d: 0.1, z3d: 0, group: 'lapis' },
    { id: 'v3', label: 'v3', x2d: 102, y2d: 50, x3d: -1.7, y3d: 0.9, z3d: -0.7, group: 'lapis' },
    { id: 'v2', label: 'v2', x2d: 102, y2d: 174, x3d: -1.7, y3d: -0.6, z3d: 0.7, group: 'lapis' },
    { id: 'v4', label: 'v4', x2d: 152, y2d: 112, x3d: -1.0, y3d: 0.1, z3d: 0, group: 'lapis' },
    { id: 'v5', label: 'v5', x2d: 210, y2d: 48, x3d: 0.1, y3d: 1.0, z3d: -0.6, group: 'clay' },
    { id: 'v6', label: 'v6', x2d: 215, y2d: 112, x3d: 1.1, y3d: 0.3, z3d: -0.3, group: 'teal' },
    { id: 'v8', label: 'v8', x2d: 310, y2d: 112, x3d: 2.3, y3d: 0.3, z3d: -0.3, group: 'teal' },
    { id: 'v7', label: 'v7', x2d: 262, y2d: 178, x3d: 1.7, y3d: -0.7, z3d: 0.8, group: 'teal' },
  ],
  edges: [
    { id: 'c1_13', u: 'v1', v: 'v3', style: 'lapis' },
    { id: 'c1_34', u: 'v3', v: 'v4', style: 'lapis' },
    { id: 'c1_42', u: 'v4', v: 'v2', style: 'lapis' },
    { id: 'c1_21', u: 'v2', v: 'v1', style: 'lapis' },
    { id: 'c1_32', u: 'v3', v: 'v2', style: 'lapis' },
    { id: 'c3_68', u: 'v6', v: 'v8', style: 'teal' },
    { id: 'c3_87', u: 'v8', v: 'v7', style: 'teal' },
    { id: 'c3_76', u: 'v7', v: 'v6', style: 'teal' },
  ],
  steps: [
    {
      title: 'سه مؤلفه‌ی همبندی مجزا ($\\omega(G) = 3$)',
      caption: 'رأس $v_5$ هیچ یالی ندارد اما خودش یک مؤلفه‌ی کامل است! پس $G[V_1], G[V_2], G[V_3]$ مؤلفه‌های همبندی $G$ هستند.',
      partitionHalos: [
        { id: 'comp-1', nodeIds: ['v1', 'v2', 'v3', 'v4'], color: 'lapis', label: 'V₁ (۴ رأس)' },
        { id: 'comp-2', nodeIds: ['v5'], color: 'clay', label: 'V₂ = {v₅}' },
        { id: 'comp-3', nodeIds: ['v6', 'v7', 'v8'], color: 'teal', label: 'V₃ (مثلث)' },
      ],
      activeNodes: ['v5'],
      nodeBadges: { v5: 'رأس ایزوله (deg=0)' },
    },
  ],
};

// Textbook Ch 1 Ex 2 (p. 44): Two 8-vertex graphs with IDENTICAL degree sequence (3,3,3,3,2,2,2,2) yet NOT isomorphic!
const EX2_NODES_8 = [
  { id: 'a1', label: '1', x2d: 85, y2d: 35, x3d: -1.6, y3d: 0.9, z3d: -0.9, group: 'lapis' as const },
  { id: 'a2', label: '2', x2d: 275, y2d: 35, x3d: 1.6, y3d: 0.9, z3d: -0.9, group: 'lapis' as const },
  { id: 'a3', label: '3', x2d: 275, y2d: 185, x3d: 1.6, y3d: -0.7, z3d: 0.9, group: 'lapis' as const },
  { id: 'a4', label: '4', x2d: 85, y2d: 185, x3d: -1.6, y3d: -0.7, z3d: 0.9, group: 'lapis' as const },
  { id: 'b1', label: '5', x2d: 135, y2d: 72, x3d: -0.8, y3d: 0.5, z3d: -0.45, group: 'gold' as const },
  { id: 'b2', label: '6', x2d: 225, y2d: 72, x3d: 0.8, y3d: 0.5, z3d: -0.45, group: 'gold' as const },
  { id: 'b3', label: '7', x2d: 225, y2d: 148, x3d: 0.8, y3d: -0.3, z3d: 0.45, group: 'gold' as const },
  { id: 'b4', label: '8', x2d: 135, y2d: 148, x3d: -0.8, y3d: -0.3, z3d: 0.45, group: 'gold' as const },
];

export const CH1_EX2_NONISO_LEFT: GraphSpec = {
  id: 'ch1-ex2-noniso-a',
  title: 'تمرین ۲ ص ۴۴ (گراف چپ) · هم‌درجه ولی غیریک‌ریخت',
  subtitle: 'دنباله‌ی درجات $(3,3,3,3,2,2,2,2)$ · دو پلِ متصل به دو گوشه‌ی مجاور پایین',
  nodes: EX2_NODES_8,
  edges: [
    { id: 'o1', u: 'a1', v: 'a2' },
    { id: 'o2', u: 'a2', v: 'a3' },
    { id: 'o3', u: 'a3', v: 'a4', style: 'clay' },
    { id: 'o4', u: 'a4', v: 'a1' },
    { id: 'i1', u: 'b1', v: 'b2' },
    { id: 'i2', u: 'b2', v: 'b3' },
    { id: 'i3', u: 'b3', v: 'b4', style: 'clay' },
    { id: 'i4', u: 'b4', v: 'b1' },
    { id: 'br1', u: 'a4', v: 'b4', style: 'gold' },
    { id: 'br2', u: 'a3', v: 'b3', style: 'gold' },
  ],
  steps: [
    {
      title: 'گراف اول: تشکیل دورِ $C_4$ تماماً با رئوس درجه‌ی ۳',
      caption: 'چهار رأسِ درجه‌ی ۳ ($3, 4, 7, 8$) یک دور به طول ۴ (سفالی و طلایی) تشکیل می‌دهند و هر رأس درجه‌ی ۲ دقیقاً یک همسایه‌ی درجه‌ی ۲ دارد!',
      activeNodes: ['a3', 'a4', 'b3', 'b4'],
      activeEdges: ['o3', 'i3', 'br1', 'br2'],
      nodeBadges: { a4: 'deg=3', a3: 'deg=3', a1: 'deg=2' },
    },
  ],
};

export const CH1_EX2_NONISO_RIGHT: GraphSpec = {
  id: 'ch1-ex2-noniso-b',
  title: 'تمرین ۲ ص ۴۴ (گراف راست) · هم‌درجه ولی غیریک‌ریخت',
  subtitle: 'همان دنباله‌ی درجات $(3,3,3,3,2,2,2,2)$ · دو پلِ روی قطر مخالف',
  nodes: EX2_NODES_8,
  edges: [
    { id: 'o1', u: 'a1', v: 'a2' },
    { id: 'o2', u: 'a2', v: 'a3' },
    { id: 'o3', u: 'a3', v: 'a4' },
    { id: 'o4', u: 'a4', v: 'a1' },
    { id: 'i1', u: 'b1', v: 'b2' },
    { id: 'i2', u: 'b2', v: 'b3' },
    { id: 'i3', u: 'b3', v: 'b4' },
    { id: 'i4', u: 'b4', v: 'b1' },
    { id: 'br1', u: 'a2', v: 'b2', style: 'gold' },
    { id: 'br2', u: 'a4', v: 'b4', style: 'gold' },
  ],
  steps: [
    {
      title: 'گراف دوم: رئوس درجه‌ی ۳ فقط دو یال مجزا دارند ($2K_2$)',
      caption: 'در اینجا هر رأس درجه‌ی ۲ (مثل $1$) به دو رأس درجه‌ی ۳ ($2$ و $4$) وصل است و هیچ دو رأس درجه‌ی ۲ مجاور نیستند؛ پس با گراف چپ یک‌ریخت نیست!',
      activeNodes: ['a2', 'b2', 'a4', 'b4'],
      activeEdges: ['br1', 'br2'],
      nodeBadges: { a1: 'همسایه‌هایش هر دو deg=3!', a2: 'deg=3', a4: 'deg=3' },
    },
  ],
};

// Havel-Hakimi Example 1-2-6 Graph realizing (5,3,3,3,2,2,1,1)
export const HAVEL_HAKIMI_GRAPH: GraphSpec = {
  id: 'havel-hakimi-ex-1-2-6',
  title: 'مثال ۱-۲-۶ کتاب · تحقق دنباله‌ی گرافی $(5,3,3,3,2,2,1,1)$',
  subtitle: 'اتصال $v_1$ (درجه‌ی $5$) به $5$ رأسِ بزرگ‌تر بعدی و ساخت تدریجی گراف ساده',
  nodes: [
    { id: 'v1', label: 'v1 (5)', x2d: 180, y2d: 36, x3d: 0, y3d: 1.25, z3d: -1.1, group: 'gold' },
    { id: 'v2', label: 'v2 (3)', x2d: 265, y2d: 62, x3d: 1.5, y3d: 0.7, z3d: -0.6, group: 'lapis' },
    { id: 'v3', label: 'v3 (3)', x2d: 295, y2d: 122, x3d: 2.0, y3d: -0.1, z3d: 0.3, group: 'lapis' },
    { id: 'v4', label: 'v4 (3)', x2d: 245, y2d: 180, x3d: 1.1, y3d: -0.7, z3d: 1.0, group: 'lapis' },
    { id: 'v5', label: 'v5 (2)', x2d: 155, y2d: 185, x3d: -0.5, y3d: -0.8, z3d: 1.1, group: 'teal' },
    { id: 'v6', label: 'v6 (2)', x2d: 85, y2d: 150, x3d: -1.7, y3d: -0.3, z3d: 0.5, group: 'teal' },
    { id: 'v7', label: 'v7 (1)', x2d: 65, y2d: 92, x3d: -2.0, y3d: 0.4, z3d: -0.3, group: 'clay' },
    { id: 'v8', label: 'v8 (1)', x2d: 105, y2d: 48, x3d: -1.3, y3d: 0.9, z3d: -0.8, group: 'clay' },
  ],
  edges: [
    { id: 'e12', u: 'v1', v: 'v2', style: 'gold' },
    { id: 'e13', u: 'v1', v: 'v3', style: 'gold' },
    { id: 'e14', u: 'v1', v: 'v4', style: 'gold' },
    { id: 'e15', u: 'v1', v: 'v5', style: 'gold' },
    { id: 'e16', u: 'v1', v: 'v6', style: 'gold' },
    { id: 'e23', u: 'v2', v: 'v3', style: 'lapis' },
    { id: 'e24', u: 'v2', v: 'v4', style: 'lapis' },
    { id: 'e34', u: 'v3', v: 'v4', style: 'lapis' },
    { id: 'e57', u: 'v5', v: 'v7', style: 'teal' },
    { id: 'e68', u: 'v6', v: 'v8', style: 'teal' },
  ],
  steps: [
    {
      title: 'گام ۱: دنباله‌ی کاهش‌یافته‌ی $d\' = (2,2,2,1,1,1,1)$',
      caption: 'اگر $d\'$ یک گراف ساده‌ی $G\'$ داشته باشد (مثلث $v_2 v_3 v_4$ با یال‌های باقی‌مانده + $v_5 v_7$ و $v_6 v_8$) بدون $v_1$ می‌سازیم.',
      hiddenNodes: ['v1'],
      hiddenEdges: ['e12', 'e13', 'e14', 'e15', 'e16'],
      activeNodes: ['v2', 'v3', 'v4'],
      nodeBadges: { v2: 'باقی: ۲', v3: 'باقی: ۲', v5: 'باقی: ۱' },
    },
    {
      title: 'گام ۲: افزودن $v_1$ و اتصال به ۵ رأسِ بزرگ‌تر بعدی',
      caption: 'رأس جدید $v_1$ به $v_2,v_3,v_4,v_5,v_6$ وصل می‌شود و دقیقاً دنباله‌ی $(5,3,3,3,2,2,1,1)$ را می‌سازد!',
      activeNodes: ['v1'],
      activeEdges: ['e12', 'e13', 'e14', 'e15', 'e16'],
      staggerDrawEdges: ['e12', 'e13', 'e14', 'e15', 'e16'],
      nodeBadges: { v1: 'deg = 5' },
    },
  ],
};
