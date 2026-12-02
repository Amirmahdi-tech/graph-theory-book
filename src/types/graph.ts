export type SemanticColorGroup = 'default' | 'lapis' | 'gold' | 'teal' | 'clay' | 'muted';

export interface GraphNode {
  id: string;
  label: string;
  x2d: number;
  y2d: number;
  x3d: number;
  y3d: number;
  z3d: number;
  group?: SemanticColorGroup;
}

export interface GraphEdge {
  id: string;
  u: string;
  v: string;
  label?: string;
  weight?: number;
  /** Non-zero curve separates multiple/parallel edges visually in 2D and 3D */
  curve?: number;
  isLoop?: boolean;
  /** Angle in radians for self-loop orientation */
  loopAngle?: number;
  style?: SemanticColorGroup | 'dashed';
}

export interface WalkSequenceStep {
  nodeId: string;
  edgeId?: string;
  repeatWarning?: 'edge' | 'vertex';
}

export interface PartitionHaloSpec {
  id: string;
  label: string;
  nodeIds: string[];
  color: SemanticColorGroup;
}

export interface GraphAnimationStep {
  title: string;
  caption: string;
  activeNodes?: string[];
  activeEdges?: string[];
  hiddenNodes?: string[];
  hiddenEdges?: string[];
  nodeColors?: Record<string, SemanticColorGroup>;
  edgeColors?: Record<string, SemanticColorGroup | 'dashed'>;
  walkSequence?: WalkSequenceStep[];
  morphPositions?: Record<string, [number, number, number]>;
  contractEdge?: { edgeId: string; keepNode: string; mergeNode: string };
  splitComponents?: Record<string, [number, number, number]>;
  /** Smoothly swoop camera & OrbitControls target for this proof step */
  cameraPos?: [number, number, number];
  cameraTarget?: [number, number, number];
  /** Trigger a Manim-style cut/highlight flash ring on specific nodes or edges */
  cutFlashNodes?: string[];
  cutFlashEdges?: string[];
  /** Emit expanding BFS wave rings centered at this node */
  waveOriginNode?: string;
  /** Stream glowing energy pulses along these edge IDs */
  pulseEdges?: string[];
  /** Midpoint -> both endpoints glowing token split (for double counting & loop +2) */
  endpointSplitEdges?: string[];
  /** Sequentially draw listed edges one after another with leading glow orb */
  staggerDrawEdges?: string[];
  /** Grounded translucent partition discs around vertex groups */
  partitionHalos?: PartitionHaloSpec[];
  /** Per-step floating teaching callouts above nodes */
  nodeBadges?: Record<string, string>;
  /** Per-step floating teaching callouts near edge midpoints */
  edgeBadges?: Record<string, string>;
}

export interface GraphSpec {
  id: string;
  title: string;
  subtitle?: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  steps?: GraphAnimationStep[];
  defaultStep?: number;
}
