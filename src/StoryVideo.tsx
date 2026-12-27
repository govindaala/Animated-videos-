import React from "react";
import {AbsoluteFill,Sequence,interpolate,useCurrentFrame,useVideoConfig} from "remotion";
import {STORYBOARD} from "./generated-story";
type Obj={type:string;label:string;color:string;x:number;y:number;size:number;action:string};
type Scene={narration:string;background:string;objects:readonly Obj[]};
const Shape:React.FC<{o:Obj;f:number;style:string}>=({o,f,style})=>{
 const s=o.size*(1+Math.sin(f/9)*.035),y=o.y+(o.action==="rise"||o.action==="grow"?-Math.sin(f/12)*1.5:0),x=o.x;
 const common={fill:o.color,stroke:style==="chalkboard"?"#fff4d6":"#263342",strokeWidth:style==="pixel-art"?3:2};
 let shape:React.ReactNode;
 switch(o.type){
 case "person":shape=<><circle cx="50" cy="23" r="14" {...common}/><path d="M28 92 L32 49 Q50 38 68 49 L72 92Z" {...common}/><path d="M35 57 L17 78 M65 57 L83 78" stroke={common.stroke} strokeWidth="7"/></>;break;
 case "animal":shape=<><ellipse cx="50" cy="57" rx="35" ry="22" {...common}/><circle cx="79" cy="42" r="16" {...common}/></>;break;
 case "tree":shape=<><rect x="43" y="55" width="14" height="38" fill="#805333"/><circle cx="50" cy="38" r="28" {...common}/></>;break;
 case "sun":case "ball":shape=<circle cx="50" cy="50" r="36" {...common}/>;break;
 case "star":shape=<polygon points="50,8 61,37 92,38 68,58 76,89 50,72 24,89 32,58 8,38 39,37" {...common}/>;break;
 case "house":case "building":shape=<><rect x="20" y="43" width="60" height="48" {...common}/><path d="M12 46 L50 12 L88 46Z" {...common}/><rect x="43" y="63" width="14" height="28" fill="#f2c66d"/></>;break;
 case "cloud":shape=<><circle cx="35" cy="55" r="22" {...common}/><circle cx="55" cy="40" r="27" {...common}/><circle cx="75" cy="57" r="19" {...common}/><rect x="26" y="54" width="58" height="22" {...common}/></>;break;
 case "mountain":shape=<polygon points="5,90 42,20 63,60 78,35 98,90" {...common}/>;break;
 case "vehicle":shape=<><rect x="12" y="35" width="76" height="42" rx="12" {...common}/><circle cx="30" cy="80" r="9" fill="#263342"/><circle cx="72" cy="80" r="9" fill="#263342"/></>;break;
 case "book":shape=<path d="M10 22 Q30 12 50 27 Q70 12 90 22 L90 83 Q70 73 50 88 Q30 73 10 83Z" {...common}/>;break;
 case "cup":shape=<><path d="M25 22 L75 22 L68 88 L32 88Z" {...common}/><path d="M75 35 Q100 32 88 62 L70 65" fill="none" stroke={common.stroke} strokeWidth="6"/></>;break;
 case "table":shape=<><rect x="12" y="38" width="76" height="15" {...common}/><path d="M25 53 L20 91 M75 53 L80 91" stroke={common.stroke} strokeWidth="7"/></>;break;
 case "heart":shape=<path d="M50 88 C5 57 8 28 29 23 C42 20 49 30 50 34 C58 17 88 18 93 42 C98 64 69 79 50 88Z" {...common}/>;break;
 default:shape=<><circle cx="50" cy="50" r="35" {...common}/><path d="M30 50 H70 M50 30 V70" stroke={common.stroke} strokeWidth="5"/></>;
 }
 return <g transform={"translate("+(x*10-s*.5)+","+(y*10-s*.5)+") scale("+(s/100)+")"}>{shape}</g>;
};
const SceneView:React.FC<{scene:Scene;index:number;style:string}>=(p)=>{
 const f=useCurrentFrame(),fade=interpolate(f,[0,10,100,120],[0,1,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const dark=p.style==="chalkboard"||p.style==="pixel-art";
 const bg:Record<string,string>={"flat-vector":"#f4efe5","paper-cut":"#f0e1c8","chalkboard":"#203b35","pixel-art":"#17233d","watercolor":"#e8e4dc","clay-3d":"#e9e4dc"};
 const filter=p.style==="paper-cut"?"drop-shadow(6px 8px 0 rgba(70,45,25,.22))":p.style==="watercolor"?"blur(.35px) saturate(.82)":p.style==="clay-3d"?"drop-shadow(4px 7px 3px rgba(35,30,25,.28)) saturate(1.12)":p.style==="pixel-art"?"contrast(1.2)":"none";
 return <AbsoluteFill style={{backgroundColor:bg[p.style]||p.scene.background,opacity:fade,overflow:"hidden"}}>
 <svg width="100%" height="100%" viewBox="0 0 1000 1250" style={{filter,imageRendering:p.style==="pixel-art"?"pixelated":"auto"}}>
 {p.style==="chalkboard"&&<path d="M40 80 H960 M40 1170 H960" stroke="#e7dfc3" strokeWidth="4" opacity=".35"/>}
 {p.scene.objects.map((o,i)=><Shape key={i} o={o} f={f} style={p.style}/>)}
 </svg>
 <div style={{position:"absolute",left:65,right:65,bottom:105,textAlign:"center",fontSize:34,fontWeight:700,color:dark?"#fff4d6":"#263342",fontFamily:p.style==="pixel-art"?"monospace":"Arial"}}>{p.scene.narration}</div>
 <div style={{position:"absolute",top:40,left:55,right:55,display:"flex",justifyContent:"space-between",fontSize:18,fontWeight:700,color:dark?"#fff4d6":"#263342"}}><span>{STORYBOARD.title}</span><span>{p.index+1}/{STORYBOARD.scenes.length}</span></div>
 </AbsoluteFill>;
};
export const StoryVideo:React.FC=()=>{
 const {fps}=useVideoConfig(),frames=STORYBOARD.secondsPerScene*fps,style=STORYBOARD.visualStyle==="auto"?"flat-vector":STORYBOARD.visualStyle;
 return <AbsoluteFill>{STORYBOARD.scenes.map((s,i)=><Sequence key={i} from={i*frames} durationInFrames={frames}><SceneView scene={s as unknown as Scene} index={i} style={style}/></Sequence>)}</AbsoluteFill>;
};
export const STORY_DURATION=STORYBOARD.scenes.length*STORYBOARD.secondsPerScene*30;
