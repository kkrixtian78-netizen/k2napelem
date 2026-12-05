import { Audio, getStaticFiles, staticFile } from "remotion";

function hasPublicFile(name: string): boolean {
  return getStaticFiles().some((file) => file.name === name);
}

export function OptionalAudio() {
  const music = hasPublicFile("audio/music.mp3");
  const voice = hasPublicFile("audio/voiceover.mp3");

  return (
    <>
      {music ? <Audio src={staticFile("audio/music.mp3")} volume={0.15} /> : null}
      {voice ? <Audio src={staticFile("audio/voiceover.mp3")} volume={1} /> : null}
    </>
  );
}
