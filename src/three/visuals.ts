import type * as THREE from 'three';
import type { GraphEdge, GraphNode } from '../types/graph';

export interface NodeVisual {
  data: GraphNode;
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshPhysicalMaterial>;
  selectionHalo: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  labelSprite: THREE.Sprite;
  labelTex: THREE.CanvasTexture;
  labelMat: THREE.SpriteMaterial;
  basePos: THREE.Vector3;
  flatPos: THREE.Vector3;
  dragOffset: THREE.Vector3;
  popDelay: number;
  currentPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  currentScale: number;
  targetScale: number;
  currentColor: THREE.Color;
  targetColor: THREE.Color;
  currentEmissive: THREE.Color;
  targetEmissive: THREE.Color;
  currentEmissiveInt: number;
  targetEmissiveInt: number;
  currentOpacity: number;
  targetOpacity: number;
  wasHidden: boolean;
  wasActive: boolean;
  pulseTimer: number;
  haloScale: number;
}

export interface EdgeVisual {
  data: GraphEdge;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  labelSprite?: THREE.Sprite;
  labelTex?: THREE.CanvasTexture;
  labelMat?: THREE.SpriteMaterial;
  lastKey: string;
  currentColor: THREE.Color;
  targetColor: THREE.Color;
  currentEmissive: THREE.Color;
  targetEmissive: THREE.Color;
  currentEmissiveInt: number;
  targetEmissiveInt: number;
  currentOpacity: number;
  targetOpacity: number;
  currentRadius: number;
  targetRadius: number;
  currentDraw: number;
  targetDraw: number;
  drawDelay: number;
  wasHidden: boolean;
  totalIndexCount: number;
}

export interface CutBurstVisual {
  mesh: THREE.TorusGeometry extends never ? never : THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  active: boolean;
  elapsed: number;
  duration: number;
}

export interface PartitionHaloVisual {
  disc: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>;
  ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  labelSprite: THREE.Sprite;
  labelTex: THREE.CanvasTexture;
  labelMat: THREE.SpriteMaterial;
}

export interface StepBadgeVisual {
  kind: 'node' | 'edge';
  targetId: string;
  sprite: THREE.Sprite;
  texture: THREE.CanvasTexture;
  material: THREE.SpriteMaterial;
}

