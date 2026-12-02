import { Composition, Folder } from "remotion";
import { HypeAi, HypeEnd, HypeFleet, HypeHook, HypeLive, HypeSleep, HypeStats, hypeFrames, hypeTotal, PromoHype } from "./PromoHype";
import { AiEN, EndEN, enFrames, enTotal, FleetEN, HookEN, LiveEN, PromoEN, SleepEN, StatsEN } from "./PromoEN";
import { AiScene, EndScene, FleetScene, FPS, HookScene, LiveScene, Promo, sceneFrames, SleepScene, StatsScene, totalFrames } from "./Promo";

const W = 1080;
const H = 1920;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Promo" component={Promo} durationInFrames={totalFrames()} fps={FPS} width={W} height={H} />
      <Composition id="PromoEN" component={PromoEN} durationInFrames={enTotal()} fps={FPS} width={W} height={H} />
      <Composition id="PromoHype" component={PromoHype} durationInFrames={hypeTotal()} fps={FPS} width={W} height={H} />
      <Folder name="Scenes-Hype">
        <Composition id="HypeHook" component={HypeHook} durationInFrames={hypeFrames("s1-hook")} fps={FPS} width={W} height={H} />
        <Composition id="HypeLive" component={HypeLive} durationInFrames={hypeFrames("s2-live")} fps={FPS} width={W} height={H} />
        <Composition id="HypeFleet" component={HypeFleet} durationInFrames={hypeFrames("s3-fleet")} fps={FPS} width={W} height={H} />
        <Composition id="HypeSleep" component={HypeSleep} durationInFrames={hypeFrames("s4-sleep")} fps={FPS} width={W} height={H} />
        <Composition id="HypeAi" component={HypeAi} durationInFrames={hypeFrames("s5-ai")} fps={FPS} width={W} height={H} />
        <Composition id="HypeStats" component={HypeStats} durationInFrames={hypeFrames("s6-stats")} fps={FPS} width={W} height={H} />
        <Composition id="HypeEnd" component={HypeEnd} durationInFrames={hypeFrames("s7-end")} fps={FPS} width={W} height={H} />
      </Folder>
      <Folder name="Scenes-EN">
        <Composition id="HookEN" component={HookEN} durationInFrames={enFrames("s1-hook")} fps={FPS} width={W} height={H} />
        <Composition id="LiveEN" component={LiveEN} durationInFrames={enFrames("s2-live")} fps={FPS} width={W} height={H} />
        <Composition id="FleetEN" component={FleetEN} durationInFrames={enFrames("s3-fleet")} fps={FPS} width={W} height={H} />
        <Composition id="SleepEN" component={SleepEN} durationInFrames={enFrames("s4-sleep")} fps={FPS} width={W} height={H} />
        <Composition id="AiEN" component={AiEN} durationInFrames={enFrames("s5-ai")} fps={FPS} width={W} height={H} />
        <Composition id="StatsEN" component={StatsEN} durationInFrames={enFrames("s6-stats")} fps={FPS} width={W} height={H} />
        <Composition id="EndEN" component={EndEN} durationInFrames={enFrames("s7-end")} fps={FPS} width={W} height={H} />
      </Folder>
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
