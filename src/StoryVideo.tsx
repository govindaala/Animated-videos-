import React from "react";
import {AbsoluteFill,Sequence,interpolate,useCurrentFrame,useVideoConfig} from "remotion";
import {STORYBOARD} from "./generated-story";

type Obj={type:string;label:string;color:string;x:number;y:number;size:number;action:string};
type Scene={narration:string;background:string;objects:readonly Obj[]};

const Shape:React.FC<{o:Obj;f:number;style:string}> = ({o,f,style}) => {
  const action=o.action.toLowerCase();
  const moveX=action==="walk" ? Math.sin(f/8)*34 : action==="shake" ? Math.sin(f/2)*12 : 0;
  const moveY=action==="jump" ? -Math.abs(Math.sin(f/7))*42 : action==="rise" ? -Math.sin(f/12)*30 : action==="grow" ? -Math.sin(f/12)*18 : action==="speak" ? Math.sin(f/5)*7 : 0;
  const scale=action==="grow" ? 1+Math.max(0,Math.sin(f/12))*.18 : action==="shine" ? 1+Math.sin(f/7)*.09 : 1+Math.sin(f/10)*.012;
  const rotation=action==="shake" ? Math.sin(f/2)*8 : action==="tilt" ? Math.sin(f/14)*9 : action==="pour" ? -18+Math.sin(f/12)*5 : action==="open" ? Math.sin(f/12)*30 : 0;
  const renderSize=Math.max(190,Math.min(290,o.size*7.8));
  const px=o.x*10, py=o.y*12.5;
  const common={fill:o.color,stroke:style==="chalkboard"?"#fff4d6":"#263342",strokeWidth:style==="pixel-art"?4:2.5};
  let shape:React.ReactNode;
  switch(o.type){
    case "person":
      shape=<g>
        <circle cx="50" cy="22" r="15" {...common}/>
        <path d="M28 94 L32 48 Q50 39 68 48 L72 94Z" {...common}/>
        <path d={action==="raise"?"M35 57 L12 25 M65 57 L87 25":"M35 57 L14 79 M65 57 L86 79"} stroke={common.stroke} strokeWidth="8" strokeLinecap="round"/>
        <path d="M39 22 Q43 25 47 22 M56 22 Q60 25 64 22" fill="none" stroke="#263342" strokeWidth="2.5"/>
        <path d={action==="cry"?"M43 30 Q50 24 57 30":"M43 31 Q50 35 57 31"} fill="none" stroke="#263342" strokeWidth="2.5"/>
      </g>;break;
    case "animal": shape=<><ellipse cx="48" cy="59" rx="35" ry="23" {...common}/><circle cx="79" cy="42" r="17" {...common}/><path d="M70 27 L66 12 L82 25 M83 28 L96 15 L94 35" {...common}/></>;break;
    case "tree": shape=<><rect x="43" y="55" width="14" height="40" fill="#805333"/><circle cx="50" cy="38" r="30" {...common}/></>;break;
    case "sun":case "ball": shape=<circle cx="50" cy="50" r="36" {...common}/>;break;
    case "moon": shape=<path d="M65 10 A40 40 0 1 0 90 75 A32 32 0 0 1 65 10Z" {...common}/>;break;
    case "star": shape=<polygon points="50,8 61,37 92,38 68,58 76,89 50,72 24,89 32,58 8,38 39,37" {...common}/>;break;
    case "house":case "building": shape=<><rect x="20" y="43" width="60" height="48" {...common}/><path d="M12 46 L50 12 L88 46Z" {...common}/><rect x="43" y="63" width="14" height="28" fill="#f2c66d"/></>;break;
    case "cloud": shape=<><circle cx="35" cy="55" r="22" {...common}/><circle cx="55" cy="40" r="27" {...common}/><circle cx="75" cy="57" r="19" {...common}/><rect x="26" y="54" width="58" height="22" {...common}/></>;break;
    case "mountain": shape=<polygon points="5,90 42,20 63,60 78,35 98,90" {...common}/>;break;
    case "vehicle": shape=<><rect x="12" y="35" width="76" height="42" rx="12" {...common}/><circle cx="30" cy="80" r="9" fill="#263342"/><circle cx="72" cy="80" r="9" fill="#263342"/></>;break;
    case "book":case "document":case "file": shape=<><path d="M18 10 H65 L84 29 V90 H18Z" {...common}/><path d="M65 10 V30 H84 M30 48 H70 M30 62 H70 M30 76 H60" fill="none" stroke={common.stroke} strokeWidth="4"/></>;break;
    case "cup": shape=<><path d="M25 22 L75 22 L68 88 L32 88Z" {...common}/><path d="M75 35 Q100 32 88 62 L70 65" fill="none" stroke={common.stroke} strokeWidth="6"/></>;break;
    case "table": shape=<><rect x="12" y="38" width="76" height="15" {...common}/><path d="M25 53 L20 91 M75 53 L80 91" stroke={common.stroke} strokeWidth="7"/></>;break;
    case "heart": shape=<path d="M50 88 C5 57 8 28 29 23 C42 20 49 30 50 34 C58 17 88 18 93 42 C98 64 69 79 50 88Z" {...common}/>;break;
    case "bridge": shape=<><path d="M5 48 H95 M12 48 Q50 95 88 48 M18 48 V80 M82 48 V80" fill="none" stroke={common.stroke} strokeWidth="9"/><path d="M5 82 H95" stroke={o.color} strokeWidth="8"/></>;break;
    case "envelope": shape=<><rect x="8" y="22" width="84" height="58" rx="5" {...common}/><path d="M10 25 L50 58 L90 25" fill="none" stroke={common.stroke} strokeWidth="4"/></>;break;
    case "fish": shape=<><ellipse cx="48" cy="50" rx="31" ry="20" {...common}/><path d="M75 50 L96 31 V69Z" {...common}/><circle cx="32" cy="45" r="3" fill="#263342"/></>;break;
    case "money":case "cash": shape=<><rect x="8" y="20" width="84" height="60" rx="5" {...common}/><circle cx="50" cy="50" r="18" fill="none" stroke={common.stroke} strokeWidth="4"/><path d="M50 36 V64 M42 42 H57 M42 56 H58" stroke={common.stroke} strokeWidth="3"/></>;break;
    case "sack":case "bag": shape=<><path d="M32 20 Q50 32 68 20 L84 88 H16Z" {...common}/><path d="M35 20 Q50 10 65 20" fill="none" stroke={common.stroke} strokeWidth="5"/></>;break;
    case "microphone": shape=<><rect x="38" y="8" width="24" height="55" rx="12" {...common}/><path d="M25 42 Q25 82 50 82 Q75 82 75 42 M50 82 V98 M35 98 H65" fill="none" stroke={common.stroke} strokeWidth="6"/></>;break;
    case "river": shape=<path d="M5 15 Q35 35 18 52 Q5 72 35 88 Q65 104 82 80 Q100 58 82 42 Q65 25 95 8" fill="none" stroke={o.color} strokeWidth="18" strokeLinecap="round"/>;break;
    default: shape=<><circle cx="50" cy="50" r="35" {...common}/><path d="M30 50 H70 M50 30 V70" stroke={common.stroke} strokeWidth="5"/></>;
  }
  return <g transform={`translate(${px-renderSize/2+moveX},${py-renderSize/2+moveY}) rotate(${rotation} ${renderSize/2} ${renderSize/2}) scale(${scale})`}>
    <g transform={`scale(${renderSize/100})`}>{shape}</g>
    {o.label ? <text x={renderSize/2} y={renderSize+19} textAnchor="middle" fontSize="25" fontWeight="800" fill={style==="chalkboard"?"#fff4d6":"#263342"} stroke={style==="chalkboard"?"#203b35":"#f4efe5"} strokeWidth="3" paintOrder="stroke">{o.label.slice(0,16)}</text> : null}
  </g>;
};

const SceneView:React.FC<{scene:Scene;index:number;style:string;duration:number}> = (p) => {
  const f=useCurrentFrame();
  const fade=1;
  const dark=p.style==="chalkboard"||p.style==="pixel-art";
  const fixed:Record<string,string>={"paper-cut":"#f0e1c8","chalkboard":"#203b35","pixel-art":"#17233d","watercolor":"#e8e4dc","clay-3d":"#e9e4dc"};
  const background=p.style==="flat-vector" ? p.scene.background : (fixed[p.style]||p.scene.background);
  const filter=p.style==="paper-cut"?"drop-shadow(6px 8px 0 rgba(70,45,25,.22))":p.style==="watercolor"?"blur(.35px) saturate(.82)":p.style==="clay-3d"?"drop-shadow(4px 7px 3px rgba(35,30,25,.28)) saturate(1.12)":p.style==="pixel-art"?"contrast(1.2)":"none";
  return <AbsoluteFill style={{backgroundColor:background,opacity:fade,overflow:"hidden"}}>
    <svg width="100%" height="100%" viewBox="0 0 1000 1250" style={{filter,imageRendering:p.style==="pixel-art"?"pixelated":"auto"}}>
      <defs><linearGradient id="sceneSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p.scene.background}/><stop offset="1" stopColor="#dce9e8"/></linearGradient></defs>
      <rect width="1000" height="1250" fill="url(#sceneSky)"/>
      <circle cx="850" cy="170" r="70" fill="#ffd166" opacity=".9"/>
      <path d="M0 760 Q180 610 360 740 T720 710 T1000 730 V1250 H0Z" fill="#9bbd88" opacity=".9"/>
      <path d="M0 920 Q250 850 500 930 T1000 900 V1250 H0Z" fill="#76a85e"/>
      <path d="M0 920 H1000" stroke="#e0c17b" strokeWidth="12" opacity=".7"/>
      <g fill="#fff" opacity=".72"><ellipse cx="150" cy="170" rx="58" ry="22"/><ellipse cx="192" cy="160" rx="40" ry="28"/><ellipse cx="230" cy="175" rx="52" ry="20"/><ellipse cx="600" cy="260" rx="55" ry="20"/><ellipse cx="640" cy="248" rx="40" ry="25"/></g>
      {p.scene.objects.some(o=>o.type==="building") ? <g><rect x="80" y="230" width="840" height="550" rx="18" fill="#d8e1e7" stroke="#526777" strokeWidth="12"/><rect x="140" y="300" width="720" height="220" fill="#b8d9e8" stroke="#526777" strokeWidth="10"/>{[0,1,2,3].map(i=><path key={i} d={`M${180+i*165} 300 V520`} stroke="#526777" strokeWidth="8"/>)}<rect x="120" y="650" width="760" height="100" fill="#8b5e3c"/></g> : null}
      {p.scene.objects.some(o=>o.type==="house") ? <g><path d="M0 930 H1000 V1250 H0Z" fill="#b78d69"/><rect x="80" y="190" width="250" height="240" fill="#b9e4f3" stroke="#7b5137" strokeWidth="20"/><path d="M205 190 V430 M80 310 H330" stroke="#7b5137" strokeWidth="12"/></g> : null}
      {p.style==="chalkboard"&&<path d="M40 80 H960 M40 1170 H960" stroke="#e7dfc3" strokeWidth="4" opacity=".35"/>}
      {p.scene.objects.map((o,i)=><Shape key={i} o={o} f={f} style={p.style}/>)}
    </svg>
    <div style={{position:"absolute",left:65,right:65,bottom:105,textAlign:"center",fontSize:40,fontWeight:700,color:"#fff",fontFamily:"Noto Sans Devanagari, sans-serif",lineHeight:1.4,background:"rgba(18,35,48,.88)",borderRadius:22,padding:"18px 24px",textShadow:"0 2px 3px #111"}}>{p.scene.narration}</div>
    <div style={{position:"absolute",top:40,left:55,right:55,display:"flex",justifyContent:"space-between",fontSize:18,fontWeight:700,color:dark?"#fff4d6":"#263342"}}><span style={{fontFamily:"Noto Sans Devanagari, sans-serif"}}>{STORYBOARD.title}</span><span>{p.index+1}/{STORYBOARD.scenes.length}</span></div>
  </AbsoluteFill>;
};

export const StoryVideo:React.FC=()=>{
  const {fps}=useVideoConfig();
  const frames=STORYBOARD.secondsPerScene*fps;
  const style:string=STORYBOARD.visualStyle==="auto"?"flat-vector":String(STORYBOARD.visualStyle);
  return <AbsoluteFill>{STORYBOARD.scenes.map((s,i)=><Sequence key={i} from={i*frames} durationInFrames={frames}><SceneView scene={s as unknown as Scene} index={i} style={style} duration={frames}/></Sequence>)}</AbsoluteFill>;
};
export const STORY_DURATION=STORYBOARD.scenes.length*STORYBOARD.secondsPerScene*30;
