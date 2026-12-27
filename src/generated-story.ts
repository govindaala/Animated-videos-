// Replaced by scripts/generate-story.mjs during a story-to-video run.
export const STORYBOARD = {
  title: "Preview story",
  summary: "Placeholder storyboard used only before a story is submitted.",
  secondsPerScene: 5,
  visualStyle: "auto",
  scenes: [
    { narration: "Paste a story in the GitHub Actions workflow to create your video.", background: "#f4efe5", objects: [{type:"person",label:"",color:"#3976a8",x:40,y:55,size:22,action:"stand"},{type:"book",label:"Story",color:"#e2a84a",x:65,y:55,size:22,action:"stand"}] },
    { narration: "Gemini will turn your story into illustrated scenes.", background: "#e9e4dc", objects: [{type:"book",label:"",color:"#e2a84a",x:40,y:55,size:22,action:"open"},{type:"star",label:"",color:"#3976a8",x:65,y:55,size:20,action:"shine"}] },
    { narration: "Remotion will render the final MP4.", background: "#f4efe5", objects: [{type:"person",label:"",color:"#3976a8",x:40,y:55,size:22,action:"stand"},{type:"star",label:"",color:"#e2a84a",x:65,y:55,size:20,action:"shine"}] },
    { narration: "Download the finished video from the workflow artifact.", background: "#e9e4dc", objects: [{type:"book",label:"",color:"#3976a8",x:40,y:55,size:22,action:"stand"},{type:"heart",label:"",color:"#d56a66",x:65,y:55,size:20,action:"shine"}] }
  ]
} as const;
