import React from "react";
import { Composition } from "remotion";
import { DUR, FPS, H, W } from "./story";
import { STYLES } from "./catalog";
import { FILMS } from "./films";
import { StoryVideo } from "./StoryVideo";
import { GENERATED_STORY } from "./generated-story";

export const Root: React.FC = () => (
  <>
    {STYLES.map((s) => <Composition key={s.id} id={s.id} component={s.component} durationInFrames={DUR} fps={FPS} width={W} height={H} />)}
    {FILMS.map((f) => <Composition key={f.id} id={f.id} component={f.component} durationInFrames={f.durationInFrames ?? DUR} fps={FPS} width={f.width ?? W} height={f.height ?? H} />)}
    <Composition id="story-video" component={StoryVideo} durationInFrames={GENERATED_STORY.scenes.length * GENERATED_STORY.secondsPerScene * FPS} fps={FPS} width={W} height={H}/>
  </>
);
