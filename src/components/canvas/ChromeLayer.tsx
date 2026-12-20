import type { CSSProperties } from 'react';
import {
  chromeCss,
  chromeDisplayText,
  chromeTextBoxLeft,
  chromeTextTop,
  TEXT_LINE_HEIGHT,
  type ChromeColor,
  type ChromeHeroNode,
  type ChromeLayer,
  type ChromeLogoNode,
  type ChromeNode,
  type ChromeTextNode,
} from '../../lib/layout/chromeLayout';
import { DOCUMENT_LAYOUT } from '../../lib/layout/documentLayout';

/**
 * Draws a header or footer band from the shared layout spec. The Canvas is 612px wide for a
 * 612pt page, so spec points map 1:1 to CSS pixels (zoom is applied by the parent transform).
 */

interface ChromeLayerViewProps {
  layer: ChromeLayer;
  logoSrc?: string | null;
  heroSrc?: string | null;
  companyName: string;
  /** Clip overflowing primitives (headers clip, footers let the motif poke out). */
  clip?: boolean;
  zIndex?: number;
  onEditText?: (id: 'title' | 'subtitle', value: string) => void;
}

function fadeGradient(base: ChromeColor): string {
  const stop = (a: number): string => chromeCss({ hex: base.hex, a });
  return `linear-gradient(90deg, ${stop(1)} 0px, ${stop(0.94)} 72px, ${stop(0.45)} 153px, ${stop(0.14)} 225px, ${stop(0.14)} 100%)`;
}

function heroStyle(node: ChromeHeroNode, photo: string | null | undefined, layerH: number) {
  const box: CSSProperties = {
    position: 'absolute',
    left: node.x,
    top: node.y,
    width: node.w,
    height: node.h,
  };
  const fade = node.fade ? fadeGradient(node.base) : null;
  if (photo) {
    const layers = [fade, `url("${photo}") center / cover no-repeat`].filter(Boolean);
    return { ...box, opacity: node.opacity, background: layers.join(', ') };
  }
  if (!node.fallback) return null;
  const accent = (a: number): string => chromeCss({ hex: node.accent.hex, a });
  const glowX = DOCUMENT_LAYOUT.pageWidthPt - 110 - node.x;
  const layers = [
    fade,
    `radial-gradient(circle 130px at ${glowX}px ${layerH * 0.45}px, ${accent(0.35)} 0%, ${accent(0)} 100%)`,
    `linear-gradient(105deg, ${chromeCss(node.base)} 0%, ${accent(0.28)} 55%, #102432 100%)`,
  ].filter(Boolean);
  return { ...box, background: layers.join(', ') };
}

function Emblem({ node }: { node: ChromeLogoNode }) {
  const size = Math.min(node.w, node.h);
  const { fill, stroke, dot } = node.emblem;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      fill="none"
      style={{
        position: 'absolute',
        left: node.x + (node.w - size) / 2,
        top: node.y + (node.h - size) / 2,
        width: size,
        height: size,
      }}
    >
      <rect
        x="2"
        y="2"
        width="96"
        height="96"
        rx="22"
        fill={chromeCss(fill)}
        stroke={chromeCss(stroke)}
        strokeWidth="4"
      />
      <path d="M50 22L78 50L50 78L22 50Z" stroke={chromeCss(stroke)} strokeWidth="4.7" />
      <circle cx="50" cy="50" r="8" fill={chromeCss(dot)} />
    </svg>
  );
}

function TextView({
  node,
  onEditText,
}: {
  node: ChromeTextNode;
  onEditText?: (id: 'title' | 'subtitle', value: string) => void;
}) {
  const style: CSSProperties = {
    position: 'absolute',
    left: chromeTextBoxLeft(node),
    top: chromeTextTop(node),
    width: node.maxW,
    fontFamily: node.font === 'heading' ? 'var(--font-heading)' : 'var(--font-body)',
    fontSize: node.size,
    fontWeight: node.bold ? 700 : 400,
    color: chromeCss(node.color),
    textAlign: node.align,
    lineHeight: TEXT_LINE_HEIGHT,
    whiteSpace: 'pre',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    margin: 0,
  };

  if (node.id && onEditText) {
    const id = node.id;
    return (
      <input
        type="text"
        value={node.text}
        aria-label={id === 'title' ? 'Page title' : 'Page subtitle'}
        placeholder={node.fallback ?? (id === 'title' ? 'Page title' : 'Add subtitle…')}
        onChange={(e) => onEditText(id, e.target.value)}
        className="bg-transparent outline-none placeholder:opacity-60 focus:ring-1 focus:ring-amber-400/70"
        style={{
          ...style,
          height: node.size * TEXT_LINE_HEIGHT,
          padding: 0,
          border: 0,
          textTransform: node.upper ? 'uppercase' : undefined,
        }}
      />
    );
  }

  const display = chromeDisplayText(node);
  if (!display.trim()) return null;
  return <span style={style}>{display}</span>;
}

function NodeView({ node, props }: { node: ChromeNode; props: ChromeLayerViewProps }) {
  const { layer, logoSrc, heroSrc, companyName, onEditText } = props;
  switch (node.kind) {
    case 'rect':
      return (
        <div
          style={{
            position: 'absolute',
            left: node.x,
            top: node.y,
            width: node.w,
            height: node.h,
            background: chromeCss(node.fill),
          }}
        />
      );
    case 'poly':
      return (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${DOCUMENT_LAYOUT.pageWidthPt} ${layer.height}`}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: DOCUMENT_LAYOUT.pageWidthPt,
            height: layer.height,
            overflow: 'visible',
          }}
        >
          <polygon
            points={node.points.map(([x, y]) => `${x},${y}`).join(' ')}
            fill={chromeCss(node.fill)}
          />
        </svg>
      );
    case 'glow':
      return (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: DOCUMENT_LAYOUT.pageWidthPt,
            height: layer.height,
            background: `radial-gradient(circle ${node.r}px at ${node.cx}px ${node.cy}px, ${chromeCss(node.color)} 0%, ${chromeCss({ hex: node.color.hex, a: 0 })} 100%)`,
          }}
        />
      );
    case 'hero': {
      const style = heroStyle(node, heroSrc, layer.height);
      return style ? <div style={style} /> : null;
    }
    case 'logo':
      return logoSrc ? (
        <img
          src={logoSrc}
          alt={`${companyName} logo`}
          style={{
            position: 'absolute',
            left: node.x,
            top: node.y,
            width: node.w,
            height: node.h,
            objectFit: 'contain',
          }}
        />
      ) : (
        <Emblem node={node} />
      );
    case 'text':
      return <TextView node={node} onEditText={onEditText} />;
    default:
      return null;
  }
}

export function ChromeLayerView(props: ChromeLayerViewProps) {
  const { layer, clip = true, zIndex = 3 } = props;
  return (
    <div
      style={{
        position: 'relative',
        zIndex,
        width: '100%',
        height: layer.height,
        flexShrink: 0,
        overflow: clip ? 'hidden' : 'visible',
      }}
    >
      {layer.nodes.map((node, idx) => (
        <NodeView key={idx} node={node} props={props} />
      ))}
    </div>
  );
}
