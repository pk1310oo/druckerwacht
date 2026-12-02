import { Composition, Folder } from "remotion";
import { AiScene, EndScene, FleetScene, FPS, HookScene, LiveScene, Promo, sceneFrames, SleepScene, StatsScene, totalFrames } from "./Promo";

const W = 1080;
const H = 1920;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Promo" component={Promo} durationInFrames={totalFrames()} fps={FPS} width={W} height={H} />
      <Folder name="Szenen">
        <Composition id="Hook" component={HookScene} durationInFrames={sceneFrames("s1-hook")} fps={FPS} width={W} height={H} />
        <Composition id="Live" component={LiveScene} durationInFrames={sceneFrames("s2-live")} fps={FPS} width={W} height={H} />
        <Composition id="Fleet" component={FleetScene} durationInFrames={sceneFrames("s3-fleet")} fps={FPS} width={W} height={H} />
        <Composition id="Sleep" component={SleepScene} durationInFrames={sceneFrames("s4-sleep", 0.3)} fps={FPS} width={W} height={H} />
        <Composition id="Ai" component={AiScene} durationInFrames={sceneFrames("s5-ai", 1.6)} fps={FPS} width={W} height={H} />
        <Composition id="Stats" component={StatsScene} durationInFrames={sceneFrames("s6-stats")} fps={FPS} width={W} height={H} />
        <Composition id="End" component={EndScene} durationInFrames={sceneFrames("s7-end", 1.5)} fps={FPS} width={W} height={H} />
      </Folder>
    </>
  );
};
