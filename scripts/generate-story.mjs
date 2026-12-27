import { writeFile } from "node:fs/promises";

const story = (process.env.STORY_TEXT ?? "").trim();
const key = process.env.GEMINI_API_KEY;
const style = process.env.VISUAL_STYLE ?? "auto";
const seconds = Number(process.env.SECONDS_PER_SCENE ?? 5);

if (!story) throw Error("Story is empty.");
if (story.length > 18000) throw Error("Maximum story length is 18,000 characters.");
if (!key) throw Error("GEMINI_API_KEY secret is missing.");
if (![4, 5, 6, 8].includes(seconds)) throw Error("Invalid scene duration.");

const types = new Set(["person","animal","building","tree","vehicle","sun","moon","cloud","mountain","house","book","document","file","heart","star","table","cup","ball","bridge","envelope","fish","money","cash","sack","bag","microphone","river","generic"]);
const basePrompt = `Turn this story into a chronological illustrated video storyboard.
Return ONLY valid JSON: { "title": "...", "summary": "...", "scenes": [{ "narration": "non-empty sentence in the story language", "background": "#RRGGBB", "objects": [{"type":"person","label":"short visible label","color":"#RRGGBB","x":50,"y":55,"size":24,"action":"speak"}] }] }.
Create 5-12 scenes when the story has enough events; every scene MUST have non-empty narration and 3-7 objects.
Allowed types: person, animal, building, tree, vehicle, sun, moon, cloud, mountain, house, book, document, file, heart, star, table, cup, ball, bridge, envelope, fish, money, cash, sack, bag, microphone, river, generic.
Actions may be stand, walk, speak, cry, jump, rise, grow, shake, tilt, raise, open, pour, shine.
x/y are numbers 8-92; size is 18-32. Keep labels short and visually meaningful.
IMPORTANT STORY COVERAGE: create a separate scene for every major event or joke/punchline. Do not omit named characters, important objects, cause-and-effect, or the ending. Use specific objects (bridge, envelope, file, money, cement sacks, fish, microphone) when the story mentions them, instead of generic symbols. Preserve key spoken lines and events in the original story language; do not over-compress the story. Make scenes visually distinct with suitable background colors and clear foreground contrast. Do not invent major plot.
Visual treatment: ${style}. Story language must be preserved. Story:
${story}`;

async function askGemini(prompt) {
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.25, maxOutputTokens: 12000, thinkingConfig: { thinkingLevel: "LOW" } }
    })
  });
  const data = await response.json();
  if (!response.ok) throw Error("Gemini API " + response.status + ": " + JSON.stringify(data).slice(0, 1500));
  const raw = data.candidates?.[0]?.content?.parts?.map(p => p.text ?? "").join("") ?? "";
  try {
    return JSON.parse(raw.replace(/^\s*```(?:json)?\s*/i, "").replace(/\s*```\s*$/, ""));
  } catch {
    throw Error("Gemini returned invalid JSON: " + raw.slice(0, 500));
  }
}

function validateAndNormalize(board) {
  if (!Array.isArray(board?.scenes) || board.scenes.length < 4 || board.scenes.length > 12) {
    throw Error("Storyboard must contain 4-12 scenes.");
  }
  for (let i = 0; i < board.scenes.length; i++) {
    const scene = board.scenes[i];
    if (typeof scene?.narration !== "string" || !scene.narration.trim()) {
      throw Error("Scene " + (i + 1) + " has missing narration.");
    }
    if (!Array.isArray(scene.objects)) throw Error("Scene " + (i + 1) + " has no objects array.");
    // Recover from minor model formatting errors instead of failing the whole video.
    scene.objects = scene.objects.slice(0, 7);
    while (scene.objects.length < 2) {
      scene.objects.push({ type: "generic", label: "Scene detail", color: "#3976a8", x: 50 + scene.objects.length * 8, y: 60, size: 16, action: "stand" });
    }
    scene.background = /^#[0-9a-f]{6}$/i.test(scene.background ?? "") ? scene.background : "#f4efe5";
    scene.objects = scene.objects.map((o, index) => ({
      type: types.has(o?.type) ? o.type : "generic",
      label: String(o?.label ?? (index === 0 ? "Main subject" : "Scene detail")).slice(0, 18),
      color: /^#[0-9a-f]{6}$/i.test(o?.color ?? "") ? o.color : "#3976a8",
      x: Math.max(5, Math.min(95, Number(o?.x) || 50)),
      y: Math.max(12, Math.min(88, Number(o?.y) || 55)),
      size: Math.max(8, Math.min(32, Number(o?.size) || 18)),
      action: ["stand","walk","speak","cry","jump","rise","grow","shake","tilt","raise","open","pour","shine"].includes(String(o?.action ?? "")) ? String(o.action) : "stand"
    }));
  }
  board.title = String(board.title ?? "My Story").slice(0, 80);
  board.summary = String(board.summary ?? "").slice(0, 240);
  return board;
}

let board, lastError;
for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    const prompt = attempt === 1 ? basePrompt :
      basePrompt + "\n\nIMPORTANT REPAIR: Your previous JSON failed validation: " + lastError +
      ". Regenerate the COMPLETE storyboard as valid JSON. Every scene must have narration and 2-7 objects. Do not omit any scene.";
    board = validateAndNormalize(await askGemini(prompt));
    console.log("Storyboard accepted on attempt " + attempt + ".");
    break;
  } catch (error) {
    lastError = error.message;
    console.log("Storyboard attempt " + attempt + " failed: " + lastError);
    if (attempt === 3) throw Error("Storyboard generation failed after 3 attempts: " + lastError);
  }
}

const output = { ...board, secondsPerScene: seconds, visualStyle: style };
await writeFile("src/generated-story.ts", "// Generated storyboard.\nexport const STORYBOARD = " + JSON.stringify(output, null, 2) + " as const;\n");
console.log("Storyboard ready: " + board.title + " (" + board.scenes.length + " scenes).");
