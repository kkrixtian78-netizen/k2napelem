import { Composition } from "remotion";
import { K2CsaladiHaz30 } from "./K2CsaladiHaz30";

export function RemotionRoot() {
  return (
    <Composition
      id="K2CsaladiHaz30"
      component={K2CsaladiHaz30}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
  );
}
