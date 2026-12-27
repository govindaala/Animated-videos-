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
  const renderSize=Math.max(210,Math.min(320,o.size*8.8));
  const px=o.x*10, py=o.y*12.5;
  const common={fill:o.color,stroke:style==="chalkboard"?"#fff4d6":"#211832",strokeWidth:style==="cel-anime-80s"?5:style==="pixel-art"?4:3,strokeLinejoin:"round" as const};
  let shape:React.ReactNode;
  switch(o.type){
    case "person":
      shape=<g>
        <ellipse cx="50" cy="104" rx="31" ry="7" fill="#211832" opacity=".22"/>
        <path d="M28 94 L32 48 Q50 39 68 48 L72 94Z" {...common}/>
        <path d="M34 91 L28 119 M66 91 L72 119" stroke="#211832" strokeWidth="11" strokeLinecap="round"/>
        <path d={action==="raise"?"M35 57 L12 25 M65 57 L87 25":action==="speak"?"M35 57 L12 45 M65 57 L87 45":"M35 57 L14 79 M65 57 L86 79"} stroke={common.stroke} strokeWidth="10" strokeLinecap="round"/>
        <circle cx="50" cy="22" r="16" fill={o.color==="#795548"?"#b9784f":"#d69a72"} stroke="#211832" strokeWidth="4"/>
        <path d="M31 17 Q33 -2 51 1 Q68 0 70 18 L62 15 L42 15Z" fill="#493126" stroke="#211832" strokeWidth="3"/>
        <path d="M27 10 Q50 -2 73 10 L76 16 L24 16Z" fill="#c28a42" stroke="#211832" strokeWidth="3"/>
        <path d="M43 24 Q46 27 49 24 M55 24 Q58 27 61 24" fill="none" stroke="#211832" strokeWidth="2.5"/>
        <path d={action==="cry"?"M43 33 Q50 27 57 33":"M43 32 Q50 37 57 32"} fill="none" stroke="#211832" strokeWidth="3"/>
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
  const rawFrame=useCurrentFrame();
  const f=Math.floor(rawFrame/3)*3;
  const pan=rawFrame*.28;
  const jitterX=Math.sin(f*.17)*1.4;
  const jitterY=Math.cos(f*.13)*1.2;
  const fade=1;
  const dark=p.style==="chalkboard"||p.style==="pixel-art";
  const fixed:Record<string,string>={"paper-cut":"#f0e1c8","chalkboard":"#203b35","pixel-art":"#17233d","watercolor":"#e8e4dc","clay-3d":"#e9e4dc"};
  const background=p.style==="flat-vector" ? p.scene.background : (fixed[p.style]||p.scene.background);
  const filter=p.style==="paper-cut"?"drop-shadow(6px 8px 0 rgba(70,45,25,.22))":p.style==="watercolor"?"blur(.35px) saturate(.82)":p.style==="clay-3d"?"drop-shadow(4px 7px 3px rgba(35,30,25,.28)) saturate(1.12)":p.style==="pixel-art"?"contrast(1.2)":"none";
  return <AbsoluteFill style={{backgroundColor:background,opacity:fade,overflow:"hidden"}}>
    <svg width="100%" height="100%" viewBox="0 0 1000 1250" style={{filter,imageRendering:p.style==="pixel-art"?"pixelated":"auto"}}>
      <defs>
        <linearGradient id="sceneSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#241653"/><stop offset="34%" stopColor="#7d327f"/><stop offset="65%" stopColor="#e66a78"/><stop offset="100%" stopColor="#ffd39a"/></linearGradient>
        <linearGradient id="animeGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9c805d"/><stop offset="1" stopColor="#30264a"/></linearGradient>
        <filter id="animePaint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".008 .025" numOctaves="2" seed="21" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="10"/><feGaussianBlur stdDeviation="1.1"/></filter>
        <filter id="animeBloom" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
        <filter id="animeGrain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .8 0 0 0 0 .72 0 0 0 0 .8 0 0 0 .22 0"/></filter>
      </defs>
      <rect width="1000" height="1250" fill="url(#sceneSky)"/>
      <circle cx="820" cy="360" r="260" fill="#ffdca2" opacity=".62" filter="url(#animeBloom)"/>
      <g filter="url(#animePaint)" transform={`translate(${-pan*.25} 0)`}>
        <path d="M-30 520 Q180 420 360 510 T740 490 T1060 520" fill="none" stroke="#ffb18b" strokeWidth="55" opacity=".62"/>
        <path d="M-20 620 Q200 520 440 620 T900 600" fill="none" stroke="#f58a87" strokeWidth="42" opacity=".65"/>
      </g>
      <g transform={`translate(${-pan*.45} 0)`}>
        {p.scene.objects.some(o=>o.type==="building") ?
          <g>{[0,1,2,3,4].map(i=><g key={i}><path d={`M${i*220-20} 520 V${270+(i%2)*90} L${i*220+95} ${220+(i%2)*90} L${i*220+210} ${270+(i%2)*90} V520Z`} fill={i%2?"#30234d":"#49315d"} stroke="#211832" strokeWidth="7"/>{[0,1,2,3].map(k=><rect key={k} x={i*220+25+(k%2)*75} y={300+(k>>1)*72+(i%2)*40} width="28" height="36" fill="#ffd18a" opacity=".85"/>)}</g>)}</g>
          : <g>{[0,1,2,3,4,5].map(i=><path key={i} d={`M${i*210-100} 820 Q${i*210+40} 600 ${i*210+190} 820`} fill="none" stroke={i%2?"#53634e":"#64764f"} strokeWidth="70" opacity=".7"/>)}</g>}
      </g>
      <path d="M0 800 Q240 710 480 805 T1000 780 V1250 H0Z" fill="url(#animeGround)" stroke="#211832" strokeWidth="8"/>
      {p.scene.objects.some(o=>o.type==="house") ? <g><path d="M90 810 L500 490 L910 810Z" fill="#8b4652" stroke="#211832" strokeWidth="12"/><rect x="160" y="790" width="680" height="300" fill="#c17b68" stroke="#211832" strokeWidth="12"/><rect x="430" y="860" width="140" height="230" fill="#49304b" stroke="#211832" strokeWidth="8"/><rect x="230" y="850" width="120" height="100" fill="#f7c68b" stroke="#211832" strokeWidth="8"/></g> : null}
      {p.scene.objects.some(o=>o.type==="building") ? <g><rect x="80" y="230" width="840" height="550" rx="18" fill="#d8e1e7" stroke="#526777" strokeWidth="12"/><rect x="140" y="300" width="720" height="220" fill="#b8d9e8" stroke="#526777" strokeWidth="10"/>{[0,1,2,3].map(i=><path key={i} d={`M${180+i*165} 300 V520`} stroke="#526777" strokeWidth="8"/>)}<rect x="120" y="650" width="760" height="100" fill="#8b5e3c"/></g> : null}
      {p.scene.objects.some(o=>o.type==="house") ? <g><path d="M0 930 H1000 V1250 H0Z" fill="#b78d69"/><rect x="80" y="190" width="250" height="240" fill="#b9e4f3" stroke="#7b5137" strokeWidth="20"/><path d="M205 190 V430 M80 310 H330" stroke="#7b5137" strokeWidth="12"/></g> : null}
      {p.style==="chalkboard"&&<path d="M40 80 H960 M40 1170 H960" stroke="#e7dfc3" strokeWidth="4" opacity=".35"/>}
      <g transform={`translate(${jitterX} ${jitterY})`}>{p.scene.objects.map((o,i)=><Shape key={i} o={o} f={f} style="cel-anime-80s"/>)}</g><rect width="1000" height="1250" filter="url(#animeGrain)" opacity=".22"/>
    </svg>
    <div style={{position:"absolute",left:65,right:65,bottom:105,textAlign:"center",fontSize:40,fontWeight:700,color:"#fff",fontFamily:"Noto Sans Devanagari, sans-serif",lineHeight:1.4,background:"rgba(18,35,48,.88)",borderRadius:22,padding:"18px 24px",textShadow:"0 2px 3px #111"}}>{p.scene.narration}</div>
    <div style={{position:"absolute",top:40,left:55,right:55,display:"flex",justifyContent:"space-between",fontSize:18,fontWeight:700,color:dark?"#fff4d6":"#263342"}}><span style={{fontFamily:"Noto Sans Devanagari, sans-serif"}}>{STORYBOARD.title}</span><span>{p.index+1}/{STORYBOARD.scenes.length}</span></div>
  </AbsoluteFill>;
};

export const StoryVideo:React.FC=()=>{
  const {fps}=useVideoConfig();
  const frames=STORYBOARD.secondsPerScene*fps;
  const style:string=STORYBOARD.visualStyle==="auto"?"cel-anime-80s":String(STORYBOARD.visualStyle);
  return <AbsoluteFill>{STORYBOARD.scenes.map((s,i)=><Sequence key={i} from={i*frames} durationInFrames={frames}><SceneView scene={s as unknown as Scene} index={i} style={style} duration={frames}/></Sequence>)}</AbsoluteFill>;
};
export const STORY_DURATION=STORYBOARD.scenes.length*STORYBOARD.secondsPerScene*30;
