import * as THREE from 'three';
import { formatMathLabel } from '../math/formatLabel';
import type { Palette } from './palette';

export interface PillSpriteOptions {
  small?: boolean;
  accentHex?: string;
  bgOverride?: string;
  textOverride?: string;
  borderOverride?: string;
  scaleMult?: number;
}

export function createTextSprite(
  rawText: string,
  pal: Palette,
  opts: PillSpriteOptions = {}
): { sprite: THREE.Sprite; texture: THREE.CanvasTexture; material: THREE.SpriteMaterial } {
  const { small = false, accentHex, bgOverride, textOverride, borderOverride, scaleMult = 1 } = opts;
  const text = formatMathLabel(rawText);
  const canvas = document.createElement('canvas');
  const dpr = 3;
  const fontSize = small ? 18 : 22;
  const isPureLatinMath = /^[A-Za-z0-9₀₁₂₃₄₅₆₇₈₉′′().,=+\-<>∈∉\s]+$/.test(text);
  const fontSpec = isPureLatinMath
    ? `700 italic ${fontSize * dpr}px Georgia, "Times New Roman", "Yekan Bakh", serif`
    : `700 ${fontSize * dpr}px "Yekan Bakh", Tahoma, sans-serif`;

  const ctx = canvas.getContext('2d')!;
  ctx.font = fontSpec;
  const metrics = ctx.measureText(text);
  const padX = (small ? 11 : 14) * dpr;
  const padY = (small ? 7 : 8) * dpr;
  const dotSpace = accentHex ? 12 * dpr : 0;
  canvas.width = Math.max(60, Math.ceil(metrics.width + padX * 2 + dotSpace));
  canvas.height = Math.ceil(fontSize * dpr + padY * 2);

  ctx.font = fontSpec;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const pad = 4 * dpr;
  const w = canvas.width;
  const h = canvas.height;
  const r = (h - pad * 2) / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(14, 18, 26, 0.24)';
  ctx.shadowBlur = 6 * dpr;
  ctx.shadowOffsetY = 2 * dpr;
  ctx.fillStyle = bgOverride ?? pal.labelBg;
  ctx.beginPath();
  ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, r);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = borderOverride ?? accentHex ?? pal.labelBorder;
  ctx.lineWidth = 2.2 * dpr;
  ctx.beginPath();
  ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, r);
  ctx.stroke();

  if (accentHex) {
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(pad + 11 * dpr, h / 2, 4.2 * dpr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = textOverride ?? pal.labelText;
  const textX = accentHex ? (w + dotSpace * 0.7) / 2 : w / 2;
  ctx.fillText(text, textX, h / 2 + 1);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity: 1,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  const scaleFactor = (small ? 0.0028 : 0.0035) * scaleMult;
  sprite.scale.set(canvas.width * scaleFactor, canvas.height * scaleFactor, 1);
  sprite.renderOrder = 12;
  return { sprite, texture, material };
}

