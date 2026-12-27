import { writeFile } from "node:fs/promises";
const story=(process.env.STORY_TEXT??"").trim(),key=process.env.GEMINI_API_KEY;
const style=process.env.VISUAL_STYLE??"auto",seconds=Number(process.env.SECONDS_PER_SCENE??5);
if(!story)throw Error("Story is empty.");if(story.length>18000)throw Error("Maximum story length is 18,000 characters.");if(!key)throw Error("GEMINI_API_KEY secret is missing.");if(![4,5,6,8].includes(seconds))throw Error("Invalid scene duration.");
const prompt="Turn this story into a chronological illustrated video storyboard. Return ONLY JSON with {title,summary,scenes:[{narration,background,objects:[{type,label,color,x,y,size,action}]}]}. Make 4-12 scenes, 2-7 objects each. Types: person,animal,building,tree,vehicle,sun,moon,cloud,mountain,house,book,heart,star,table,cup,ball,generic. x/y percentages 5-95; size 8-32. Short labels only. Preserve key events and ending; don't invent major plot. Keep narration in the story language. Visual treatment: "+style+". Story:\n"+story;
const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json",temperature:.35,maxOutputTokens:12000,thinkingConfig:{thinkingLevel:"LOW"}}})});
const data=await res.json();if(!res.ok)throw Error("Gemini API "+res.status+": "+JSON.stringify(data).slice(0,1500));
const raw=data.candidates?.[0]?.content?.parts?.map(p=>p.text??"").join("")??"";let board;
try{board=JSON.parse(raw.replace(/^\s*```(?:json)?\s*/i,"").replace(/\s*```\s*$/,""));}catch{throw Error("Gemini returned invalid JSON: "+raw.slice(0,700));}
if(!Array.isArray(board.scenes)||board.scenes.length<4||board.scenes.length>12)throw Error("Storyboard must contain 4-12 scenes.");
const types=new Set(["person","animal","building","tree","vehicle","sun","moon","cloud","mountain","house","book","heart","star","table","cup","ball","generic"]);
for(let i=0;i<board.scenes.length;i++){const s=board.scenes[i];if(!s.narration||!Array.isArray(s.objects)||s.objects.length<2||s.objects.length>7)throw Error("Invalid scene "+(i+1));s.background=/^#[0-9a-f]{6}$/i.test(s.background??"")?s.background:"#f4efe5";s.objects=s.objects.map(o=>({type:types.has(o.type)?o.type:"generic",label:String(o.label??"").slice(0,18),color:/^#[0-9a-f]{6}$/i.test(o.color??"")?o.color:"#3976a8",x:Math.max(5,Math.min(95,Number(o.x)||50)),y:Math.max(12,Math.min(88,Number(o.y)||55)),size:Math.max(8,Math.min(32,Number(o.size)||18)),action:String(o.action??"stand")}));}
board.title=String(board.title??"My Story").slice(0,80);board.summary=String(board.summary??"").slice(0,240);
const out={...board,secondsPerScene:seconds,visualStyle:style};
await writeFile("src/generated-story.ts","// Generated storyboard.\nexport const STORYBOARD = "+JSON.stringify(out,null,2)+" as const;\n");
console.log("Storyboard ready: "+board.title+" ("+board.scenes.length+" scenes).");
