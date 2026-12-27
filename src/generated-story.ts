export const GENERATED_STORY = {
  title: "Generated Story",
  style: "flat-vector",
  secondsPerScene: 5,
  fps: 30,
  width: 1080,
  height: 1350,
  scenes: [{
    heading: "Preview scene",
    caption: "",
    setting: "Run the Story to Animated Video workflow to replace this placeholder.",
    elements: [
      { kind: "circle", label: "Start", x: 35, y: 55, size: 12, color: "#e56b45", action: "pulse" },
      { kind: "person", label: "Story", x: 65, y: 58, size: 10, color: "#4f86c6", action: "still" }
    ]
  }]
} as unknown as { title: string; style: string; secondsPerScene: number; fps: number; width: number; height: number; scenes: { heading: string; caption: string; setting: string; elements: { kind: string; label: string; x: number; y: number; size: number; color: string; action: string }[] }[] };
