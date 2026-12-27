import fs from "node:fs";
import path from "node:path";

const apiKey = process.env.GEMINI_API_KEY;
const story = (process.env.STORY ?? "").trim();
const requestedStyle = process.env.VISUAL_STYLE ?? "auto";
const secondsPerScene = Number(process.env.SECONDS_PER_SCENE ?? 5);

if (!apiKey) throw new Error("GEMINI_API_KEY secret is missing.");
if (story.length < 20) throw new Error("Please paste a story of at least 20 characters.");
if (story.length > 18000) throw new Error("Story is too long. Maximum is 18,000 characters.");
if (![4, 5, 6, 8].includes(secondsPerScene)) throw new Error("Unsupported scene duration.");

const prompt = `You are a storyboard director. Turn the user's story into a coherent, visually engaging 2D animated short.
Return ONLY valid JSON, no markdown, with this exact shape:
{
 "title":"short title",
 "style":"one of flat-vector,paper-cut,chalkboard,pixel-art,anime-inspired,watercolor",
 "scenes":[
  {"heading":"short scene heading","caption":"very short on-screen caption, or empty string",
   "setting":"one short sentence describing the background",
   "elements":[
    {"kind":"person|circle|rect|tree|house|sun|mountain|vehicle|animal|line",
     "label":"short optional label","x":50,"y":55,"size":14,
     "color":"#hex","action":"still|rise|fall|move-left|move-right|pulse"}
   ]}
  ]
}
Rules:
- Create 4 to 12 scenes. Keep the story's actual events and order. Do not invent plot events or facts.
- Each scene should depict one clear visual beat; use 2 to 7 elements.
- x and y are percentages from 5 to 95. size is 5 to 35.
- Use only the listed kinds/actions. Use safe, simple colors in #RRGGBB format.
- Do not put long text inside the video. Captions must be under 7 words.
- Choose a fitting style. Requested style: ${requestedStyle}. If auto, choose yourself.
- The video is silent; do not create audio or claim speech is heard.
- Make objects concrete and visually recognizable. Avoid abstract descriptions.
- No real brand logos or copyrighted characters.
USER STORY:
${story}`;

const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey), {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: "application/json", temperature: 0.35, maxOutputTokens: 7000 }
  })
});
if (!response.ok) throw new Error(`Gemini API error ${response.status}: ${(await response.text()).slice(0, 1200)}`);
const payload = await response.json();
const raw = payload.candidates?.[0]?.content?.parts?.map(p => p.text ?? "").join("").trim();
if (!raw) throw new Error("Gemini returned an empty storyboard.");
let plan;
try { plan = JSON.parse(raw); } catch { throw new Error("Gemini did not return valid JSON. Try again."); }

const allowedKinds = new Set(["person","circle","rect","tree","house","sun","mountain","vehicle","animal","line"]);
const allowedActions = new Set(["still","rise","fall","move-left","move-right","pulse"]);
const allowedStyles = new Set(["flat-vector","paper-cut","chalkboard","pixel-art","anime-inspired","watercolor"]);
if (!Array.isArray(plan.scenes) || plan.scenes.length < 4 || plan.scenes.length > 12) throw new Error("Storyboard must contain 4–12 scenes.");
plan.style = allowedStyles.has(plan.style) ? plan.style : "flat-vector";
plan.scenes = plan.scenes.map((scene, i) => {
  if (!Array.isArray(scene.elements) || scene.elements.length < 2) throw new Error(`Scene ${i + 1} has too few elements.`);
  return {
    heading: String(scene.heading ?? `Scene ${i + 1}`).slice(0, 70),
    caption: String(scene.caption ?? "").slice(0, 42),
    setting: String(scene.setting ?? "").slice(0, 180),
    elements: scene.elements.slice(0, 7).map(e => ({
      kind: allowedKinds.has(e.kind) ? e.kind : "circle",
      label: String(e.label ?? "").slice(0, 22),
      x: Math.max(5, Math.min(95, Number(e.x) || 50)),
      y: Math.max(5, Math.min(95, Number(e.y) || 50)),
      size: Math.max(5, Math.min(35, Number(e.size) || 14)),
      color: /^#[0-9a-fA-F]{6}$/.test(e.color) ? e.color : "#4f86c6",
      action: allowedActions.has(e.action) ? e.action : "still"
    }))
  };
});
plan.title = String(plan.title ?? "My Story").slice(0, 100);
plan.secondsPerScene = secondsPerScene;
plan.fps = 30;
plan.width = 1080;
plan.height = 1350;
fs.mkdirSync("out", { recursive: true });
fs.writeFileSync("out/storyboard.json", JSON.stringify(plan, null, 2));
fs.writeFileSync(path.join("src", "generated-story.ts"), "export const GENERATED_STORY = " + JSON.stringify(plan) + " as unknown as { title: string; style: string; secondsPerScene: number; fps: number; width: number; height: number; scenes: { heading: string; caption: string; setting: string; elements: { kind: string; label: string; x: number; y: number; size: number; color: string; action: string }[] }[] };\\n");
console.log(`Storyboard ready: ${plan.title} — ${plan.scenes.length} scenes, ${plan.scenes.length * secondsPerScene}s, style ${plan.style}.`);
