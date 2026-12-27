import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { GENERATED_STORY } from "./generated-story";

const palettes: Record<string, { bg: string; fg: string; accent: string; panel: string }> = {
  "flat-vector": { bg: "#f3f0e8", fg: "#17212b", accent: "#e56b45", panel: "#ffffff" },
  "paper-cut": { bg: "#f2e7d5", fg: "#33261e", accent: "#cf5b45", panel: "#fff8ec" },
  "chalkboard": { bg: "#183b35", fg: "#f7f0d8", accent: "#f4c95d", panel: "#244d43" },
  "pixel-art": { bg: "#20243a", fg: "#f5f0c8", accent: "#ef7b70", panel: "#343b5a" },
  "anime-inspired": { bg: "#dceaf4", fg: "#172d48", accent: "#e66c83", panel: "#f8fbff" },
  "watercolor": { bg: "#e9e4d9", fg: "#3b4644", accent: "#c56f57", panel: "#f8f5ec" }
};
const { bg, fg, accent, panel } = palettes[GENERATED_STORY.style] ?? palettes["flat-vector"];
const W = 1080, H = 1350, FPS = 30;
const sceneFrames = GENERATED_STORY.secondsPerScene * FPS;

const Shape: React.FC<{ e: (typeof GENERATED_STORY.scenes)[number]["elements"][number]; frame: number; index: number }> = ({ e, frame, index }) => {
  const progress = interpolate(frame, [0, 24, sceneFrames - 24, sceneFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const x = e.x * W / 100, y = e.y * H / 100, s = e.size * 9;
  const drift = e.action === "rise" ? -progress * 90 : e.action === "fall" ? progress * 90 : e.action === "move-left" ? -progress * 130 : e.action === "move-right" ? progress * 130 : 0;
  const pulse = e.action === "pulse" ? 1 + Math.sin(frame / 5) * 0.12 : 1;
  const common = { fill: e.color, stroke: fg, strokeWidth: 4, strokeLinejoin: "round" as const };
  const transform = `translate(${x} ${y + drift}) scale(${pulse})`;
  return <g transform={transform} opacity={0.25 + progress * 0.75} key={index}>
    {e.kind === "circle" || e.kind === "sun" ? <circle r={s} {...common} /> :
     e.kind === "rect" ? <rect x={-s} y={-s} width={s*2} height={s*2} rx={e.kind === "rect" ? 10 : 0} {...common}/> :
     e.kind === "person" ? <g><circle cy={-s*1.1} r={s*.42} {...common}/><path d={`M0 ${-s*.6} L0 ${s*.7} M0 0 L${-s*.7} ${s*.4} M0 0 L${s*.7} ${s*.4} M0 ${s*.7} L${-s*.6} ${s*1.5} M0 ${s*.7} L${s*.6} ${s*1.5}`} fill="none" stroke={e.color} strokeWidth={s*.25} strokeLinecap="round"/></g> :
     e.kind === "tree" ? <g><path d={`M0 ${s} L0 ${-s*.5}`} stroke="#76513a" strokeWidth={s*.35}/><path d={`M0 ${-s*2} L${-s} ${s*.1} L${s} ${s*.1} Z`} {...common}/></g> :
     e.kind === "house" ? <g><rect x={-s} y={-s*.2} width={s*2} height={s*1.5} {...common}/><path d={`M${-s*1.3} ${-s*.2} L0 ${-s*1.5} L${s*1.3} ${-s*.2} Z`} {...common}/></g> :
     e.kind === "mountain" ? <path d={`M${-s*1.5} ${s} L0 ${-s} L${s*1.5} ${s} Z`} {...common}/> :
     e.kind === "vehicle" ? <g><rect x={-s*1.5} y={-s*.4} width={s*3} height={s} rx={s*.2} {...common}/><circle cx={-s*.8} cy={s*.7} r={s*.25} fill={fg}/><circle cx={s*.8} cy={s*.7} r={s*.25} fill={fg}/></g> :
     e.kind === "animal" ? <g><ellipse rx={s*1.1} ry={s*.65} {...common}/><circle cx={s*.9} cy={-s*.35} r={s*.45} {...common}/></g> :
     <path d={`M${-s} 0 L${s} 0`} stroke={e.color} strokeWidth={8} strokeLinecap="round"/>}
    {e.label ? <text y={s*2.2} textAnchor="middle" fill={fg} fontSize={25} fontWeight="700">{e.label}</text> : null}
  </g>;
};

export const StoryVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const sceneIndex = Math.min(GENERATED_STORY.scenes.length - 1, Math.floor(frame / sceneFrames));
  const localFrame = frame - sceneIndex * sceneFrames;
  const scene = GENERATED_STORY.scenes[sceneIndex];
  const fade = interpolate(localFrame, [0, 18, sceneFrames - 18, sceneFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ backgroundColor: bg, color: fg }}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
      <rect width={W} height={H} fill={bg}/>
      <circle cx={900} cy={170} r={120} fill={accent} opacity={0.12}/>
      <text x={72} y={100} fill={accent} fontSize={24} fontWeight="800" letterSpacing={5}>{GENERATED_STORY.title.toUpperCase()}</text>
      <rect x={60} y={145} width={960} height={1030} rx={28} fill={panel} opacity={0.62}/>
      <text x={90} y={220} fill={fg} fontSize={42} fontWeight="800">{scene.heading}</text>
      <text x={90} y={275} fill={fg} opacity={0.72} fontSize={23}>{scene.setting.slice(0, 75)}</text>
      {scene.elements.map((e, i) => <Shape key={i} e={e} frame={localFrame} index={i}/>)}
      {scene.caption ? <g><rect x={95} y={1070} width={890} height={70} rx={18} fill={fg} opacity={0.92}/><text x={540} y={1116} fill={bg} textAnchor="middle" fontSize={30} fontWeight="700">{scene.caption}</text></g> : null}
      <text x={80} y={1250} fill={fg} opacity={0.55} fontSize={20}>{String(sceneIndex + 1).padStart(2,"0")} / {String(GENERATED_STORY.scenes.length).padStart(2,"0")}</text>
      <rect x={80} y={1280} width={920} height={8} rx={4} fill={fg} opacity={0.12}/>
      <rect x={80} y={1280} width={920 * (frame / Math.max(1, durationInFrames - 1))} height={8} rx={4} fill={accent}/>
    </svg>
  </AbsoluteFill>;
};
