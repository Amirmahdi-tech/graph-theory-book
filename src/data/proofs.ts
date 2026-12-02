import type { GraphSpec } from '../types/graph';
import type { ProofSpec } from '../types/proof';
import { LECTURE01_MULTIGRAPH } from './graphs';

/* ============================================================
   Dedicated Bespoke 3D Choreography Graphs for Each Proof
   (GraphNode.label / GraphEdge.label stay plain text for SVG/CanvasTexture)
   ============================================================ */

const DEGREE_SUM_PROOF_GRAPH: GraphSpec = {
  ...LECTURE01_MULTIGRAPH,
  id: 'proof-handshaking-graph',
  title: 'اثبات لم دست‌دادن روی گراف با طوقه و یال چندگانه',
  subtitle: 'شمارش سرِ یال‌ها روی گراف $G$ با طوقه‌های $i, j$ و یال‌های موازی $e, f$',
  steps: [
    {
      title: 'گام ۱: تعریف درجه‌ی هر رأس با طوقه و یال موازی',
      caption: 'روی رئوس $u$ و $v$ هم یال موازی هست و هم طوقه (طوقه ۲ بار روی رأسش شمرده می‌شود).',
      activeNodes: ['u', 'v'],
      activeEdges: ['i', 'j'],
      cameraPos: [0, 3.8, 6.6],
      cameraTarget: [0, 0.2, 0],
    },
    {
      title: 'گام ۲: پالس ۲سره روی هر یال ($\\sum \\deg(v) = 2|E|$)',
      caption: 'پالس انرژی نشان می‌دهد هر یالِ پیوندی ۱+۱ و هر طوقه ۲ واحد به مجموع درجات اضافه می‌کند.',
      activeEdges: ['e', 'f', 'g', 'h', 'i', 'j'],
      pulseEdges: ['e', 'g', 'h', 'i', 'j', 'n'],
      cameraPos: [0.3, 3.5, 7.0],
      cameraTarget: [0, 0, 0],
    },
  ],
};

const EVEN_ODD_PROOF_GRAPH: GraphSpec = {
  id: 'proof-even-odd-graph',
  title: 'افراز رئوس به درجات زوج ($V_1$) و فرد ($V_2$)',
  nodes: [
    { id: 'v1', label: 'v1 (deg=2)', x2d: 85, y2d: 65, x3d: -1.6, y3d: 0.7, z3d: -0.6, group: 'teal' },
    { id: 'v2', label: 'v2 (deg=3)', x2d: 180, y2d: 50, x3d: 0, y3d: 1.0, z3d: -0.8, group: 'clay' },
    { id: 'v3', label: 'v3 (deg=3)', x2d: 275, y2d: 65, x3d: 1.6, y3d: 0.7, z3d: -0.6, group: 'clay' },
    { id: 'v4', label: 'v4 (deg=2)', x2d: 115, y2d: 165, x3d: -1.1, y3d: -0.6, z3d: 0.8, group: 'teal' },
    { id: 'v5', label: 'v5 (deg=2)', x2d: 245, y2d: 165, x3d: 1.1, y3d: -0.6, z3d: 0.8, group: 'teal' },
  ],
  edges: [
    { id: 'eo1', u: 'v1', v: 'v2' },
    { id: 'eo2', u: 'v1', v: 'v4' },
    { id: 'eo3', u: 'v2', v: 'v3', style: 'gold' },
    { id: 'eo4', u: 'v2', v: 'v4' },
    { id: 'eo5', u: 'v3', v: 'v5' },
    { id: 'eo6', u: 'v4', v: 'v5' },
  ],
  steps: [
    {
      title: 'گام ۱: رنگ‌آمیزی رئوس زوج (سبز) و فرد (سفالی)',
      caption: 'هر رأس یا در $V_1$ (درجه‌ی زوج) است یا در $V_2$ (درجه‌ی فرد).',
      activeNodes: ['v1', 'v4', 'v5'],
    },
    {
      title: 'گام ۲: جداسازی فضایی $V_1$ و $V_2$ در $2|E|$',
      caption: 'بخش سبز ($V_1$) در سمت چپ و بخش سفالی ($V_2$) در سمت راست جمع می‌شوند؛ سمت چپ زوج است.',
      morphPositions: {
        v1: [-2.3, 0.7, -0.4],
        v4: [-2.1, -0.6, 0.7],
        v5: [-1.4, 0.0, 0.2],
        v2: [1.8, 0.8, -0.5],
        v3: [1.9, -0.5, 0.6],
      },
      activeNodes: ['v2', 'v3'],
      pulseEdges: ['eo3'],
      cameraPos: [0.4, 3.3, 6.8],
      cameraTarget: [0.3, 0.1, 0],
    },
    {
      title: 'گام ۳: نتیجه برای تعداد اعضای $V_2$',
      caption: 'جمع اعداد فرد فقط با تعداد زوج از جملات می‌تواند زوج شود؛ پس $|V_2|$ زوج است.',
      morphPositions: {
        v1: [-2.3, 0.7, -0.4],
        v4: [-2.1, -0.6, 0.7],
        v5: [-1.4, 0.0, 0.2],
        v2: [1.8, 0.8, -0.5],
        v3: [1.9, -0.5, 0.6],
      },
      activeNodes: ['v2', 'v3'],
      activeEdges: ['eo3'],
      cutFlashNodes: ['v2', 'v3'],
      cameraPos: [1.6, 3.0, 5.4],
      cameraTarget: [1.8, 0.1, 0],
    },
  ],
};

const COMPLEMENT_DIAM_PROOF_GRAPH: GraphSpec = {
  id: 'proof-complement-diam-graph',
  title: 'اثبات $\\operatorname{diam}(G) \\ge 3 \\implies \\operatorname{diam}(G^c) \\le 3$',
  nodes: [
    { id: 'u', label: 'u', x2d: 55, y2d: 115, x3d: -2.2, y3d: 0.2, z3d: 0.2, group: 'gold' },
    { id: 'x', label: 'x', x2d: 140, y2d: 65, x3d: -0.7, y3d: 0.9, z3d: -0.6, group: 'lapis' },
    { id: 'y', label: 'y', x2d: 220, y2d: 165, x3d: 0.7, y3d: -0.7, z3d: 0.7, group: 'teal' },
    { id: 'v', label: 'v', x2d: 305, y2d: 115, x3d: 2.2, y3d: 0.2, z3d: 0.2, group: 'gold' },
  ],
  edges: [
    { id: 'gx', u: 'u', v: 'x', label: 'G', style: 'lapis' },
    { id: 'xy', u: 'x', v: 'y', label: 'G', style: 'lapis' },
    { id: 'yv', u: 'y', v: 'v', label: 'G', style: 'lapis' },
    // Complement edges in G^c
    { id: 'uv_c', u: 'u', v: 'v', label: 'uv (Gᶜ)', curve: -0.45, style: 'gold' },
    { id: 'uy_c', u: 'u', v: 'y', label: 'Gᶜ', style: 'teal' },
    { id: 'vx_c', u: 'v', v: 'x', label: 'Gᶜ', style: 'teal' },
  ],
  steps: [
    {
      title: 'گام ۱: در $G$، فاصله‌ی $d_G(u,v) = 3 \\ge 3$',
      caption: 'رئوس $u$ و $v$ در $G$ هیچ همسایه‌ی مشترکی ندارند ($x$ فقط به $u$ و $y$ فقط به $v$ وصل است).',
      hiddenEdges: ['uv_c', 'uy_c', 'vx_c'],
      activeNodes: ['u', 'v'],
      activeEdges: ['gx', 'xy', 'yv'],
    },
    {
      title: 'گام ۲: تبدیل به مکمل $G^c$ و پلِ $uv$',
      caption: 'یال‌های $G$ حذف و یال‌های $G^c$ رسم می‌شوند؛ هر رأسِ دیگر حتماً در $G^c$ به $u$ یا $v$ وصل است و $uv \\in E(G^c)$.',
      hiddenEdges: ['gx', 'xy', 'yv'],
      cutFlashEdges: ['gx', 'xy', 'yv'],
      activeNodes: ['u', 'v'],
      activeEdges: ['uv_c', 'uy_c', 'vx_c'],
    },
    {
      title: 'گام ۳: مسیر به طول حداکثر ۳ بین هر $x$ و $y$ در $G^c$',
      caption: 'در بدترین حالت بین $x$ و $y$ مسیر $x - v - u - y$ دقیقاً به طول ۳ در $G^c$ وجود دارد.',
      hiddenEdges: ['gx', 'xy', 'yv'],
      activeEdges: ['vx_c', 'uv_c', 'uy_c'],
      walkSequence: [
        { nodeId: 'x' },
        { nodeId: 'v', edgeId: 'vx_c' },
        { nodeId: 'u', edgeId: 'uv_c' },
        { nodeId: 'y', edgeId: 'uy_c' },
      ],
      cameraPos: [0, 3.4, 6.5],
      cameraTarget: [0, 0.2, 0],
    },
  ],
};

const MIN_DEG_PATH_PROOF_GRAPH: GraphSpec = {
  id: 'proof-min-deg-path-graph',
  title: 'مسیر ماکسیمال $P$ وقتی $\\delta(G) \\ge k$',
  nodes: [
    { id: 'v0', label: 'v0 (=u)', x2d: 55, y2d: 115, x3d: -2.2, y3d: 0.2, z3d: 0.2, group: 'gold' },
    { id: 'v1', label: 'v1', x2d: 120, y2d: 115, x3d: -1.1, y3d: 0.5, z3d: -0.3, group: 'lapis' },
    { id: 'v2', label: 'v2', x2d: 185, y2d: 115, x3d: 0, y3d: 0.6, z3d: -0.4, group: 'lapis' },
    { id: 'v3', label: 'v3 (vi)', x2d: 250, y2d: 115, x3d: 1.1, y3d: 0.4, z3d: 0.2, group: 'teal' },
    { id: 'v4', label: 'v4', x2d: 310, y2d: 115, x3d: 2.2, y3d: 0.1, z3d: 0.5 },
    { id: 'out', label: 'بیرون P', x2d: 55, y2d: 42, x3d: -2.2, y3d: 1.3, z3d: -1.0, group: 'clay' },
  ],
  edges: [
    { id: 'p01', u: 'v0', v: 'v1', style: 'lapis' },
    { id: 'p12', u: 'v1', v: 'v2', style: 'lapis' },
    { id: 'p23', u: 'v2', v: 'v3', style: 'lapis' },
    { id: 'p34', u: 'v3', v: 'v4', style: 'lapis' },
    { id: 'e_out', u: 'v0', v: 'out', label: 'ناممکن', style: 'clay' },
    { id: 'back', u: 'v0', v: 'v3', label: 'v0 vi', curve: -0.55, style: 'gold' },
  ],
  steps: [
    {
      title: 'گام ۱: انتخاب مسیر ماکسیمال $P = v_0 v_1 \\dots v_l$',
      caption: 'مسیر $P$ از سرهایش قابل امتداد نیست؛ هیچ همسایه‌ی بیرونی برای $v_0$ نمی‌تواند وجود داشته باشد.',
      hiddenEdges: ['back'],
      activeEdges: ['p01', 'p12', 'p23', 'p34'],
      activeNodes: ['v0'],
    },
    {
      title: 'گام ۲: حبس همه‌ی همسایه‌های $v_0$ درون $V(P)$',
      caption: 'همسایه‌ی بیرونی حذف می‌شود (ماکسیمال بودن $P$)؛ پس تمام $\\ge k$ همسایه‌ی $v_0$ داخل $P$ هستند ($l \\ge k$).',
      hiddenNodes: ['out'],
      hiddenEdges: ['e_out'],
      cutFlashNodes: ['out'],
      cutFlashEdges: ['e_out'],
      activeNodes: ['v0', 'v1', 'v3'],
      activeEdges: ['p01', 'back'],
    },
    {
      title: 'گام ۳: دور $v_0 v_1 \\dots v_i v_0$ به طول $i+1 \\ge k+1$',
      caption: 'ذره‌ی متحرک روی دور بسته‌شده توسط دورترین همسایه $v_i$ می‌چرخد.',
      hiddenNodes: ['out'],
      hiddenEdges: ['e_out'],
      activeEdges: ['p01', 'p12', 'p23', 'back'],
      edgeColors: { p01: 'gold', p12: 'gold', p23: 'gold', back: 'gold' },
      walkSequence: [
        { nodeId: 'v0' },
        { nodeId: 'v1', edgeId: 'p01' },
        { nodeId: 'v2', edgeId: 'p12' },
        { nodeId: 'v3', edgeId: 'p23' },
        { nodeId: 'v0', edgeId: 'back' },
      ],
    },
  ],
};

const REGULAR_BIPARTITE_PROOF_GRAPH: GraphSpec = {
  id: 'proof-regular-bipartite-graph',
  title: 'دوبارشمارش یال‌ها در گراف دوبخشی $r$-منتظم ($K_{3,3}$)',
  nodes: [
    { id: 'x1', label: 'x1', x2d: 95, y2d: 50, x3d: -1.6, y3d: 0.9, z3d: -0.9, group: 'lapis' },
    { id: 'x2', label: 'x2', x2d: 180, y2d: 50, x3d: 0, y3d: 0.9, z3d: -0.9, group: 'lapis' },
    { id: 'x3', label: 'x3', x2d: 265, y2d: 50, x3d: 1.6, y3d: 0.9, z3d: -0.9, group: 'lapis' },
    { id: 'y1', label: 'y1', x2d: 95, y2d: 170, x3d: -1.6, y3d: -0.7, z3d: 0.9, group: 'gold' },
    { id: 'y2', label: 'y2', x2d: 180, y2d: 170, x3d: 0, y3d: -0.7, z3d: 0.9, group: 'gold' },
    { id: 'y3', label: 'y3', x2d: 265, y2d: 170, x3d: 1.6, y3d: -0.7, z3d: 0.9, group: 'gold' },
  ],
  edges: [
    { id: 'x1y1', u: 'x1', v: 'y1' },
    { id: 'x1y2', u: 'x1', v: 'y2' },
    { id: 'x1y3', u: 'x1', v: 'y3' },
    { id: 'x2y1', u: 'x2', v: 'y1' },
    { id: 'x2y2', u: 'x2', v: 'y2' },
    { id: 'x2y3', u: 'x2', v: 'y3' },
    { id: 'x3y1', u: 'x3', v: 'y1' },
    { id: 'x3y2', u: 'x3', v: 'y2' },
    { id: 'x3y3', u: 'x3', v: 'y3' },
  ],
  steps: [
    {
      title: 'گام ۱: شمردن یال‌ها از سمت بخش $X$',
      caption: 'از هر رأس در بخش لاجوردی $X$ دقیقاً $r=3$ یال خارج می‌شود: $|E(G)| = r|X|$.',
      activeNodes: ['x1', 'x2', 'x3'],
      pulseEdges: ['x1y1', 'x1y2', 'x2y2', 'x2y3', 'x3y1', 'x3y3'],
      cameraPos: [0, 3.8, 6.4],
      cameraTarget: [0, 0.3, -0.3],
    },
    {
      title: 'گام ۲: شمردن از سمت $Y$ و مساوی‌گذاری $r|X| = r|Y|$',
      caption: 'هر رأس در بخش طلایی $Y$ نیز $r=3$ یال دارد؛ پس $r|X| = r|Y| \\implies |X| = |Y|$.',
      activeNodes: ['y1', 'y2', 'y3'],
      edgeColors: {
        x1y1: 'gold', x1y2: 'gold', x1y3: 'gold',
        x2y1: 'gold', x2y2: 'gold', x2y3: 'gold',
        x3y1: 'gold', x3y2: 'gold', x3y3: 'gold',
      },
      pulseEdges: ['x1y1', 'x2y1', 'x2y2', 'x3y2', 'x3y3', 'x1y3'],
      cameraPos: [0.5, 3.2, 6.6],
      cameraTarget: [0, -0.2, 0.3],
    },
  ],
};

const TREE_PATH_PROOF_GRAPH: GraphSpec = {
  id: 'proof-tree-unique-path',
  title: 'اثبات یکتابودن مسیر در درخت',
  nodes: [
    { id: 'u', label: 'u', x2d: 55, y2d: 110, x3d: -2.2, y3d: 0.2, z3d: 0, group: 'lapis' },
    { id: 'x', label: 'x', x2d: 140, y2d: 60, x3d: -0.8, y3d: 0.9, z3d: -0.7, group: 'gold' },
    { id: 'y', label: 'y', x2d: 220, y2d: 60, x3d: 0.8, y3d: 0.9, z3d: -0.7, group: 'gold' },
    { id: 'z', label: 'z', x2d: 180, y2d: 165, x3d: 0, y3d: -0.8, z3d: 0.9, group: 'teal' },
    { id: 'v', label: 'v', x2d: 305, y2d: 110, x3d: 2.2, y3d: 0.2, z3d: 0, group: 'lapis' },
  ],
  edges: [
    { id: 'p1', u: 'u', v: 'x', label: 'P' },
    { id: 'e', u: 'x', v: 'y', label: 'e', style: 'clay' },
    { id: 'p2', u: 'y', v: 'v', label: 'P' },
    { id: 'q1', u: 'u', v: 'z', label: 'Q', style: 'teal' },
    { id: 'q2', u: 'z', v: 'v', label: 'Q', style: 'teal' },
  ],
  steps: [
    {
      title: 'گام ۱: فرض خلف دو مسیر $P$ و $Q$ بین $u$ و $v$',
      caption: 'مسیر بالایی ($P$) و مسیر پایینی ($Q$) دو $(u,v)$-مسیر متمایزند.',
      activeNodes: ['u', 'v'],
      activeEdges: ['p1', 'e', 'p2', 'q1', 'q2'],
      pulseEdges: ['p1', 'e', 'p2', 'q1', 'q2'],
    },
    {
      title: 'گام ۲: یافتن یال متمایز $e=xy$ و حذف آن',
      caption: 'یال $e$ با جرقه‌ی برش حذف می‌شود؛ اما در $(P\\cup Q)-e$ هنوز از $x$ به $y$ مسیر $P\'$ هست!',
      hiddenEdges: ['e'],
      cutFlashEdges: ['e'],
      activeNodes: ['x', 'y'],
      pulseEdges: ['p1', 'q1', 'q2', 'p2'],
    },
    {
      title: 'گام ۳: افزودن $e$ و تشکیل دور $P\' + e$ (تناقض!)',
      caption: 'یال $e$ دوباره رسم می‌شود و دورِ $P\' + e$ بسته می‌شود؛ در حالی که درخت بدون دور است!',
      activeEdges: ['p1', 'p2', 'q1', 'q2', 'e'],
      edgeColors: { e: 'clay', p1: 'clay', p2: 'clay', q1: 'clay', q2: 'clay' },
      walkSequence: [
        { nodeId: 'x' },
        { nodeId: 'u', edgeId: 'p1' },
        { nodeId: 'z', edgeId: 'q1' },
        { nodeId: 'v', edgeId: 'q2' },
        { nodeId: 'y', edgeId: 'p2' },
        { nodeId: 'x', edgeId: 'e' },
      ],
    },
  ],
};

const TREE_IND_GRAPH: GraphSpec = {
  id: 'proof-tree-edges-n-1',
  title: 'اثبات استقرایی $|E(T)| = |V(T)| - 1$',
  nodes: [
    { id: 'a', label: 'a', x2d: 60, y2d: 65, x3d: -2.1, y3d: 0.8, z3d: -0.6 },
    { id: 'u', label: 'u', x2d: 135, y2d: 115, x3d: -0.9, y3d: 0.1, z3d: 0.1, group: 'gold' },
    { id: 'b', label: 'b', x2d: 60, y2d: 170, x3d: -2.1, y3d: -0.6, z3d: 0.8 },
    { id: 'v', label: 'v', x2d: 225, y2d: 115, x3d: 0.9, y3d: 0.1, z3d: 0.1, group: 'teal' },
    { id: 'c', label: 'c', x2d: 300, y2d: 65, x3d: 2.1, y3d: 0.8, z3d: -0.6 },
    { id: 'd', label: 'd', x2d: 300, y2d: 170, x3d: 2.1, y3d: -0.6, z3d: 0.8 },
  ],
  edges: [
    { id: 't1a', u: 'a', v: 'u', style: 'lapis' },
    { id: 't1b', u: 'b', v: 'u', style: 'lapis' },
    { id: 'uv', u: 'u', v: 'v', label: 'uv', style: 'clay' },
    { id: 't2a', u: 'v', v: 'c', style: 'teal' },
    { id: 't2b', u: 'v', v: 'd', style: 'teal' },
  ],
  steps: [
    {
      title: 'گام ۱: پایه و فرض استقراء روی درخت $k$-رأسی $T$',
      caption: 'برای $n=1$ درخت $K_1$ است و $|E|=0=1-1$. برای $k\\ge 2$ یک یال دلخواه $uv$ را انتخاب می‌کنیم.',
      activeEdges: ['uv'],
      pulseEdges: ['uv'],
    },
    {
      title: 'گام ۲: حذف یال $uv$ $\\leftarrow$ دو مؤلفه‌ی درختی $T_1$ و $T_2$',
      caption: 'یال $uv$ با جرقه‌ی برش قطع می‌شود و $T-uv$ به دو درخت کوچک‌تر $T_1$ و $T_2$ می‌شکند.',
      hiddenEdges: ['uv'],
      cutFlashEdges: ['uv'],
      splitComponents: {
        a: [-2.6, 0.8, -0.6],
        u: [-1.4, 0.1, 0.1],
        b: [-2.6, -0.6, 0.8],
        v: [1.4, 0.1, 0.1],
        c: [2.6, 0.8, -0.6],
        d: [2.6, -0.6, 0.8],
      },
    },
    {
      title: 'گام ۳: جمع‌زدن با فرض استقراء',
      caption: 'یال $uv$ دوباره وصل می‌شود: $|E(T_1)| + |E(T_2)| + 1 = (|V(T_1)|-1) + (|V(T_2)|-1) + 1 = |V(T)| - 1$.',
      activeNodes: ['a', 'u', 'b', 'v', 'c', 'd'],
      pulseEdges: ['t1a', 't1b', 'uv', 't2a', 't2b'],
    },
  ],
};

const TWO_LEAVES_PROOF_GRAPH: GraphSpec = {
  id: 'proof-two-leaves-graph',
  title: 'حداقل دو برگ (درجه‌ی ۱) در هر درخت غیربدیهی',
  nodes: [
    { id: 'l1', label: 'برگ l1', x2d: 55, y2d: 60, x3d: -2.2, y3d: 0.9, z3d: -0.6, group: 'gold' },
    { id: 'l2', label: 'برگ l2', x2d: 55, y2d: 170, x3d: -2.2, y3d: -0.7, z3d: 0.7, group: 'gold' },
    { id: 'x', label: 'x (deg=3)', x2d: 145, y2d: 115, x3d: -0.7, y3d: 0.1, z3d: 0, group: 'lapis' },
    { id: 'y', label: 'y (deg=2)', x2d: 225, y2d: 115, x3d: 0.8, y3d: 0.1, z3d: 0, group: 'lapis' },
    { id: 'l3', label: 'برگ l3', x2d: 305, y2d: 115, x3d: 2.2, y3d: 0.3, z3d: -0.3, group: 'gold' },
  ],
  edges: [
    { id: 'e1', u: 'l1', v: 'x' },
    { id: 'e2', u: 'l2', v: 'x' },
    { id: 'e3', u: 'x', v: 'y' },
    { id: 'e4', u: 'y', v: 'l3' },
  ],
  steps: [
    {
      title: 'گام ۱: همبندی یعنی هر رأس حداقل درجه‌ی ۱ دارد',
      caption: 'هیچ رأس ایزوله‌ای ($\\deg = 0$) در درخت همبندِ $n\\ge 2$ وجود ندارد.',
      activeNodes: ['l1', 'l2', 'x', 'y', 'l3'],
      pulseEdges: ['e1', 'e2', 'e3', 'e4'],
    },
    {
      title: 'گام ۲: درخشش برگ‌های اجباری با $\\sum \\deg(v) = 2n - 2$',
      caption: 'میانگین درجه از ۲ کمتر است ($2 - \\frac{2}{n}$)، پس دست‌کم ۲ برگ طلایی با $\\deg=1$ حتمی‌اند.',
      activeNodes: ['l1', 'l2', 'l3'],
      edgeColors: { e1: 'gold', e2: 'gold', e4: 'gold' },
      cameraPos: [0, 3.2, 6.4],
      cameraTarget: [0, 0.1, 0],
    },
  ],
};

const UNIQUE_CYCLE_GRAPH: GraphSpec = {
  id: 'proof-unique-cycle-T-plus-e',
  title: 'دور یکتا در $T + e$ و ویژگی یال برشی',
  nodes: [
    { id: '1', label: 'u', x2d: 85, y2d: 110, x3d: -1.8, y3d: 0.1, z3d: 0, group: 'gold' },
    { id: '2', label: 'a', x2d: 145, y2d: 55, x3d: -0.6, y3d: 0.9, z3d: -0.6 },
    { id: '3', label: 'b', x2d: 215, y2d: 55, x3d: 0.6, y3d: 0.9, z3d: -0.6 },
    { id: '4', label: 'v', x2d: 275, y2d: 110, x3d: 1.8, y3d: 0.1, z3d: 0, group: 'gold' },
    { id: '5', label: 'w', x2d: 180, y2d: 175, x3d: 0, y3d: -0.7, z3d: 0.9 },
  ],
  edges: [
    { id: 't1', u: '1', v: '2', style: 'teal' },
    { id: 't2', u: '2', v: '3', style: 'teal' },
    { id: 't3', u: '3', v: '4', style: 'teal' },
    { id: 't4', u: '2', v: '5' },
    { id: 'e_new', u: '1', v: '4', label: 'e', style: 'clay' },
  ],
  steps: [
    {
      title: 'گام ۱: اگر $e$ روی دور باشد، با حذفش همبند می‌ماند',
      caption: 'بین $u$ و $v$ هنوز مسیر کمربندی $u-a-b-v$ باقی می‌ماند (پالس سبز)، پس $e$ برشی نیست.',
      hiddenEdges: ['e_new'],
      cutFlashEdges: ['e_new'],
      activeEdges: ['t1', 't2', 't3'],
      pulseEdges: ['t1', 't2', 't3'],
    },
    {
      title: 'گام ۲: افزودن $e$ دور یکتا می‌سازد (ولی یال آویز $aw$ برشی است)',
      caption: 'یال $e=uv$ دورِ طلاییِ یکتا می‌سازد؛ در مقابل یال $t_4=aw$ که روی هیچ دوری نیست با حذفش $w$ را جدا می‌کند!',
      activeEdges: ['t1', 't2', 't3', 'e_new'],
      edgeColors: { e_new: 'clay', t1: 'gold', t2: 'gold', t3: 'gold' },
      walkSequence: [
        { nodeId: '1' },
        { nodeId: '2', edgeId: 't1' },
        { nodeId: '3', edgeId: 't2' },
        { nodeId: '4', edgeId: 't3' },
        { nodeId: '1', edgeId: 'e_new' },
      ],
    },
  ],
};

const CUT_VERTEX_NONCUT_PROOF_GRAPH: GraphSpec = {
  id: 'proof-cut-vertex-noncut-graph',
  title: 'رأس برشی در درخت و حداقل ۲ رأس غیربرشی در $G$',
  nodes: [
    { id: 'u', label: 'u (برگ)', x2d: 60, y2d: 110, x3d: -2.1, y3d: 0.2, z3d: 0.3, group: 'teal' },
    { id: 'x', label: 'x (داخلی)', x2d: 145, y2d: 110, x3d: -0.7, y3d: 0.3, z3d: -0.2, group: 'clay' },
    { id: 'y', label: 'y (داخلی)', x2d: 225, y2d: 110, x3d: 0.8, y3d: 0.3, z3d: -0.2, group: 'clay' },
    { id: 'w', label: 'w (برگ)', x2d: 300, y2d: 70, x3d: 2.1, y3d: 0.9, z3d: -0.6, group: 'teal' },
    { id: 'z', label: 'z (برگ)', x2d: 300, y2d: 165, x3d: 2.0, y3d: -0.7, z3d: 0.8, group: 'teal' },
  ],
  edges: [
    { id: 'ux', u: 'u', v: 'x', style: 'lapis' },
    { id: 'xy', u: 'x', v: 'y', style: 'lapis' },
    { id: 'yw', u: 'y', v: 'w', style: 'lapis' },
    { id: 'yz', u: 'y', v: 'z', style: 'lapis' },
    // Extra graph chords outside spanning tree T
    { id: 'c_uw', u: 'u', v: 'y', label: 'غیر T', style: 'dashed' },
    { id: 'c_wz', u: 'w', v: 'z', label: 'غیر T', style: 'dashed' },
  ],
  steps: [
    {
      title: 'گام ۱: در درخت $T$، رئوس داخلی برشی‌اند ولی برگ $u$ برشی نیست',
      caption: 'حذف رأس داخلی $x$ درخت را ۲ تکه می‌کند؛ اما برگِ سبز $u$ بدون دور است و با حذفش درخت همبند می‌ماند.',
      hiddenEdges: ['c_uw', 'c_wz', 'ux', 'xy'],
      hiddenNodes: ['x'],
      cutFlashNodes: ['x'],
      splitComponents: {
        u: [-2.6, 0.2, 0.3],
        y: [1.1, 0.3, -0.2],
        w: [2.4, 0.9, -0.6],
        z: [2.3, -0.7, 0.8],
      },
    },
    {
      title: 'گام ۲: انتقال از درخت فراگیر $T$ به کل گراف $G$',
      caption: 'وقتی برگ $u$ را حذف کنیم، اسکلت $T-u$ همبند است؛ پس با برگشتن یال‌های دیگرِ $G$، گراف $G-u$ حتماً همبند می‌ماند!',
      hiddenNodes: ['u'],
      hiddenEdges: ['ux', 'c_uw'],
      cutFlashNodes: ['u'],
      activeNodes: ['w', 'z'],
      activeEdges: ['xy', 'yw', 'yz', 'c_wz'],
      pulseEdges: ['xy', 'yw', 'yz', 'c_wz'],
    },
  ],
};

const DEL_CONTRACT_PROOF_GRAPH: GraphSpec = {
  id: 'proof-del-contract-graph',
  title: 'رابطه‌ی حذف و انقباض یال: $\\tau(G) = \\tau(G-e) + \\tau(G\\cdot e)$',
  nodes: [
    { id: '1', label: '1', x2d: 180, y2d: 40, x3d: 0, y3d: 1.4, z3d: -0.4, group: 'lapis' },
    { id: '2', label: 'u', x2d: 100, y2d: 135, x3d: -1.3, y3d: 0, z3d: 0.4, group: 'gold' },
    { id: '3', label: 'v', x2d: 260, y2d: 135, x3d: 1.3, y3d: 0, z3d: 0.4, group: 'teal' },
    { id: '4', label: '4', x2d: 180, y2d: 190, x3d: 0, y3d: -1.0, z3d: 1.0 },
  ],
  edges: [
    { id: 'a', u: '1', v: '2', label: 'a', style: 'lapis' },
    { id: 'b', u: '1', v: '3', label: 'b', style: 'lapis' },
    { id: 'e', u: '2', v: '3', label: 'e', style: 'clay' },
    { id: 'c', u: '2', v: '4', label: 'c', style: 'teal' },
    { id: 'd', u: '3', v: '4', label: 'd', style: 'teal' },
  ],
  steps: [
    {
      title: 'گام ۱: دسته‌ی اول ($G - e$) — درختان بدون یال $e$',
      caption: 'یال $e$ حذف می‌شود؛ هر درخت فراگیرِ فاقد $e$ در $G$ دقیقاً یک درخت فراگیر در $G-e$ است.',
      hiddenEdges: ['e'],
      cutFlashEdges: ['e'],
      activeEdges: ['a', 'b', 'c'],
      edgeColors: { a: 'teal', b: 'teal', c: 'teal' },
    },
    {
      title: 'گام ۲: دسته‌ی دوم ($G \\cdot e$) — انقباض دو سر یال $e$',
      caption: 'دو رأس $u$ و $v$ روی هم منقبض می‌شوند تا درختان شامل $e$ در تناظر یک‌به‌یک با $G\\cdot e$ شمرده شوند.',
      hiddenEdges: ['e'],
      contractEdge: { edgeId: 'e', keepNode: '2', mergeNode: '3' },
      activeNodes: ['2'],
      pulseEdges: ['a', 'b', 'c', 'd'],
      cameraPos: [-0.4, 3.3, 6.2],
      cameraTarget: [-0.4, 0.2, 0.2],
    },
  ],
};

const CAYLEY_PRUFER_PROOF_GRAPH: GraphSpec = {
  id: 'proof-cayley-prufer-graph',
  title: 'تناظر یک‌به‌یک درخت نشان‌دار با کد پرفر',
  nodes: [
    { id: '1', label: '1', x2d: 60, y2d: 65, x3d: -2.0, y3d: 0.9, z3d: -0.6, group: 'gold' },
    { id: '2', label: '2', x2d: 60, y2d: 165, x3d: -2.0, y3d: -0.7, z3d: 0.7, group: 'gold' },
    { id: '4', label: '4', x2d: 175, y2d: 115, x3d: -0.2, y3d: 0.2, z3d: 0, group: 'lapis' },
    { id: '5', label: '5', x2d: 265, y2d: 115, x3d: 1.3, y3d: 0.2, z3d: 0, group: 'teal' },
    { id: '3', label: '3', x2d: 315, y2d: 175, x3d: 2.3, y3d: -0.6, z3d: 0.8, group: 'gold' },
  ],
  edges: [
    { id: 'e14', u: '1', v: '4', style: 'lapis' },
    { id: 'e24', u: '2', v: '4', style: 'lapis' },
    { id: 'e45', u: '4', v: '5', style: 'teal' },
    { id: 'e35', u: '3', v: '5', style: 'teal' },
  ],
  steps: [
    {
      title: 'گام ۱: درخت نشان‌دار با $n=5$ رأس ($n-2 = 3$ جایگاه کد)',
      caption: 'درخت روی برچسب‌های $\\{1, 2, 3, 4, 5\\}$؛ کوچک‌ترین برگِ فعلی رأس $1$ است.',
      activeNodes: ['1', '4'],
      pulseEdges: ['e14', 'e24', 'e45', 'e35'],
    },
    {
      title: 'گام ۲ (Encode): هرس کوچک‌ترین برگ $1$ و ثبت همسایه‌اش $4$',
      caption: 'کوچک‌ترین برگ ($1$) قطع و حذف می‌شود و برچسب همسایه‌اش ($4$) در دنباله‌ی پرفر $(4, 4, 5)$ ثبت می‌گردد.',
      hiddenNodes: ['1'],
      hiddenEdges: ['e14'],
      cutFlashNodes: ['1'],
      cutFlashEdges: ['e14'],
      activeNodes: ['4', '2'],
      edgeColors: { e24: 'gold' },
    },
    {
      title: 'گام ۳ (Decode): بازسازی یکتا با کمترین عدد غایب',
      caption: 'همه‌ی یال‌ها با وصل‌کردن کوچک‌ترین عضوِ غایب در ادامه‌ی کد پرفر به همسایه‌ی متناظر دوباره رسم می‌شوند!',
      activeNodes: ['1', '2', '3', '4', '5'],
      activeEdges: ['e14', 'e24', 'e45', 'e35'],
      edgeColors: { e14: 'teal', e24: 'teal', e45: 'teal', e35: 'teal' },
    },
  ],
};

const BIPARTITE_PROOF_GRAPH: GraphSpec = {
  id: 'proof-bipartite-odd-cycle',
  title: 'اثبات دوطرفه‌ی قضیه‌ی گراف دوبخشی',
  nodes: [
    { id: 'u', label: 'u (d=0)', x2d: 180, y2d: 35, x3d: 0, y3d: 1.4, z3d: -1.0, group: 'lapis' },
    { id: 'a', label: 'a (d=1)', x2d: 115, y2d: 85, x3d: -1.2, y3d: 0.7, z3d: -0.4, group: 'gold' },
    { id: 'z', label: 'z (مشترک)', x2d: 180, y2d: 105, x3d: 0, y3d: 0.4, z3d: 0, group: 'teal' },
    { id: 'v', label: 'v ∈ X', x2d: 105, y2d: 175, x3d: -1.3, y3d: -0.6, z3d: 1.0, group: 'lapis' },
    { id: 'w', label: 'w ∈ X', x2d: 255, y2d: 175, x3d: 1.3, y3d: -0.6, z3d: 1.0, group: 'lapis' },
  ],
  edges: [
    { id: 'ua', u: 'u', v: 'a' },
    { id: 'az', u: 'a', v: 'z' },
    { id: 'zv', u: 'z', v: 'v', label: 'P′', style: 'lapis' },
    { id: 'zw', u: 'z', v: 'w', label: 'Q′', style: 'gold' },
    { id: 'vw', u: 'v', v: 'w', label: 'vw (فرضی)', style: 'clay' },
  ],
  steps: [
    {
      title: 'گام ۱: موج فاصله‌سنجی BFS از $u$ و افراز به $X$ و $Y$',
      caption: 'موج‌های حلقه‌ای فاصله از $u$ پخش می‌شوند؛ فاصله‌ی زوج در $X$ (لاجوردی) و فرد در $Y$ (طلایی) قرار می‌گیرد.',
      hiddenEdges: ['vw'],
      activeNodes: ['u'],
      waveOriginNode: 'u',
      cameraPos: [0, 3.8, 6.8],
      cameraTarget: [0, 0.2, 0],
    },
    {
      title: 'گام ۲: فرض خلف یال $vw$ درون بخش $X$ و آخرین رأس مشترک $z$',
      caption: 'کوتاه‌ترین $(u,v)$-مسیر ($P$) و $(u,w)$-مسیر ($Q$) در آخرین رأس مشترک $z$ به هم می‌رسند.',
      activeNodes: ['z', 'v', 'w'],
      activeEdges: ['ua', 'az', 'zv', 'zw'],
      pulseEdges: ['ua', 'az', 'zv', 'zw'],
    },
    {
      title: 'گام ۳: هم‌طول بودن تا $z$ و هم‌زوجیت بودن $P\'$ و $Q\'$',
      caption: 'بخش $(u,z)$ از $P$ و $Q$ هم‌طول‌اند؛ پس $P\'$ و $Q\'$ هم‌زوجیت‌اند و $|P\'|+|Q\'|$ زوج است.',
      activeNodes: ['z', 'v', 'w'],
      activeEdges: ['zv', 'zw'],
      cameraPos: [0, 2.8, 5.2],
      cameraTarget: [0, -0.2, 0.5],
    },
    {
      title: 'گام ۴: بسته‌شدن دور فرد $P\'^{-1}Q\'wv$ $\\leftarrow$ تناقض!',
      caption: 'با اضافه‌شدن یال فرضی $vw$، ذره‌ی نورانی یک دورِ فرد را می‌چرخد و به تناقض می‌رسیم!',
      activeEdges: ['zv', 'zw', 'vw'],
      edgeColors: { zv: 'clay', zw: 'clay', vw: 'clay' },
      walkSequence: [
        { nodeId: 'z' },
        { nodeId: 'v', edgeId: 'zv' },
        { nodeId: 'w', edgeId: 'vw', repeatWarning: 'edge' },
        { nodeId: 'z', edgeId: 'zw' },
      ],
    },
  ],
};

const WHITNEY_PROOF_GRAPH: GraphSpec = {
  id: 'proof-whitney-induction',
  title: 'اثبات نامساوی ویتنی $\\kappa \\le \\kappa\' \\le \\delta$',
  nodes: [
    { id: 'u', label: 'u', x2d: 85, y2d: 85, x3d: -1.6, y3d: 0.5, z3d: -0.5, group: 'lapis' },
    { id: 'u2', label: 'u′', x2d: 85, y2d: 155, x3d: -1.6, y3d: -0.5, z3d: 0.7, group: 'lapis' },
    { id: 's', label: 'S', x2d: 180, y2d: 155, x3d: 0, y3d: -0.4, z3d: 0.7, group: 'gold' },
    { id: 'v', label: 'v', x2d: 275, y2d: 85, x3d: 1.6, y3d: 0.5, z3d: -0.5, group: 'teal' },
    { id: 'v2', label: 'v′', x2d: 275, y2d: 155, x3d: 1.6, y3d: -0.5, z3d: 0.7, group: 'teal' },
  ],
  edges: [
    { id: 'uu2', u: 'u', v: 'u2' },
    { id: 'u2s', u: 'u2', v: 's' },
    { id: 'sv2', u: 's', v: 'v2' },
    { id: 'vv2', u: 'v', v: 'v2' },
    { id: 'e', u: 'u', v: 'v', label: 'e ∈ E′', style: 'clay' },
  ],
  steps: [
    {
      title: 'گام ۱: اثبات $\\kappa\'(G) \\le \\delta(G)$',
      caption: 'یال‌های واقع بر رأس با کمینه‌درجه‌ی $\\delta$ آن رأس را جدا می‌کنند؛ پس $\\delta$-برش یالی داریم.',
      activeNodes: ['u'],
      activeEdges: ['uu2', 'e'],
      pulseEdges: ['uu2', 'e'],
      cameraPos: [-0.8, 3.4, 6.2],
      cameraTarget: [-0.6, 0.2, 0],
    },
    {
      title: 'گام ۲: حذف یال $e$ از $k$-برش یالی مینیمم ($H = G - e$)',
      caption: 'با برش یال $e$، گراف $H = G - e$ دارای $\\kappa\'(H) = k - 1$ و طبق فرض استقراء $\\kappa(H) \\le k - 1$ است.',
      hiddenEdges: ['e'],
      cutFlashEdges: ['e'],
      activeNodes: ['s'],
    },
    {
      title: 'گام ۳: بررسی برش رأسی $S$ از $H$ (یا $S$ یا $S\\cup\\{v\\}$)',
      caption: 'اگر $G-S$ همبند باشد، یال $e$ یال برشی $G-S$ است و با افزودن یک سرِ $e$ گراف ناهمبند می‌شود.',
      hiddenNodes: ['s'],
      hiddenEdges: ['u2s', 'sv2'],
      cutFlashNodes: ['s'],
      activeNodes: ['u', 'v'],
      activeEdges: ['e'],
      edgeColors: { e: 'gold' },
    },
    {
      title: 'گام ۴: نتیجه‌ی نهایی $\\kappa(G) \\le \\kappa\'(G) \\le \\delta(G)$',
      caption: 'در هر دو حالت $\\kappa(G) \\le \\kappa(H) + 1 \\le k = \\kappa\'(G)$ برقرار است.',
      activeNodes: ['u', 's', 'v'],
      activeEdges: ['e', 'uu2', 'vv2', 'u2s', 'sv2'],
      edgeColors: { e: 'teal', uu2: 'teal', vv2: 'teal' },
      pulseEdges: ['e', 'uu2', 'vv2'],
    },
  ],
};

const TNK_PROOF_GRAPH: GraphSpec = {
  id: 'proof-tnk-double-count',
  title: 'اثبات دوبارشمارش $T(n, k)$',
  nodes: [
    { id: 'v', label: 'v', x2d: 90, y2d: 110, x3d: -1.6, y3d: 0, z3d: 0, group: 'lapis' },
    { id: 'w', label: 'w', x2d: 190, y2d: 70, x3d: 0.2, y3d: 0.8, z3d: -0.5, group: 'teal' },
    { id: 'z', label: 'z', x2d: 280, y2d: 45, x3d: 1.8, y3d: 1.2, z3d: -0.8, group: 'gold' },
    { id: 'x', label: 'x', x2d: 185, y2d: 165, x3d: 0.2, y3d: -0.7, z3d: 0.8 },
  ],
  edges: [
    { id: 'vw', u: 'v', v: 'w' },
    { id: 'vx', u: 'v', v: 'x' },
    { id: 'wz', u: 'w', v: 'z', label: 'wz', style: 'clay' },
    { id: 'vz', u: 'v', v: 'z', label: 'vz', style: 'gold' },
  ],
  steps: [
    {
      title: 'گام ۱: درخت $A$ ($\\deg_A(v) = k - 1$)',
      caption: 'رأس $v$ درجه‌ی $k-1$ دارد؛ یالِ غیرواقع بر $v$ یعنی $wz$ را انتخاب می‌کنیم.',
      hiddenEdges: ['vz'],
      activeEdges: ['wz'],
      activeNodes: ['w', 'z'],
    },
    {
      title: 'گام ۲ (از سمت $A$): حذف $wz$ و اتصال $(n-k)$تایی $vz$',
      caption: 'رأس غیرمجاور $z$ در $A$ با $n-k$ انتخاب به $v$ وصل می‌شود تا درخت $B$ ساخته شود.',
      hiddenEdges: ['wz'],
      cutFlashEdges: ['wz'],
      activeEdges: ['vz'],
      edgeColors: { vz: 'teal' },
    },
    {
      title: 'گام ۳ (از سمت $B$): شکستن به $k$ مؤلفه و بازگشت به $A$',
      caption: 'در $B$ با حذف $v$ تعداد $k$ درخت $T_i$ می‌ماند و برای هر یالِ $v w_i$، $(n-1-n_i)$ انتخاب بازگشت به $A$ هست.',
      hiddenNodes: ['v'],
      hiddenEdges: ['vw', 'vx', 'vz'],
      cutFlashNodes: ['v'],
      activeNodes: ['w', 'z', 'x'],
      edgeColors: { wz: 'gold' },
    },
    {
      title: 'گام ۴: ضرب تلسکوپی از $T(n, n-1) = 1$',
      caption: 'از رابطه‌ی $(n-k)T(n,k-1) = (n-1)(k-1)T(n,k)$ فرمول بسته نتیجه می‌شود.',
      hiddenEdges: ['wz'],
      activeNodes: ['v', 'w', 'z', 'x'],
      activeEdges: ['vw', 'vx', 'vz'],
      edgeColors: { vw: 'gold', vx: 'gold', vz: 'gold' },
      pulseEdges: ['vw', 'vx', 'vz'],
    },
  ],
};

/* ============================================================
   All 15 Midterm Proofs — 100% KaTeX Formatted
   ============================================================ */

export const PROOFS: Record<string, ProofSpec> = {
  handshaking: {
    id: 'proof-handshaking',
    title: '۱. قضیه‌ی مجموع درجات (لم دست‌دادن)',
    sourceRef: 'جزوه‌ی ۵ · کتاب ص ۱۶',
    techniqueTag: 'شمارش دوگانه (وقوع)',
    goldenIdea: 'هر یال پیوندی دو انتها دارد و هر طوقه ۲ بار روی رأسش شمرده می‌شود؛ پس هر یال سهم ۲ در مجموع درجات دارد.',
    statementText: 'برای هر گراف دلخواه $G$ داریم:',
    statementTex: '\\sum_{v \\in V(G)} \\deg(v) = 2|E(G)|',
    graphSpec: DEGREE_SUM_PROOF_GRAPH,
    steps: [
      {
        id: 'hs-1',
        title: 'نقش هر یال در تعریف درجه',
        text: 'درجه‌ی رأس $v$ برابر تعداد دفعاتی است که یال‌های گراف بر $v$ واقع می‌شوند (یک طوقه روی $v$ دو بار شمرده می‌شود).',
        whyExplanation: 'وقتی روی رأس می‌ایستیم و سرِ رشته‌های متصل به آن را می‌شماریم، دو سر یک طوقه هر دو به همین رأس وصل‌اند؛ پس ۲ به درجه اضافه می‌کند.',
        sceneStepIndex: 0,
      },
      {
        id: 'hs-2',
        title: 'شمارش از دیدگاه یال‌ها',
        text: 'هر یال پیوندی $e = uv$ دقیقاً ۱ واحد به $\\deg(u)$ و ۱ واحد به $\\deg(v)$ می‌افزاید (جمعاً ۲ واحد). هر طوقه نیز ۲ واحد به درجه‌ی رأس خودش می‌افزاید.',
        mathTex: '\\sum_{v \\in V(G)} \\deg(v) = \\sum_{e \\in E(G)} 2 = 2|E(G)|',
        whyExplanation: 'به جای اینکه دور رئوس بگردیم و یال‌ها را بشماریم، به هر یال نگاه می‌کنیم و ۲ سرش را علامت می‌زنیم؛ این همان جمع کردن ستون‌های ماتریس وقوع $M$ است که جمع هر ستونش ۲ است!',
        sceneStepIndex: 1,
        keyPivotQuestion: {
          prompt: 'چرا حتی با وجود طوقه و یال موازی، رابطه‌ی $\\sum \\deg(v) = 2|E|$ برقرار است؟',
          options: [
            'چون طوقه درجه را ۱ حساب می‌کند',
            'چون طوقه ۲ واحد به درجه‌ی رأسش اضافه می‌کند و یال موازی هم مثل یال عادی ۲ انتها دارد',
            'فقط در گراف‌های ساده برقرار است',
          ],
          correctIndex: 1,
          explanation: 'برخلاف برخی تصورات غلط، لم دست‌دادن برای همه‌ی گراف‌های ساده و چندگانه و طوقه‌دار برقرار است.',
        },
      },
    ],
    examSheetLines: [
      { text: 'هر یال پیوندی روی دو رأس انتهایی متمایز واقع است و ۱ به درجه‌ی هر یک می‌افزاید (در کل ۲ واحد).' },
      { text: 'هر طوقه روی یک رأس ۲ بار شمرده می‌شود و ۲ واحد به درجه‌ی آن رأس می‌افزاید.' },
      { text: 'بنابراین با شمارش سرِ تمام یال‌ها داریم:', tex: '\\sum_{v \\in V(G)} \\deg(v) = 2|E(G)|' },
    ],
  },

  evenOddVertices: {
    id: 'proof-even-odd-vertices',
    title: '۲. نتیجه‌ی لم دست‌دادن: زوج‌بودن تعداد رئوس فرد',
    sourceRef: 'جزوه‌ی ۵ · ص ۱',
    techniqueTag: 'افراز + هم‌نهشتی زوجیت',
    goldenIdea: 'رئوس را به دو دسته‌ی زوج ($V_1$) و فرد ($V_2$) تقسیم کن؛ جمع $V_1$ و طرف راست هر دو زوج‌اند، پس جمع $V_2$ هم زوج است!',
    statementText: 'در هر گراف، تعداد رئوس با درجه‌ی فرد عددی زوج است.',
    graphSpec: EVEN_ODD_PROOF_GRAPH,
    steps: [
      {
        id: 'eo-1',
        title: 'افراز $V(G)$ به رئوس زوج و فرد',
        text: 'مجموعه‌های $V_1$ (رئوس با درجه‌ی زوج) و $V_2$ (رئوس با درجه‌ی فرد) را تعریف می‌کنیم.',
        mathTex: 'V_1 = \\{u \\mid \\deg(u) \\text{ زوج}\\}, \\quad V_2 = \\{u \\mid \\deg(u) \\text{ فرد}\\}',
        whyExplanation: 'هر عدد صحیح یا زوج است یا فرد؛ پس هیچ رأسی بیرون نمی‌ماند و $V_1 \\cup V_2 = V(G)$.',
        sceneStepIndex: 0,
      },
      {
        id: 'eo-2',
        title: 'تجزیه‌ی مجموع لم دست‌دادن',
        text: 'طبق لم دست‌دادن، مجموع درجات روی $V_1$ به اضافه‌ی مجموع درجات روی $V_2$ برابر $2|E(G)|$ است.',
        mathTex: '\\sum_{v \\in V_1} \\deg(v) + \\sum_{v \\in V_2} \\deg(v) = 2|E(G)|',
        whyExplanation: 'سمت راست $2|E(G)|$ حتماً زوج است. جمعِ چند عدد زوج در $V_1$ نیز حتماً زوج است.',
        sceneStepIndex: 1,
      },
      {
        id: 'eo-3',
        title: 'نتیجه‌گیری برای $|V_2|$',
        text: 'بنابراین $\\sum_{v\\in V_2} \\deg(v)$ نیز عددی زوج است. چون تمام جملات این جمع فرد هستند، تعداد جملات یعنی $|V_2|$ باید زوج باشد.',
        whyExplanation: 'جمع $k$ عدد فرد فقط وقتی زوج می‌شود که $k$ زوج باشد (مثل $3+5=8$ ولی $3+5+7=15$).',
        sceneStepIndex: 2,
        keyPivotQuestion: {
          prompt: 'از اینکه مجموع درجات رئوسِ $V_2$ زوج شد، چرا نتیجه می‌گیریم $|V_2|$ زوج است؟',
          options: [
            'چون همه‌ی رئوس $V_2$ درجه صفر دارند',
            'چون هر عضو $V_2$ درجه‌ی فرد دارد و جمعِ تعداد فردی عدد فرد، فرد می‌شود',
            'چون $|E|$ همیشه زوج است',
          ],
          correctIndex: 1,
          explanation: 'جمع فردتایی اعداد فرد همیشه فرد است؛ پس برای زوج‌شدن جمع، تعداد رئوس $V_2$ حتماً باید زوج باشد.',
        },
      },
    ],
    examSheetLines: [
      { text: 'قرار می‌دهیم $V_1 = \\{u : \\deg(u) \\text{ زوج}\\}$ و $V_2 = \\{u : \\deg(u) \\text{ فرد}\\}$.' },
      { text: 'طبق لم دست‌دادن:', tex: '\\sum_{v\\in V_1}\\deg(v) + \\sum_{v\\in V_2}\\deg(v) = 2|E(G)|' },
      { text: 'چون $2|E(G)|$ و $\\sum_{v\\in V_1} \\deg(v)$ هر دو زوج‌اند، $\\sum_{v\\in V_2} \\deg(v)$ نیز زوج است.' },
      { text: 'از آنجا که همه‌ی جملات اخیر فرد هستند، تعدادشان یعنی $|V_2|$ عددی زوج خواهد بود.' },
    ],
  },

  complementDiam: {
    id: 'proof-complement-diam',
    title: '۳. اگر قطر $G$ بیش از ۲ باشد، قطر مکملش حداکثر ۳ است',
    sourceRef: 'جزوه‌ی ۴ · ص ۱',
    techniqueTag: 'بررسی جفت رئوس + همسایه مشترک',
    goldenIdea: 'رأس‌های $u$ و $v$ با فاصله‌ی $\\ge 3$ هیچ همسایه‌ی مشترکی در $G$ ندارند؛ پس هر رأسِ سوم $x$ در مکمل به حداقل یکی از $u$ یا $v$ وصل است!',
    statementText: 'نشان دهید اگر $\\operatorname{diam}(G) \\ge 3$ باشد، آنگاه $\\operatorname{diam}(G^c) \\le 3$.',
    statementTex: '\\operatorname{diam}(G) \\ge 3 \\implies \\operatorname{diam}(G^c) \\le 3',
    graphSpec: COMPLEMENT_DIAM_PROOF_GRAPH,
    steps: [
      {
        id: 'cd-1',
        title: 'یافتن دو رأس $u$ و $v$ با فاصله‌ی حداقل ۳',
        text: 'چون $\\operatorname{diam}(G) \\ge 3$، دو رأس $u$ و $v$ وجود دارند که $d_G(u,v) \\ge 3$؛ پس $uv \\notin E(G)$ و هیچ همسایه‌ی مشترکی در $G$ ندارند.',
        whyExplanation: 'اگر $u$ و $v$ همسایه‌ی مشترکِ $x$ می‌داشتند، مسیر $u-x-v$ به طول ۲ می‌ساختند و $d_G(u,v) \\le 2$ می‌شد!',
        sceneStepIndex: 0,
      },
      {
        id: 'cd-2',
        title: 'اتصال هر رأسِ دیگر $x$ به $\\{u,v\\}$ در مکمل $G^c$',
        text: 'برای هر رأس دلخواه $x \\in V \\setminus \\{u,v\\}$، در $G$ حداکثر با یکی از $u$ یا $v$ مجاور است؛ پس در $G^c$ حداقل با یکی از $\\{u,v\\}$ مجاور است و خود $u$ و $v$ هم در $G^c$ مجاورند.',
        whyExplanation: 'در $G$ نمی‌تواند هم به $u$ و هم به $v$ وصل باشد، پس در $G^c$ حتماً حداقل یکی از یال‌های $xu$ یا $xv$ وجود دارد.',
        sceneStepIndex: 1,
        keyPivotQuestion: {
          prompt: 'چرا برای هر جفت رأسِ دلخواه $x$ و $y$، در $G^c$ مسیری به طول حداکثر ۳ بینشان هست؟',
          options: [
            'چون $x$ و $y$ هر دو در $G^c$ مستقیماً به هم وصل‌اند',
            'چون $x$ به یکی از $\\{u,v\\}$ وصل است، $y$ هم به یکی از $\\{u,v\\}$ وصل است، و $u$ و $v$ هم در $G^c$ به هم وصل‌اند',
            'چون $G$ همبند است',
          ],
          correctIndex: 1,
          explanation: 'بدترین حالت این است که $x$ به $u$ وصل باشد و $y$ به $v$؛ مسیر $x - u - v - y$ دقیقاً طول ۳ دارد!',
        },
      },
      {
        id: 'cd-3',
        title: 'نتیجه‌ی نهایی قطر مکمل',
        text: 'در نتیجه بین هر دو رأس دلخواه $x$ و $y$ در $G^c$ مسیری از $\\{u, v\\}$ به طول حداکثر ۳ وجود دارد؛ پس $\\operatorname{diam}(G^c) \\le 3$.',
        whyExplanation: 'بیشترین فاصله بین هر دو رأس در $G^c$ از ۳ تجاوز نمی‌کند، یعنی قطر $G^c$ حداکثر ۳ است.',
        sceneStepIndex: 2,
      },
    ],
    examSheetLines: [
      { text: 'چون $\\operatorname{diam}(G) \\ge 3$، دو رأس $u$ و $v$ در $G$ با فاصله‌ی $\\ge 3$ وجود دارند؛ لذا $uv \\notin E(G)$ و هیچ همسایه‌ی مشترکی در $G$ ندارند.' },
      { text: 'پس هر رأس $x \\in V\\setminus\\{u,v\\}$ در $G$ با حداکثر یکی از $u,v$ مجاور است؛ در نتیجه در $G^c$ با حداقل یکی از $\\{u,v\\}$ مجاور است و $uv \\in E(G^c)$.' },
      { text: 'بنابراین بین هر دو رأس دلخواه $x, y$ در $G^c$، مسیری از درون $\\{u,v\\}$ به طول حداکثر ۳ موجود است؛ یعنی $\\operatorname{diam}(G^c) \\le 3$.' },
    ],
  },

  minDegreePathCycle: {
    id: 'proof-min-deg-path-cycle',
    title: '۴. وجود مسیر طول $k$ و دور طول $k+1$ وقتی $\\delta(G) \\ge k$',
    sourceRef: 'مثال ۱-۵-۳ کتاب ص ۲۴',
    techniqueTag: 'مسیر ماکسیمال (اکسترمال)',
    goldenIdea: 'یک مسیر «ماکسیمال» $P$ بردار! تمام همسایه‌های سرِ انتهاییِ $P$ مجبورند داخل خود $P$ باشند (وگرنه مسیر درازتر می‌شد)!',
    statementText: 'اگر $G$ گرافی ساده با $\\delta(G) \\ge k$ باشد، شامل مسیری به طول حداقل $k$ است؛ و اگر $k \\ge 2$، شامل دوری به طول حداقل $k+1$ است.',
    graphSpec: MIN_DEG_PATH_PROOF_GRAPH,
    steps: [
      {
        id: 'md-1',
        title: 'انتخاب یک مسیر ماکسیمال $P$',
        text: 'فرض کنیم $P = v_0v_1\\dots v_l$ یک مسیر ماکسیمال در $G$ باشد (یعنی قابل امتداد از دو سر نباشد) و $u = v_0$ یکی از دو سرِ آن باشد.',
        whyExplanation: 'منظور از ماکسیمال نه لزوماً طولانی‌ترین در کل گراف، بلکه مسیری است که هیچ همسایه‌ای خارج از رئوس خودش در دو سر ندارد.',
        sceneStepIndex: 0,
      },
      {
        id: 'md-2',
        title: 'حبس‌شدن همه‌ی همسایه‌های $u$ در $V(P)$',
        text: 'همه‌ی همسایه‌های رأس $u$ باید در $V(P)$ باشند؛ در غیر این صورت با افزودن همسایه‌ی بیرونی به $u$، مسیر $P$ طولانی‌تر می‌شد.',
        whyExplanation: 'چون $u$ حداقل $k$ همسایه‌ی متمایز دارد (گراف ساده است) و همگی در $V(P)\\setminus\\{u\\}$ هستند، $V(P)$ حداقل $k+1$ رأس و طول $l \\ge k$ دارد.',
        sceneStepIndex: 1,
        keyPivotQuestion: {
          prompt: 'اگر $u$ آخرین همسایه‌اش در مسیر $P$ را در اندیس $v_i$ (با بیشترین $i$) داشته باشد، چه دوری ساخته می‌شود؟',
          options: [
            'دور $v_0v_1\\dots v_iv_0$ به طول $i+1 \\ge k+1$',
            'فقط یک مثلث می‌سازد',
            'دور نمی‌سازد چون جهت‌دار است',
          ],
          correctIndex: 0,
          explanation: 'چون $u$ به $k$ رأسِ $v_1,\\dots,v_i$ متصل است، بزرگ‌ترین اندیس $i$ حتماً حداقل $k$ است ($i \\ge k$)؛ پس دورِ $v_0\\dots v_iv_0$ طول حداقل $k+1$ دارد!',
        },
      },
      {
        id: 'md-3',
        title: 'ساخت دور به طول حداقل $k+1$ وقتی $k \\ge 2$',
        text: 'اگر $v_i$ دورترین همسایه‌ی $u=v_0$ روی مسیر $P$ باشد، حتماً $i \\ge k$ است؛ پس $v_0v_1\\dots v_iv_0$ یک دور به طول $i+1 \\ge k+1$ است.',
        whyExplanation: 'شرط $k \\ge 2$ برای این است که رأس $u$ غیر از $v_1$ همسایه‌ی دیگری در مسیر داشته باشد و یالِ تکراری $u-v_1$ دور نشود!',
        sceneStepIndex: 2,
      },
    ],
    examSheetLines: [
      { text: 'فرض کنیم $P = v_0v_1\\dots v_l$ یک مسیر ماکسیمال در $G$ باشد. تمام همسایه‌های $v_0$ باید در $V(P)$ باشند (وگرنه $P$ ماکسیمال نبود).' },
      { text: 'چون $G$ ساده و $\\deg(v_0) \\ge k$ است، $v_0$ حداقل $k$ همسایه‌ی متمایز در $P\\setminus\\{v_0\\}$ دارد؛ پس $P$ حداقل $k+1$ رأس و طول حداقل $k$ دارد.' },
      { text: 'اگر $k \\ge 2$ و $i$ بزرگ‌ترین اندیسی باشد که $v_0$ به $v_i$ مجاور است، آنگاه $i \\ge k$ و دور $v_0v_1\\dots v_iv_0$ طولی حداقل $k+1$ دارد.' },
    ],
  },

  bipartiteOddCycle: {
    id: 'proof-bipartite-odd-cycle',
    title: '۵. مشخصه‌ی گراف دوبخشی (دوبخشی $\\iff$ بدون دور فرد)',
    sourceRef: 'جزوه‌ی ۵ · ص ۱-۲',
    techniqueTag: 'اثبات دوطرفه (افراز با فاصله + آخرین رأس مشترک)',
    goldenIdea: 'طرف رفت: رئوس دور بین $X$ و $Y$ نوسان می‌کنند. طرف برگشت: از $u$ با فاصله‌ی زوج/فرد افراز بساز و با آخرین رأس مشترک $z$ تناقض بگیر!',
    statementText: 'یک گراف دوبخشی است اگر و فقط اگر هیچ دور فردی نداشته باشد.',
    statementTex: 'G \\text{ دوبخشی است} \\iff G \\text{ فاقد دور فرد است}',
    graphSpec: BIPARTITE_PROOF_GRAPH,
    steps: [
      {
        id: 'bp-1',
        title: 'طرف رفت ($\\Rightarrow$): نوسان رئوسِ دور بین $X$ و $Y$',
        text: 'فرض کنیم $G$ دوبخشی با بخش‌های $X, Y$ و $C = v_0v_1\\dots v_kv_0$ یک دور باشد. با فرض $v_0 \\in X$، به تناوب $v_{2i} \\in X$ و $v_{2i+1} \\in Y$ است. چون $v_k$ به $v_0$ مجاور است، $v_k \\in Y$ است؛ پس $k = 2i+1$ و طول دور $k+1$ زوج است.',
        whyExplanation: 'توجه به اندیس‌ها! دور $v_0v_1\\dots v_kv_0$ تعداد $k+1$ یال دارد (نه $k$ یال!). پس چون $v_k \\in Y$ است، $k$ فرد است و طول دور $k+1$ زوج می‌شود.',
        sceneStepIndex: 0,
      },
      {
        id: 'bp-2',
        title: 'طرف برگشت ($\\Leftarrow$): تعریف افراز با کوتاه‌ترین فاصله از $u$',
        text: 'فرض کنیم $G$ همبند و بدون دور فرد باشد و $u \\in V(G)$. مجموعه‌های $X$ و $Y$ را بر حسب زوج و فرد بودن $d(u,x)$ تعریف می‌کنیم.',
        mathTex: 'X=\\{x\\mid d(u,x)\\text{ زوج}\\},\\quad Y=\\{x\\mid d(u,x)\\text{ فرد}\\}',
        whyExplanation: 'برای گراف ناهمبند کافی است هر مؤلفه‌ی همبند را جداگانه همین‌طور دوبخشی کنیم.',
        sceneStepIndex: 0,
      },
      {
        id: 'bp-3',
        title: 'فرض خلف یال $vw$ درون $X$ و انتخاب آخرین رأس مشترک $z$',
        text: 'اگر $v,w \\in X$ باشند، کوتاه‌ترین $(u,v)$-مسیر $P$ و کوتاه‌ترین $(u,w)$-مسیر $Q$ را می‌گیریم و آخرین رأس مشترکشان را $z$ می‌نامیم.',
        whyExplanation: 'چرا $z$ حتماً وجود دارد؟ چون حداقل رأس شروعِ $u$ بین $P$ و $Q$ مشترک است! و «آخرین» مشترک بودن تضمین می‌کند ادامه‌های $P\'$ و $Q\'$ دیگر هیچ رأس مشترکی ندارند و دور می‌سازند.',
        sceneStepIndex: 1,
        keyPivotQuestion: {
          prompt: 'چرا بخش‌های $(u,z)$ در $P$ و $Q$ طول مساوی دارند؟',
          options: [
            'چون در یک درخت هستیم',
            'چون $P$ و $Q$ کوتاه‌ترین مسیرها از $u$ هستند، پس تکه‌ی اولشان هم کوتاه‌ترین $(u,z)$-مسیر است',
            'به طور تصادفی برابرند',
          ],
          correctIndex: 1,
          explanation: 'اگر تکه‌ی $(u,z)$ از $P$ کوتاه‌تر از $Q$ بود، می‌توانستیم آن را جایگزین تکه‌ی اول $Q$ کنیم و به $w$ مسیر کوتاه‌تری بسازیم (خلاف کوتاه‌ترین بودن $Q$)!',
        },
      },
      {
        id: 'bp-4',
        title: 'بستن دور فرد $P\'^{-1}Q\'wv$ و تناقض',
        text: 'بخش‌های $(z,v)$ و $(z,w)$ یعنی $P\'$ و $Q\'$ طولی هم‌زوجیت دارند (پس $|P\'|+|Q\'|$ زوج است). اگر یال $vw$ وجود داشت، $P\'^{-1}Q\'wv$ یک دور فرد می‌ساخت که تناقض است.',
        whyExplanation: 'جمع دو عدد هم‌زوجیت (زوج+زوج یا فرد+فرد) همیشه زوج است؛ با اضافه‌کردن یک یالِ $vw$ طول دور به فرد تبدیل می‌شود!',
        sceneStepIndex: 3,
      },
    ],
    examSheetLines: [
      { text: '($\\Rightarrow$) اگر $G$ دوبخشی با بخش‌های $X,Y$ و $C = v_0v_1\\dots v_kv_0$ دور باشد، با فرض $v_0\\in X$ داریم $v_{2i}\\in X$ و $v_{2i+1}\\in Y$. چون $v_kv_0\\in E(G)$، باید $v_k\\in Y$ پس $k$ فرد و طول دور $k+1$ زوج است.' },
      { text: '($\\Leftarrow$) فرض کنیم $G$ همبند و بدون دور فرد و $u\\in V$ باشد. قرار می‌دهیم:', tex: 'X=\\{x\\mid d(u,x)\\text{ زوج}\\},\\quad Y=\\{x\\mid d(u,x)\\text{ فرد}\\}' },
      { text: 'اگر $v,w\\in X$ مجاور باشند، کوتاه‌ترین $(u,v)$-مسیر $P$ و $(u,w)$-مسیر $Q$ را با آخرین رأس مشترک $z$ می‌گیریم. تکه‌های $(u,z)$ از $P$ و $Q$ هم‌طول‌اند.' },
      { text: 'پس تکه‌های باقی‌مانده‌ی $P\'$ و $Q\'$ هم‌زوجیت‌اند و $P\'^{-1}Q\'wv$ یک دور به طول فرد است (تناقض). به طور مشابه در $Y$ نیز یالی نیست.' },
    ],
  },

  regularBipartite: {
    id: 'proof-regular-bipartite',
    title: '۶. تساوی اندازه‌ی دو بخش در گراف دوبخشی $r$-منتظم',
    sourceRef: 'جزوه‌ی ۴ و ۵ (تمرین تحویلی)',
    techniqueTag: 'دوبارشمارش یال‌ها در دو بخش',
    goldenIdea: 'چون هر یال دقیقاً یک سر در $X$ و یک سر در $Y$ دارد، مجموع درجات $X$ برابر $|E|$ و مجموع درجات $Y$ نیز برابر $|E|$ است.',
    statementText: 'نشان دهید اگر $G$ یک گراف دوبخشی $r$-منتظم ($r \\ge 1$) با بخش‌های $X$ و $Y$ باشد، آنگاه $|X| = |Y|$.',
    statementTex: 'r|X| = |E(G)| = r|Y| \\implies |X| = |Y|',
    graphSpec: REGULAR_BIPARTITE_PROOF_GRAPH,
    steps: [
      {
        id: 'rb-1',
        title: 'شمردن یال‌ها از سمت بخش $X$',
        text: 'چون هر یال دقیقاً یک سر در $X$ دارد و درجه‌ی هر رأس $r$ است، تعداد کل یال‌ها برابر $r|X|$ است.',
        mathTex: '|E(G)| = \\sum_{x \\in X} \\deg(x) = r|X|',
        whyExplanation: 'هیچ یالی داخل $X$ نیست که دوبار شمرده شود و هیچ یالی هم بیرون $X$ نیست که جا بماند!',
        sceneStepIndex: 0,
      },
      {
        id: 'rb-2',
        title: 'شمردن یال‌ها از سمت بخش $Y$ و مساوی‌گذاری',
        text: 'به طور مشابه از سمت $Y$ داریم $|E(G)| = r|Y|$. از تساوی $r|X| = r|Y|$ (برای $r > 0$) نتیجه می‌شود $|X| = |Y|$.',
        whyExplanation: 'نکته‌ی ظریف: اگر $r = 0$ باشد (گراف تهی) می‌تواند $|X| \\neq |Y|$ باشد؛ معمولاً در صورت سوال $r \\ge 1$ منظور است.',
        sceneStepIndex: 1,
        keyPivotQuestion: {
          prompt: 'اگر یک یال بین دو رأس در $X$ می‌بود، این تساوی چه مشکلی پیدا می‌کرد؟',
          options: [
            'در محاسبه‌ی سمت $X$ دو بار شمرده می‌شد',
            'هیچ مشکلی پیش نمی‌آمد',
            'درجه صفر می‌شد',
          ],
          correctIndex: 0,
          explanation: 'دوبخشی بودن دقیقاً تضمین می‌کند که هر یال یک سر در $X$ و یک سر در $Y$ دارد!',
        },
      },
    ],
    examSheetLines: [
      { text: 'چون $G$ دوبخشی با بخش‌های $X$ و $Y$ است، هر یال دقیقاً یک سر در $X$ و یک سر در $Y$ دارد.' },
      { text: 'از آنجا که $G$ از نوع $r$-منتظم است، داریم:', tex: 'r|X| = |E(G)| = r|Y| \\implies |X| = |Y| \\quad (r \\ge 1)' },
    ],
  },

  treeUniquePath: {
    id: 'proof-tree-unique-path',
    title: '۷. یکتابودن مسیر بین هر دو رأس در درخت',
    sourceRef: 'جزوه‌ی ۶ · ص ۱',
    techniqueTag: 'برهان خلف + اتحاد دو مسیر',
    goldenIdea: 'اگر دو مسیر $P$ و $Q$ بین $u$ و $v$ فرق دارند، یک یال $e=xy$ در $P$ هست که در $Q$ نیست؛ با حذف $e$، در $(P\\cup Q)-e$ هنوز $x$ به $y$ وصل است پس $P\'+e$ دور می‌سازد!',
    statementText: 'در درخت، هر دو رأس با یک مسیر یکتا به یکدیگر متصل‌اند.',
    graphSpec: TREE_PATH_PROOF_GRAPH,
    steps: [
      {
        id: 'up-1',
        title: 'فرض خلف دو مسیر متمایز $P$ و $Q$',
        text: 'به برهان خلف فرض کنید $T$ درخت باشد و بین دو رأس $u$ و $v$ دو مسیر متمایز $P$ و $Q$ وجود داشته باشند.',
        whyExplanation: 'وجودِ حداقل یک مسیر به دلیل همبند بودن درخت قطعی است؛ پس فقط یکتابودنش را به خلف می‌بریم.',
        sceneStepIndex: 0,
      },
      {
        id: 'up-2',
        title: 'یافتن یالِ متمایز $e=xy$ و حذف آن',
        text: 'چون $P$ و $Q$ متمایزند، یالی مانند $e = xy$ در $P$ وجود دارد که در $Q$ نیست. حال گراف $(P \\cup Q) - e$ همچنان همبند است.',
        whyExplanation: 'چرا $(P \\cup Q) - e$ همبند است؟ چون در $P$ تکه‌ی $(u,x)$ و $(y,v)$ سالم مانده‌اند و مسیر $Q$ هم $u$ و $v$ را به هم وصل نگه داشته است!',
        sceneStepIndex: 1,
        keyPivotQuestion: {
          prompt: 'چرا بعد از حذف $e = xy$، هنوز مسیری بین $x$ و $y$ در $(P \\cup Q) - e$ وجود دارد؟',
          options: [
            'چون $x$ از طریق $P$ به $u$، سپس از طریق $Q$ به $v$ و بعد از طریق $P$ به $y$ وصل است',
            'چون همه‌ی رئوس به هم وصل‌اند',
            'چون $e$ یک طوقه است',
          ],
          correctIndex: 0,
          explanation: 'مسیر جایگزین از $x$ روی $P$ به $u$ می‌رود، از روی $Q$ به $v$ می‌رسد، و از $v$ روی $P$ به $y$ می‌آید بدون اینکه از $e$ عبور کند!',
        },
      },
      {
        id: 'up-3',
        title: 'ساخت دور $P\' + e$ و تناقض',
        text: 'پس یک $(x,y)$-مسیر $P\'$ در $(P \\cup Q) - e$ وجود دارد و $P\' + e$ یک دور در درخت $T$ خواهد بود که تناقض است.',
        whyExplanation: 'چون $P\'$ هیچ یال تکراری ندارد و $e$ را هم ندارد، افزودن $e$ دو سر $P\'$ را به هم قفل می‌کند و دقیقاً یک دور می‌سازد.',
        sceneStepIndex: 2,
      },
    ],
    examSheetLines: [
      { text: 'به برهان خلف فرض کنید دو $(u,v)$-مسیر متمایز $P$ و $Q$ در درخت $T$ وجود داشته باشند.' },
      { text: 'یالی مانند $e = xy$ در $P$ هست که در $Q$ نیست. گراف $(P\\cup Q)-e$ همبند است پس شامل یک $(x,y)$-مسیر $P\'$ است.' },
      { text: 'آنگاه $P\' + e$ یک دور در گرافِ فاقد دور $T$ خواهد بود که تناقض است.' },
    ],
  },

  treeEdgesCount: {
    id: 'proof-tree-edges-count',
    title: '۸. رابطه‌ی تعداد یال و رأس در درخت: $|E(T)| = |V(T)| - 1$',
    sourceRef: 'جزوه‌ی ۶ · ص ۱-۲',
    techniqueTag: 'استقرای قوی روی تعداد رئوس',
    goldenIdea: 'یک یال $uv$ را حذف کن! چون $uv$ تنها $(u,v)$-مسیر است، $T-uv$ به دو درختِ کوچک‌تر $T_1$ و $T_2$ می‌شکند که فرض استقراء رویشان می‌نشیند.',
    statementText: 'اگر $T$ یک درخت باشد، آنگاه $|E(T)| = |V(T)| - 1$.',
    statementTex: '|E(T)| = |V(T)| - 1',
    graphSpec: TREE_IND_GRAPH,
    steps: [
      {
        id: 'te-1',
        title: 'پایه‌ی استقراء ($|V(T)| = 1$)',
        text: 'برای $|V(T)| = 1$ داریم $T \\cong K_1$ و بدون یال است؛ پس $0 = 1 - 1$ برقرار است.',
        whyExplanation: 'در درخت تک‌رأسی همبند و بدون دور هیچ یالی نیست (طوقه خود یک دور است).',
        sceneStepIndex: 0,
      },
      {
        id: 'te-2',
        title: 'فرض استقراء و شکستن با حذف یال $uv$',
        text: 'فرض کنیم حکم برای تمام درخت‌های با کمتر از $k$ رأس درست باشد و $T$ درختی $k$-رأسی ($k \\ge 2$) باشد. یال دلخواه $uv \\in E(T)$ را حذف می‌کنیم.',
        whyExplanation: 'چون $uv$ تنها $(u,v)$-مسیر در درخت است، در $T-uv$ دیگر هیچ $(u,v)$-مسیری نیست؛ پس $\\omega(T-uv) = 2$ و هر دو مؤلفه $T_1, T_2$ درخت‌اند.',
        sceneStepIndex: 1,
        keyPivotQuestion: {
          prompt: 'چرا مطمئنیم $T - uv$ دقیقاً ۲ مؤلفه دارد و نه ۳ تا؟',
          options: [
            'چون هر رأس یا از طریق مسیر یکتای قبلی به $u$ وصل مانده یا به $v$',
            'چون $T$ کامل است',
            'چون درجه‌ی $u$ برابر ۲ است',
          ],
          correctIndex: 0,
          explanation: 'حذف یک یال از هر گراف همبند حداکثر می‌تواند مؤلفه‌ها را ۱ واحد افزایش دهد (پس ۲ مؤلفه).',
        },
      },
      {
        id: 'te-3',
        title: 'جمع‌زدن یال‌ها با فرض استقراء',
        text: 'هر یک از $T_1$ و $T_2$ کمتر از $k$ رأس دارند، پس طبق فرض استقراء:',
        mathTex: '|E(T)| = |E(T_1)| + |E(T_2)| + 1 = (|V(T_1)|-1) + (|V(T_2)|-1) + 1 = |V(T)| - 1',
        whyExplanation: 'عبارت $+1$ آخر بابت همان یال $uv$ است که حذف کرده بودیم.',
        sceneStepIndex: 2,
      },
    ],
    examSheetLines: [
      { text: 'به استقراء روی $|V(T)|$: برای $|V(T)|=1$ داریم $T\\cong K_1$ و $|E|=0=|V|-1$.' },
      { text: 'فرض کنیم حکم برای $<k$ رأس درست باشد و $T$ درختی $k$-رأسی ($k\\ge 2$) و $uv\\in E(T)$ باشد. چون $uv$ تنها $(u,v)$-مسیر است، $T-uv$ ناهمبند و دارای دو مؤلفه‌ی درختی $T_1$ و $T_2$ (با $<k$ رأس) است.' },
      { text: 'طبق فرض استقراء:', tex: '|E(T)| = |E(T_1)|+|E(T_2)|+1 = (|V(T_1)|-1)+(|V(T_2)|-1)+1 = |V(T)|-1' },
    ],
  },

  twoLeavesInTree: {
    id: 'proof-two-leaves',
    title: '۹. وجود حداقل دو برگ (رأس درجه‌ی ۱) در هر درخت غیربدیهی',
    sourceRef: 'جزوه‌ی ۶ · ص ۲',
    techniqueTag: 'لم دست‌دادن + $|E| = |V| - 1$',
    goldenIdea: 'مجموع درجات درختِ $n$-رأسی برابر $2n-2$ است! اگر همه‌ی رئوس $\\deg \\ge 1$ باشند و کمتر از ۲ تاشان درجه ۱ داشته باشند، جمع از $2n-2$ بیشتر می‌شود!',
    statementText: 'هر درخت غیربدیهی ($n \\ge 2$)، حداقل دو رأس درجه‌ی یک دارد.',
    graphSpec: TWO_LEAVES_PROOF_GRAPH,
    steps: [
      {
        id: 'tl-1',
        title: 'درجه‌ی همه‌ی رئوس حداقل ۱ است',
        text: 'چون $T$ درخت همبند با $n \\ge 2$ رأس است، هیچ رأس ایزوله‌ای (درجه ۰) ندارد؛ پس برای هر رأس $v$ داریم $\\deg(v) \\ge 1$.',
        whyExplanation: 'اگر رأسی درجه‌ی ۰ داشت، به بقیه‌ی رئوس وصل نبود و گراف ناهمبند می‌شد.',
        sceneStepIndex: 0,
      },
      {
        id: 'tl-2',
        title: 'حساب مجموع درجات با لم دست‌دادن',
        text: 'از ترکیب لم دست‌دادن و $|E(T)| = n - 1$ داریم:',
        mathTex: '\\sum_{v \\in V(T)} \\deg(v) = 2|E(T)| = 2|V(T)| - 2',
        whyExplanation: 'به زبان ساده: میانگین درجه‌ی رئوس در درخت کمتر از ۲ است ($2 - \\frac{2}{n}$)؛ پس حتماً باید دو تا رأس باشند که کمبودِ ۲ واحد را از میانگین ۲ جبران کنند!',
        sceneStepIndex: 1,
      },
    ],
    examSheetLines: [
      { text: 'در درخت غیربدیهی $T$، برای هر رأس $v$ داریم $\\deg(v) \\ge 1$.' },
      { text: 'از سوی دیگر طبق لم دست‌دادن و قضیه‌ی قبل:', tex: '\\sum_{v\\in V(T)}\\deg(v) = 2|E(T)| = 2|V(T)| - 2' },
      { text: 'اگر حداکثر یک رأس درجه‌ی ۱ وجود داشت، جمع درجات حداقل $1 + 2(|V(T)|-1) = 2|V(T)|-1$ می‌شد که تناقض است؛ پس حداقل دو رأس درجه‌ی ۱ دارد.' },
    ],
  },

  cutEdgeCycleChar: {
    id: 'proof-cut-edge-cycle',
    title: '۱۰. مشخصه‌ی یال برشی ($e$ برشی $\\iff$ روی هیچ دوری نیست) و دور یکتا در $T+e$',
    sourceRef: 'کتاب ص ۵۰-۵۱ · قضیه‌ی ۲-۲-۴ و ۲-۲-۸',
    techniqueTag: 'اثبات دوطرفه (برهان خلف)',
    goldenIdea: 'اگر یال $e$ روی دوری باشد، بقیه‌ی دور مثل یک «جاده کمربندی» عمل می‌کند و نمی‌گذارد با حذف $e$ دو سرش از هم جدا شوند!',
    statementText: 'یال $e$ یک یال برشی از $G$ است اگر و فقط اگر $e$ روی هیچ دوری از $G$ نباشد.',
    graphSpec: UNIQUE_CYCLE_GRAPH,
    steps: [
      {
        id: 'ce-1',
        title: 'طرف رفت ($\\Rightarrow$): $e$ برشی است $\\leftarrow$ روی هیچ دوری نیست',
        text: 'اگر $e = u\'v\'$ برشی باشد، در $G-e$ مسیرهایی از $u\'$ به $v\'$ قطع می‌شوند، پس $u\'$ و $v\'$ در مؤلفه‌های جداگانه قرار می‌گیرند. اگر $e$ روی دوری مانند $C$ می‌بود، مسیر $C-e$ در $G-e$ بین $u\'$ و $v\'$ اتصال برقرار می‌کرد (تناقض).',
        whyExplanation: 'دور مثل یک حلقه‌ی بسته است؛ با بریدن یکی از اضلاعش، هنوز از آن سمت حلقه به دو سرش می‌رسیم.',
        sceneStepIndex: 0,
        keyPivotQuestion: {
          prompt: 'اگر یال $e = uv$ برشی نباشد، چه چیزی در $G - e$ وجود دارد که دور را می‌سازد؟',
          options: [
            'یک $(u,v)$-مسیر $P$ در $G - e$ وجود دارد که با افزودن $e$ دور $P+e$ را می‌سازد',
            'یک طوقه روی $u$',
            'یک رأس درجه‌ی صفر',
          ],
          correctIndex: 0,
          explanation: 'چون با حذف $e$ تعداد مؤلفه‌ها زیاد نشده، $u$ و $v$ هنوز همبندند؛ پس مسیری بدون $e$ بینشان هست!',
        },
      },
      {
        id: 'ce-2',
        title: 'طرف برگشت ($\\Leftarrow$): $e$ روی هیچ دوری نیست $\\leftarrow$ $e$ برشی است',
        text: 'به عکس، اگر $e = u\'v\'$ برشی نباشد، یعنی $\\omega(G-e)=\\omega(G)$؛ پس در $G-e$ هنوز یک $(u\',v\')$-مسیر $P$ هست. در نتیجه $P+e$ دوری شامل $e$ است (تناقض).',
        whyExplanation: 'هر وقت یک یال برشی نباشد، دو سرش از راه دیگری در $G-e$ به هم وصل‌اند؛ همان راه با خود $e$ دور می‌سازد.',
        sceneStepIndex: 1,
      },
    ],
    examSheetLines: [
      { text: '($\\Rightarrow$) فرض کنیم $e = u\'v\'$ برشی باشد؛ پس $G-e$ ناهمبندتر از $G$ است و هیچ $(u\',v\')$-مسیر در $G-e$ نیست (وگرنه به جای $e$ از آن می‌رفتیم). پس $e$ روی هیچ دور $C$ نیست (وگرنه $C-e$ یک $(u\',v\')$-مسیر در $G-e$ بود).' },
      { text: '($\\Leftarrow$) اگر $e = u\'v\'$ برشی نباشد، $u\'$ و $v\'$ در $G-e$ همبند باقی می‌مانند؛ پس $(u\',v\')$-مسیر $P$ در $G-e$ موجود است و $P+e$ دوری شامل $e$ خواهد بود.' },
    ],
  },

  cutVertexNonCut: {
    id: 'proof-cut-vertex-noncut',
    title: '۱۱. رأس برشی در درخت ($\\deg > 1$) و وجود حداقل ۲ رأس غیربرشی در هر گراف همبند',
    sourceRef: 'کتاب ص ۵۲ · قضیه‌ی ۲-۲-۹ و ۲-۲-۱۰',
    techniqueTag: 'بررسی برگ + درخت فراگیر',
    goldenIdea: 'برگِ درخت غیربرشی است! در هر گراف همبندِ غیربدیهی، کافی است یک درخت فراگیر $T$ برداریم؛ دو برگِ $T$ در $G$ هم غیربرشی می‌مانند!',
    statementText: 'رأس $v$ از درخت $T$ برشی است اگر و فقط اگر $\\deg(v) > 1$. نتیجه: هر گراف همبند بدون طوقه‌ی غیربدیهی حداقل دو رأس غیربرشی دارد.',
    graphSpec: CUT_VERTEX_NONCUT_PROOF_GRAPH,
    steps: [
      {
        id: 'cv-1',
        title: 'در درخت، برگ‌ها برشی نیستند و رئوس داخلی ($\\deg>1$) برشی‌اند',
        text: 'اگر $\\deg(v)=1$، حذف برگ $v$ یک درخت با $n-1$ رأس باقی می‌گذارد (همبند). اگر $\\deg(v)>1$، دو همسایه‌ی $u,w$ دارد که تنها مسیرشان در $T$ همان $uvw$ است؛ پس با حذف $v$ دیگر به هم نمی‌رسند.',
        whyExplanation: 'در درخت هیچ دور و مسیر جایگزینی وجود ندارد؛ پس حذف هر رأس وسطِ راه (درجه $\\ge 2$) مسیرها را قطع می‌کند.',
        sceneStepIndex: 0,
      },
      {
        id: 'cv-2',
        title: 'انتقال از درخت فراگیر به کل گراف $G$',
        text: 'اگر $G$ همبند و غیربدیهی باشد، یک درخت فراگیر $T$ دارد. $T$ حداقل دو برگ $u, w$ دارد. چون $T-u$ همبند و زیرگراف فراگیر $G-u$ است، $G-u$ هم همبند است؛ پس $u$ و $w$ در $G$ غیربرشی‌اند.',
        whyExplanation: 'اضافه‌کردن یال‌های بقیه‌ی $G$ به $T-u$ فقط اتصال‌ها را بیشتر می‌کند؛ پس اگر اسکلت $T-u$ همبند باشد، $G-u$ حتماً همبند است!',
        sceneStepIndex: 1,
      },
    ],
    examSheetLines: [
      { text: 'اگر $v$ در درخت $T$ با $\\deg(v)=1$ باشد، $T-v$ بدون دور و با $(|V|-1)-1$ یال است پس همبند می‌ماند (غیربرشی). اگر $\\deg(v)>1$، همسایه‌های $u,w$ تنها مسیرشان $uvw$ است پس در $T-v$ جدا می‌شوند.' },
      { text: 'در هر گراف همبند غیربدیهی $G$، درخت فراگیر $T$ شامل حداقل دو برگ $u, w$ است. چون $T-u$ همبند و فراگیر برای $G-u$ است، $G-u$ همبند است؛ لذا $G$ حداقل دو رأس غیربرشی دارد.' },
    ],
  },

  deletionContraction: {
    id: 'proof-deletion-contraction',
    title: '۱۲. رابطه‌ی بازگشتی حذف و انقباض یال: $\\tau(G) = \\tau(G-e) + \\tau(G\\cdot e)$',
    sourceRef: 'جزوه‌ی ۷ · ص ۲-۳',
    techniqueTag: 'افراز به دو دسته + تناظر یک‌به‌یک',
    goldenIdea: 'درختان فراگیر $G$ را به دو دسته‌ی جدا افراز کن: آن‌هایی که $e$ را ندارند (دقیقاً درختان $G-e$) و آن‌هایی که $e$ را دارند (با منقبض‌کردن $e$ متناظر یک‌به‌یک با درختان $G\\cdot e$)!',
    statementText: 'اگر $e$ یک یال پیوندی از $G$ باشد، آنگاه:',
    statementTex: '\\tau(G) = \\tau(G - e) + \\tau(G \\cdot e)',
    graphSpec: DEL_CONTRACT_PROOF_GRAPH,
    steps: [
      {
        id: 'dc-1',
        title: 'دسته اول: درختانِ بدون یال $e$',
        text: 'هر درخت فراگیر از $G-e$ یک زیرگراف فراگیر و درخت از $G$ است که شامل یال $e$ نیست (و برعکس). پس تعدادشان دقیقاً $\\tau(G-e)$ است.',
        whyExplanation: 'چون حذف یال $e$ رئوس را تغییر نمی‌دهد، هیچ فرقی بین درخت فراگیرِ بدون $e$ در $G$ و درخت فراگیر در $G-e$ نیست.',
        sceneStepIndex: 0,
      },
      {
        id: 'dc-2',
        title: 'دسته دوم: تناظر یک‌به‌یک برای درختانِ شامل یال $e$',
        text: 'اگر $T$ درخت فراگیر $G$ و شامل $e$ باشد، $T\\cdot e$ یک درخت فراگیر در $G\\cdot e$ است (یک‌به‌یک و پوشا). پس تعداد درختان شامل $e$ برابر $\\tau(G\\cdot e)$ است.',
        whyExplanation: 'مهم: هنگام انقباض $G\\cdot e$ یال‌های موازی را نگه می‌داریم، وگرنه تعداد درختان کم شمرده می‌شود! با جمع دو دسته‌ی مجزا حکم ثابت می‌شود.',
        sceneStepIndex: 1,
      },
    ],
    examSheetLines: [
      { text: 'درختان فراگیر $G$ به دو دسته‌ی مجزا افراز می‌شوند: (۱) فاقد یال $e$ و (۲) شامل یال $e$.' },
      { text: 'درختان فراگیر $G$ بدون $e$ دقیقاً درختان فراگیر $G-e$ هستند پس تعدادشان $\\tau(G-e)$ است.' },
      { text: 'همچنین نگاشت $T \\mapsto T\\cdot e$ یک تناظر یک‌به‌یک بین درختان فراگیر $G$ شامل $e$ و درختان فراگیر $G\\cdot e$ است که تعدادشان $\\tau(G\\cdot e)$ می‌شود. پس $\\tau(G)=\\tau(G-e)+\\tau(G\\cdot e)$.' },
    ],
  },

  cayleyPrufer: {
    id: 'proof-cayley-prufer',
    title: '۱۳. قضیه‌ی کیلی (تعداد درختان نشان‌دار): $\\tau(K_n) = n^{n-2}$',
    sourceRef: 'جزوه‌ی ۸ · ص ۱-۲',
    techniqueTag: 'تناظر یک‌به‌یک با دنباله‌های $(n-2)$-تایی پرفر',
    goldenIdea: 'تعداد دنباله‌های $(n-2)$-تایی از $\\{1,\\dots,n\\}$ برابر $n^{n-2}$ است. هر درخت را با حذفِ مداومِ کوچک‌ترین برگ و ثبت همسایه‌اش به یک کد یکتا تبدیل می‌کنیم و برعکس!',
    statementText: 'تعداد درختان نشان‌دار $n$-رأسی برابر $n^{n-2}$ است ($\\tau(K_n) = n^{n-2}$).',
    statementTex: '\\tau(K_n) = n^{n-2}',
    graphSpec: CAYLEY_PRUFER_PROOF_GRAPH,
    steps: [
      {
        id: 'cp-1',
        title: 'تبدیل مسئله به شمارش دنباله‌های $(n-2)$-تایی',
        text: 'تعداد دنباله‌های $(t_1, t_2, \\dots, t_{n-2})$ با اعضای $t_i \\in \\{1,\\dots,n\\}$ بدیهتاً برابر $n^{n-2}$ است. کافی است تناظر یک‌به‌یک بین این دنباله‌ها و درختان فراگیر $K_n$ بسازیم.',
        whyExplanation: 'چرا طول کد $n-2$ است؟ چون درخت $n-1$ یال دارد و در مرحله‌ی آخر فقط ۲ رأس و ۱ یال می‌ماند که نیاز به ثبت ندارد.',
        sceneStepIndex: 0,
      },
      {
        id: 'cp-2',
        title: 'مسیر رفت (Encode: درخت $\\leftarrow$ کد پرفر)',
        text: 'در هر گام، برگِ با کمترین برچسب $s_i$ را می‌یابیم، همسایه‌ی یکتای آن یعنی $t_i$ را در دنباله می‌نویسیم و $s_i$ را حذف می‌کنیم تا ۲ رأس بماند.',
        whyExplanation: 'چون در هر مرحله درختِ غیربدیهی حداقل ۲ برگ دارد، همیشه کوچک‌ترین برگ $s_i$ یکتا و موجود است.',
        sceneStepIndex: 1,
        keyPivotQuestion: {
          prompt: 'در بازسازی درخت از کد (Decode)، از کجا می‌فهمیم کدام رأس هم‌اکنون برگِ کوچک‌ترین‌شماره است؟',
          options: [
            'کوچک‌ترین عدد از مجموعه $N$ که در باقی‌مانده‌ی کد پرفر ظاهر نشده است',
            'بزرگ‌ترین عدد در کد پرفر',
            'همیشه عدد ۱',
          ],
          correctIndex: 0,
          explanation: 'هر رأس به تعداد $\\deg(x)-1$ بار در کد پرفر می‌آید؛ پس برگی که درجه ۱ دارد دقیقاً صفر بار در ادامه‌ی کد ظاهر می‌شود!',
        },
      },
      {
        id: 'cp-3',
        title: 'مسیر برگشت (Decode: کد پرفر $\\leftarrow$ درخت یکتا)',
        text: 'کوچک‌ترین عددِ غایب در دنباله را $s_1$ نامیده و یال $s_1t_1$ را وصل و $s_1$ را از $N$ و $t_1$ را از دنباله حذف می‌کنیم؛ در انتها دو عضو باقی‌مانده‌ی $N$ را به هم وصل می‌کنیم.',
        whyExplanation: 'در هر گام دقیقاً ۱ رأس با درجه‌ی ۱ به درخت اضافه می‌کنیم؛ پس ساختار بدون دور می‌ماند و در پایان $n-1$ یالِ یک درخت کامل ساخته می‌شود.',
        sceneStepIndex: 2,
      },
    ],
    examSheetLines: [
      { text: 'تعداد دنباله‌های $(n-2)$-تایی $(t_1,\\dots,t_{n-2})$ با $t_i\\in\\{1,\\dots,n\\}$ برابر $n^{n-2}$ است.' },
      { text: '(درخت $\\leftarrow$ دنباله): در $n-2$ مرحله، کوچک‌ترین برگ $s_i$ را یافته، همسایه‌اش $t_i$ را ثبت و $s_i$ را حذف می‌کنیم.' },
      { text: '(دنباله $\\leftarrow$ درخت): در هر گام کوچک‌ترین عضو $N=\\{1,\\dots,n\\}$ که در ادامه‌ی دنباله نیست ($s_i$) را به $t_i$ وصل و $s_i$ را از $N$ و $t_i$ را از دنباله حذف می‌کنیم؛ دو عضو نهایی $N$ را به هم وصل می‌کنیم.' },
      { text: 'این دو نگاشت وارون یکدیگرند و تناظر دوسویی می‌سازند؛ پس $\\tau(K_n) = n^{n-2}$.' },
    ],
  },

  specifiedDegreeTnk: {
    id: 'proof-specified-degree-tnk',
    title: '۱۴. شمارش درختان نشان‌دار با درجه‌ی مشخص $T(n, k)$',
    sourceRef: 'جزوه‌ی ۹ · ص ۲-۵ (قضیه‌ی ۲-۳-۶)',
    techniqueTag: 'دوبارشمارش پیوندهای $(A, B)$ + تلسکوپی',
    goldenIdea: 'یک «پیوند» بین درخت $A$ (با $\\deg(v)=k-1$) و درخت $B$ (با $\\deg(v)=k$) تعریف کن و تعداد کل پیوندها را به دو روش بشمار تا رابطه‌ی بازگشتی بین $T(n,k-1)$ و $T(n,k)$ به دست آید!',
    statementText: 'برای هر دو عدد صحیح $0 < k < n$ داریم:',
    statementTex: 'T(n, k) = \\binom{n-2}{k-1}(n-1)^{n-k-1}',
    graphSpec: TNK_PROOF_GRAPH,
    steps: [
      {
        id: 'tnk-1',
        title: 'تعریف پیوند $(A, B)$',
        text: 'درخت $A$ (درجه‌ی $v$ برابر $k-1$) را می‌گیریم، یک یال غیرواقع بر $v$ مثل $wz$ را حذف و $z$ (در مؤلفه‌ی بدون $v$) را به $v$ وصل می‌کنیم تا درخت $B$ (درجه‌ی $v$ برابر $k$) ساخته شود.',
        whyExplanation: 'چون $wz$ در مؤلفه‌ی مقابلِ $v$ قطع شده، وقتی سرِ دورتر $z$ را به $v$ وصل کنیم دو مؤلفه دوباره بدون هیچ دوری درخت می‌سازند و درجه‌ی $v$ یک واحد زیاد می‌شود.',
        sceneStepIndex: 0,
      },
      {
        id: 'tnk-2',
        title: 'روش اول (از سمت $A$): تعداد پیوندها $= (n-k)T(n, k-1)$',
        text: 'در درخت $A$، رأس $v$ دقیقاً $k-1$ همسایه و $(n-1)-(k-1) = n-k$ رأس غیرمجاور (مثل $z$) دارد که با اتصالشان به $v$ و قطع یالِ مسیرشان به سمت $v$ یک $B$ می‌سازند.',
        mathTex: '\\text{تعداد پیوندها} = (n - k)\\,T(n, k - 1)',
        whyExplanation: 'به ازای هر رأسِ غیرمجاورِ $z$، فقط یک یالِ یکتا روی مسیر $z$ به $v$ وجود دارد که با قطع‌کردنش و وصل $vz$ یک پیوند یکتا $(A, B)$ ساخته می‌شود؛ یعنی دقیقاً $(n-k)$ انتخاب.',
        sceneStepIndex: 1,
      },
      {
        id: 'tnk-3',
        title: 'روش دوم (از سمت $B$): تعداد پیوندها $= (n-1)(k-1)T(n, k)$',
        text: 'در $B$ رأس $v$ را حذف می‌کنیم تا $k$ درخت $T_1,\\dots,T_k$ با اندازه‌های $n_i$ ($\\sum n_i = n-1$) بماند. با حذف یال $vw_i$ و وصل $w_i$ به هر رأسِ $T_j$ ($j\\neq i$) یک $A$ ساخته می‌شود.',
        mathTex: '\\sum_{i=1}^k (n - 1 - n_i) = k(n-1) - (n-1) = (n-1)(k-1)',
        whyExplanation: 'این جمع طلایی امتحان است! مجموع اندازه‌ی تمام مؤلفه‌های دیگر غیر از $T_i$ برابر $(n-1) - n_i$ است و وقتی روی $i=1\\dots k$ جمع بزنیم می‌شود $(n-1)(k-1)$.',
        sceneStepIndex: 2,
        keyPivotQuestion: {
          prompt: 'چرا در روش دوم به ازای هر $i$، تعداد انتخاب‌های اتصال $w_i$ به بقیه‌ی مؤلفه‌ها برابر $n - 1 - n_i$ است؟',
          options: [
            'چون کل رئوس منهای $v$ برابر $n-1$ است و $n_i$ رأسِ مؤلفه‌ی خودِ $w_i$ ($T_i$) را باید کنار بگذاریم',
            'چون درجه‌ی $v$ برابر $n$ است',
            'چون $T$ کامل است',
          ],
          correctIndex: 0,
          explanation: 'اگر $w_i$ به درون خودش ($T_i$) وصل شود دور می‌سازد؛ پس باید به یکی از $(n-1) - n_i$ رأسِ سایر مؤلفه‌ها وصل شود.',
        },
      },
      {
        id: 'tnk-4',
        title: 'مساوی‌گذاری و ضرب تلسکوپی از $k = n-1$ تا $k$',
        text: 'از $(n-k)T(n,k-1) = (n-1)(k-1)T(n,k)$ با نوشتن روابط متوالی و $T(n, n-1) = 1$ نتیجه می‌گیریم $T(n,k) = \\binom{n-2}{k-1}(n-1)^{n-k-1}$.',
        whyExplanation: '$T(n, n-1) = 1$ چون فقط یک درختِ $n$-رأسی هست که در آن رأس $v$ به تمام $n-1$ رأس دیگر وصل باشد (درخت ستاره‌ای به مرکز $v$)!',
        sceneStepIndex: 3,
      },
    ],
    examSheetLines: [
      { text: 'تعریف پیوند $(A,B)$: در درخت $A$ با $\\deg_A(v)=k-1$، یال غیرواقع $wz$ را حذف و $z$ را به $v$ وصل می‌کنیم تا $B$ با $\\deg_B(v)=k$ حاصل شود.' },
      { text: 'روش اول: $v$ در $A$ تعداد $n-k$ غیرمجاور دارد؛ پس تعداد پیوندها $(n-k)T(n,k-1)$.' },
      { text: 'روش دوم: در $B$ با حذف $v$، $k$ مؤلفه‌ی $T_1,\\dots,T_k$ با $n_i$ رأس ($\\sum n_i=n-1$) داریم. به ازای هر $vw_i$، $w_i$ به $(n-1-n_i)$ رأس دیگر وصل می‌شود؛ پس تعداد پیوندها $(n-1)(k-1)T(n,k)$.' },
      { text: 'با مساوی‌گذاری و ضرب تلسکوپی از $T(n, n-1)=1$ به دست می‌آید:', tex: 'T(n,k)=\\binom{n-2}{k-1}(n-1)^{n-k-1}' },
    ],
  },

  whitneyInequality: {
    id: 'proof-whitney-inequality',
    title: '۱۵. قضیه‌ی ویتنی (نامساوی همبندی): $\\kappa(G) \\le \\kappa\'(G) \\le \\delta(G)$',
    sourceRef: 'جزوه‌ی تکمیلی همبندی + کتاب ص ۶۵',
    techniqueTag: 'استقراء روی $\\kappa\'(G)$ (جزوه‌ی استاد)',
    goldenIdea: 'بخش دوم ($\\kappa\' \\le \\delta$) با جداکردن یک رأسِ کمینه‌درجه فوری است. بخش اول ($\\kappa \\le \\kappa\'$) با استقراء روی $\\kappa\'=k$ و حذف یک یال $e$ از برشِ مینیمم می‌رود: یا $S$ جواب است یا $S\\cup\\{v\\}$!',
    statementText: 'برای هر گراف $G$ داریم:',
    statementTex: '\\kappa(G) \\le \\kappa\'(G) \\le \\delta(G)',
    graphSpec: WHITNEY_PROOF_GRAPH,
    steps: [
      {
        id: 'wh-1',
        title: 'اثبات نامساوی راست: $\\kappa\'(G) \\le \\delta(G)$',
        text: 'اگر $G$ بدیهی ($K_1$) باشد $\\kappa\'=0\\le\\delta$. در غیر این صورت، مجموعه‌ی $\\delta$ یالِ پیوندیِ واقع بر یک رأس با درجه‌ی $\\delta$، خود یک $\\delta$-برش یالی تشکیل می‌دهند؛ پس $\\kappa\'(G) \\le \\delta(G)$.',
        whyExplanation: 'با بریدن تمام یال‌های دورِ یک رأس، آن رأس به تنهایی یک مؤلفه‌ی جداگانه می‌شود!',
        sceneStepIndex: 0,
      },
      {
        id: 'wh-2',
        title: 'پایه و فرض استقراء برای $\\kappa(G) \\le \\kappa\'(G)$',
        text: 'استقراء روی $\\kappa\'=k$: اگر $k=0$، گراف ناهمبند یا بدیهی است پس $\\kappa=0$. حال فرض کنیم برای گراف‌های با $\\kappa\' < k$ برقرار باشد و $\\kappa\'(G) = k > 0$.',
        whyExplanation: 'یک $k$-برش یالی مینیمم از $G$ برمی‌داریم و یالی مثل $e$ را از آن جدا و $H = G - e$ می‌سازیم؛ حتماً $\\kappa\'(H) = k-1$ و طبق فرض $\\kappa(H) \\le k-1$.',
        sceneStepIndex: 1,
      },
      {
        id: 'wh-3',
        title: 'تحلیل حالات برای $H = G - e$',
        text: 'اگر $H$ دارای زیرگراف فراگیرِ کامل باشد، آنگاه $G$ نیز دارای زیرگراف فراگیرِ کامل است و $\\kappa(G)=\\kappa(H)\\le k-1$. در غیر این صورت $H$ برش رأسی $S$ با $|S|=\\kappa(H)\\le k-1$ دارد.',
        whyExplanation: 'اگر $G-S$ ناهمبند باشد کار تمام است ($\\kappa(G) \\le |S| \\le k-1$). اما اگر $G-S$ همبند مانده باشد، حتماً یالِ $e$ یال برشی $G-S$ است!',
        sceneStepIndex: 2,
        keyPivotQuestion: {
          prompt: 'اگر $G-S$ همبند باشد ولی $H-S = (G-S)-e$ ناهمبند باشد، چرا می‌شود با افزودن یک سرِ $e$ یعنی $v$ به $S$، برش رأسیِ $G$ ساخت؟',
          options: [
            'چون یا $G-S$ فقط دو رأس دارد (پس $\\kappa(G)\\le n-1=\\kappa(H)+1\\le k$)، یا یکی از دو سرِ $e$ یعنی $v$ در $G-S$ بیش از یک همسایه دارد پس با حذفش $G-S$ ناهمبند می‌شود!',
            'چون $v$ همیشه درجه‌ی ۰ دارد',
            'چون همه‌ی یال‌ها برشی هستند',
          ],
          correctIndex: 0,
          explanation: 'این دقیقاً همان ظرافت جزوه‌ی تکمیلی استاد است! در حالت $|V(G-S)| \\ge 3$، چون $e$ یال برشی $G-S$ است یکی از دو سرِ $e$ درجه‌ای $\\ge 2$ دارد و با حذفش $G-S$ ناهمبند می‌شود؛ پس $S\\cup\\{v\\}$ برش رأسی $G$ است!',
        },
      },
      {
        id: 'wh-4',
        title: 'جمع‌بندی هر دو حالت',
        text: 'در هر حالت $\\kappa(G) \\le \\kappa(H) + 1 \\le (k-1) + 1 = k = \\kappa\'(G)$؛ پس $\\kappa(G) \\le \\kappa\'(G) \\le \\delta(G)$.',
        whyExplanation: 'به این ترتیب هر دو طرف نامساوی ویتنی برای کل گراف‌های همبند و ناهمبند کامل می‌شود.',
        sceneStepIndex: 3,
      },
    ],
    examSheetLines: [
      { text: 'نامساوی $\\kappa\' \\le \\delta$: اگر $G$ بدیهی باشد $0\\le 0$. وگرنه مجموعه یال‌های پیوندی واقع بر یک رأس با درجه‌ی $\\delta$ تشکیل یک $\\delta$-برش یالی می‌دهند؛ پس $\\kappa\' \\le \\delta$.' },
      { text: 'نامساوی $\\kappa \\le \\kappa\'$ با استقراء روی $k = \\kappa\'(G)$: برای $k=0$ گراف بدیهی یا ناهمبند است پس $\\kappa=0$.' },
      { text: 'برای $k>0$، یال $e$ را از یک $k$-برش یالی مینیمم برمی‌داریم؛ برای $H=G-e$ داریم $\\kappa\'(H)=k-1$ و طبق فرض استقراء $\\kappa(H)\\le k-1$.' },
      { text: 'اگر $H$ برش رأسی $S$ با اندازه $\\kappa(H)$ داشته باشد: یا $G-S$ ناهمبند است ($\\kappa(G)\\le k-1$)، یا $e$ یال برشی $G-S$ است؛ پس یا $\\nu(G-S)=2$ و $\\kappa(G)\\le \\nu(G)-1=\\kappa(H)+1\\le k$، یا $G-S$ رأس برشی $v$ دارد و $S\\cup\\{v\\}$ برش رأسی $G$ است که باز هم $\\kappa(G)\\le k$.' },
    ],
  },
};
