const SHOW_REVIEW_QUOTE = false;

import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import type { CSSProperties, ReactNode } from "react";
import { fontDisplay, fontSans } from "./fonts";
import { FADE, SAFE, theme } from "./theme";

const FPS = 30;

function riseStyle(frame: number, delay: number): CSSProperties {
  const progress = spring({
    frame: frame - delay,
    fps: FPS,
    durationInFrames: 18,
    config: { damping: 200, stiffness: 120, mass: 0.4 },
  });

  return {
    opacity: progress,
    transform: `translateY(${(1 - progress) * 20}px)`,
  };
}

function textOpacity(frame: number, start: number, end: number, fadeIn: boolean, fadeOut: boolean): number {
  if (frame < start || frame >= end) {
    return 0;
  }

  let opacity = 1;
  if (fadeIn) {
    opacity *= interpolate(frame, [start, start + FADE], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  if (fadeOut) {
    opacity *= interpolate(frame, [end - FADE, end], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  return opacity;
}

function photoOpacity(frame: number, start: number, end: number, fadeIn: boolean, fadeOut: boolean): number {
  const visibleEnd = fadeOut ? end + FADE : end;
  if (frame < start || frame >= visibleEnd) {
    return 0;
  }

  let opacity = 1;
  if (fadeIn) {
    opacity *= interpolate(frame, [start, start + FADE], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  if (fadeOut) {
    opacity *= interpolate(frame, [end, end + FADE], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  return opacity;
}

function KenBurns({
  src,
  scale,
  objectPosition,
}: {
  src: string;
  scale: number;
  objectPosition: string;
}) {
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      />
    </AbsoluteFill>
  );
}

function Caption({
  children,
  style,
  textStyle,
}: {
  children: ReactNode;
  style?: CSSProperties;
  textStyle?: CSSProperties;
}) {
  return (
    <div
      style={{
        background: "rgba(28, 42, 48, 0.62)",
        borderRadius: 18,
        padding: "22px 28px",
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: fontDisplay,
          fontWeight: 800,
          fontSize: 68,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          color: theme.white,
          margin: 0,
          ...textStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function HeroPhoto() {
  const frame = useCurrentFrame();
  const opacity = photoOpacity(frame, 0, 270, false, true);
  if (opacity <= 0) {
    return null;
  }

  const scale = interpolate(frame, [0, 270], [1, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <KenBurns src="hero-roof.webp" scale={scale} objectPosition="center center" />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(28,42,48,0.30) 0%, rgba(28,42,48,0.16) 46%, rgba(28,42,48,0.40) 100%)",
        }}
      />
    </AbsoluteFill>
  );
}

function HousePhoto() {
  const frame = useCurrentFrame();
  const opacity = photoOpacity(frame, 270, 450, true, true);
  if (opacity <= 0) {
    return null;
  }

  const scale = interpolate(frame, [270, 450], [1, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <KenBurns src="csaladi-haz-pest.webp" scale={scale} objectPosition="center 88%" />
      <AbsoluteFill style={{ background: "rgba(28, 42, 48, 0.55)" }} />
    </AbsoluteFill>
  );
}

function HandoverPhoto() {
  const frame = useCurrentFrame();
  const opacity = photoOpacity(frame, 450, 780, true, true);
  if (opacity <= 0) {
    return null;
  }

  const scale = interpolate(frame, [450, 780], [1, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const darkness = interpolate(frame, [450, 630, 638], [0.55, 0.55, 0.28], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity }}>
      <KenBurns src="handover.webp" scale={scale} objectPosition="center 58%" />
      <AbsoluteFill style={{ background: `rgba(28, 42, 48, ${darkness})` }} />
    </AbsoluteFill>
  );
}

function Scene1() {
  const frame = useCurrentFrame();
  const opacity = textOpacity(frame, 0, 120, false, true);
  if (opacity <= 0) {
    return null;
  }

  return (
    <AbsoluteFill style={{ opacity, justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 780, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={riseStyle(frame, 0)}>
          <Caption textStyle={{ textAlign: "center", fontSize: 64 }}>
            Eleged van az egyre magasabb villanyszámlából?
          </Caption>
        </div>
        <div style={riseStyle(frame, FPS)}>
          <Caption textStyle={{ textAlign: "center", fontSize: 64 }}>
            Pedig ez csak egyre magasabb lesz!
          </Caption>
        </div>
      </div>
    </AbsoluteFill>
  );
}

function Scene2() {
  const frame = useCurrentFrame();
  const opacity = textOpacity(frame, 120, 270, true, true);
  if (opacity <= 0) {
    return null;
  }

  const local = frame - 120;

  const lines = [
    "Függetlenedj teljesen!",
    "Akár sziget üzemű rendszer is!",
    "Ne légy a szolgáltatóknak kiszolgáltatva!",
  ] as const;

  return (
    <AbsoluteFill style={{ opacity }}>
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          right: SAFE.right,
          top: SAFE.top,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div style={{ ...riseStyle(local, 0), marginBottom: 72 }}>
          <Caption>Mi tudjuk a megoldást!</Caption>
        </div>
        <div style={riseStyle(local, 18)}>
          <Caption textStyle={{ fontSize: 60, lineHeight: 1.14 }}>
            Napelem és energiatároló családi házra. Felméréstől az átadásig egy kézből.
          </Caption>
        </div>
        {lines.map((line, index) => (
          <div key={line} style={riseStyle(local, 40 + index * 22)}>
            <Caption
              textStyle={{
                fontSize: 60,
                lineHeight: 1.14,
                color: line === "Akár sziget üzemű rendszer is!" ? theme.sun : theme.white,
              }}
            >
              {line}
            </Caption>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}

function groupThousands(value: number): string {
  return Math.max(0, Math.round(value))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function counted(frame: number, start: number, duration: number): number {
  return interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}

function billText(local: number): string {
  const start = 14;
  const duration = 46;
  if (local >= start + duration) {
    return "~60 000 Ft/hó";
  }
  const value = 60000 * counted(local, start, duration);
  return `~${groupThousands(value)} Ft/hó`;
}

function savingText(local: number): string {
  const start = 20;
  const duration = 46;
  if (local >= start + duration) {
    return "~45–55 000 Ft/hó";
  }
  const progress = counted(local, start, duration);
  const low = Math.round(45 * progress);
  const high = Math.round(55 * progress);
  return `~${low}–${high} 000 Ft/hó`;
}

function Scene3() {
  const frame = useCurrentFrame();
  const opacity = textOpacity(frame, 270, 450, true, true);
  if (opacity <= 0) {
    return null;
  }

  const local = frame - 270;

  const example = local - FPS;

  return (
    <AbsoluteFill style={{ opacity }}>
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          right: SAFE.right,
          top: SAFE.top,
        }}
      >
        <div style={riseStyle(local, 0)}>
          <Caption textStyle={{ fontSize: 48, lineHeight: 1.16 }}>
            Ezeknek a tulajdonosoknak már elege lett... nekik már megépült a rendszerük:
          </Caption>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          right: SAFE.right,
          bottom: SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={riseStyle(local, FPS)}>
          <Caption textStyle={{ fontSize: 64 }}>10 kWp családi ház, Pest megye</Caption>
        </div>
        <div style={riseStyle(local, FPS + 6)}>
          <StatCard label="Számla előtte" value={billText(example)} />
        </div>
        <div style={riseStyle(local, FPS + 12)}>
          <StatCard label="Megtakarítás" value={savingText(example)} highlight />
        </div>
        <p
          style={{
            margin: 0,
            fontFamily: fontSans,
            fontWeight: 600,
            fontSize: 32,
            lineHeight: 1.35,
            color: theme.white,
            background: "rgba(28, 42, 48, 0.62)",
            borderRadius: 14,
            padding: "14px 18px",
            ...riseStyle(local, FPS + 18),
          }}
        >
          Valós példa, tájékoztató jellegű. A megtakarítás a fogyasztástól függ.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 6 }}>
          {(
            [
              ["Családi ház a Szentendrei szigeten", 46],
              ["8 kWp napelem + energiatároló - Sziget üzem.", 40],
              ["Számla előtte kb. 38 000 Ft/hó", 44],
              ["Számla utánna 0 Ft.", 48],
            ] as const
          ).map(([line, size], index) => (
            <div key={line} style={riseStyle(local, FPS + 48 + index * 10)}>
              <Caption
                textStyle={{ fontSize: size, lineHeight: 1.14 }}
                style={index === 3 ? { background: theme.sun } : undefined}
              >
                {line}
              </Caption>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}

function StatCard({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      style={{
        background: highlight ? theme.sun : "rgba(28, 42, 48, 0.72)",
        borderRadius: 20,
        padding: "16px 24px 18px",
      }}
    >
      <div
        style={{
          fontFamily: fontSans,
          fontWeight: 600,
          fontSize: 32,
          lineHeight: 1.2,
          color: highlight ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.82)",
        }}
      >
        {label}
      </div>
      <div
        style={{
          marginTop: 4,
          fontFamily: fontDisplay,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.05,
          letterSpacing: "-0.02em",
          color: theme.white,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </div>
    </div>
  );
}

const STEPS = [
  "24 órán belül visszahívunk!",
  "Felmérés + árajánlat",
  "Tervezés, engedélyek: mi intézzük",
  "Telepítés 1–2 nap alatt",
] as const;

function HandoverLogo() {
  const frame = useCurrentFrame();
  const opacity = textOpacity(frame, 450, 780, true, true);
  if (opacity <= 0) {
    return null;
  }

  return (
    <AbsoluteFill style={{ opacity }}>
      <div
        style={{
          position: "absolute",
          top: SAFE.top,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          ...riseStyle(frame - 450, 0),
        }}
      >
        <Img src={staticFile("k2-logo.webp")} style={{ width: 640, height: "auto" }} />
      </div>
    </AbsoluteFill>
  );
}

function Scene4() {
  const frame = useCurrentFrame();
  const opacity = textOpacity(frame, 450, 630, true, true);
  if (opacity <= 0) {
    return null;
  }

  const local = frame - 450;

  return (
    <AbsoluteFill style={{ opacity }}>
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          right: SAFE.right,
          top: SAFE.top,
          bottom: SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: 16,
        }}
      >
        {STEPS.map((text, index) => (
          <div
            key={text}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              background: "rgba(28, 42, 48, 0.66)",
              borderRadius: 20,
              padding: "16px 20px",
              ...riseStyle(local, index * 40),
            }}
          >
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 34,
                background: theme.sun,
                color: theme.white,
                fontFamily: fontDisplay,
                fontWeight: 800,
                fontSize: 34,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {index + 1}
            </div>
            <div
              style={{
                fontFamily: fontDisplay,
                fontWeight: 800,
                fontSize: 64,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
                color: theme.white,
              }}
            >
              {text}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}

function Scene5() {
  const frame = useCurrentFrame();
  const opacity = textOpacity(frame, 630, 780, true, true);
  if (opacity <= 0) {
    return null;
  }

  const local = frame - 630;
  const lines = ["15+ év tapasztalat", "300+ lakossági rendszer"] as const;
  const intro = ["Pályázattal, támogatással szeretnéd?", "Ha szeretnéd, ezt is megcsináljuk helyetted!"] as const;

  return (
    <AbsoluteFill style={{ opacity }}>
      <div
        style={{
          position: "absolute",
          left: SAFE.left,
          right: SAFE.right,
          bottom: SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {intro.map((line, index) => (
          <div key={line} style={riseStyle(local, index * 16)}>
            <Caption textStyle={{ fontSize: 52, lineHeight: 1.14 }}>{line}</Caption>
          </div>
        ))}
        {lines.map((line, index) => (
          <div key={line} style={riseStyle(local, 40 + index * 6)}>
            <Caption>{line}</Caption>
          </div>
        ))}
        <div style={riseStyle(local, 52)}>
          <Caption>
            <span style={{ color: theme.sun }}>★★★★★</span> Google-értékelések
          </Caption>
        </div>
        {SHOW_REVIEW_QUOTE ? (
          <div style={riseStyle(local, 64)}>
            <Caption textStyle={{ fontFamily: fontSans, fontWeight: 600, fontSize: 36, lineHeight: 1.35 }}>
              „Jó minőség, kedvező ár, rugalmasság. 2x választottam már őket." (Karászi Mihály)
            </Caption>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
}

function Scene6() {
  const frame = useCurrentFrame();
  const opacity = textOpacity(frame, 780, 900, true, false);
  if (opacity <= 0) {
    return null;
  }

  const local = frame - 780;
  const motion = Math.min(local, 99);

  return (
    <AbsoluteFill style={{ opacity, background: theme.ink }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(90% 52% at 50% 20%, rgba(201, 132, 29, 0.55), rgba(28, 42, 48, 0) 62%), linear-gradient(180deg, #243238 0%, #1c2a30 48%, #121a1d 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: SAFE.bottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 28,
          paddingTop: 48,
        }}
      >
        <Img
          src={staticFile("k2-logo.webp")}
          style={{ width: 940, height: "auto", ...riseStyle(motion, 0) }}
        />
        <div style={{ ...riseStyle(motion, 6), width: 860 }}>
          <div
            style={{
              background: theme.sun,
              borderRadius: 18,
              padding: "22px 28px",
              fontFamily: fontDisplay,
              fontWeight: 800,
              fontSize: 52,
              lineHeight: 1.16,
              letterSpacing: "-0.02em",
              color: theme.white,
            }}
          >
            Kérj kötelezettség nélküli ajánlatot vagy kalkulálj azonnal a weboldalunkon!
          </div>
        </div>
        <div
          style={{
            ...riseStyle(motion, 12),
            fontFamily: fontDisplay,
            fontWeight: 800,
            fontSize: 68,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            color: theme.white,
          }}
        >
          k2napelem.hu
        </div>
        <div
          style={{
            ...riseStyle(motion, 18),
            fontFamily: fontDisplay,
            fontWeight: 800,
            fontSize: 64,
            lineHeight: 1.1,
            color: theme.white,
          }}
        >
          +36 30 267 7665
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function K2CsaladiHaz30() {
  return (
    <AbsoluteFill style={{ background: theme.ink, fontFamily: fontSans, overflow: "hidden" }}>
      <HeroPhoto />
      <HousePhoto />
      <HandoverPhoto />
      <HandoverLogo />
      <Scene1 />
      <Scene2 />
      <Scene3 />
      <Scene4 />
      <Scene5 />
      <Scene6 />
    </AbsoluteFill>
  );
}
