import React from "react";
import { Composition, registerRoot } from "remotion";
import { EngineScene } from "./EngineScene";
import { Catalog, catalogSize } from "./Catalog";
const Root: React.FC = () => (
  <>
    <Composition id="EngineScene" component={EngineScene as any} durationInFrames={30} fps={30} width={1920} height={1080}
      defaultProps={{ scene: { id: "empty", mode: "card", duration: 1, layers: [] }, width: 1920, height: 1080, fps: 30 }}
      calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(1, Math.round(props.scene.duration * props.fps)), fps: props.fps, width: props.width, height: props.height })} />
    <Composition id="EngineCatalog" component={Catalog as any} durationInFrames={1} fps={30} width={1900} height={800} defaultProps={{ title: "", assets: [] }}
      calculateMetadata={({ props }: any) => catalogSize(props.assets.length)} />
  </>
);
registerRoot(Root);
