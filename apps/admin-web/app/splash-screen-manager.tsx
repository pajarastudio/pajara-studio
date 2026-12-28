
"use client";

import { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";

export default function SplashScreenManager() {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Harus true sejak server render agar halaman login tidak terlihat.
  const [visible, setVisible] = useState(true);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) {
      setVisible(false);
      return;
    }

    let finished = false;
    let started = false;

    const finishSplash = async () => {
      if (finished) return;
      finished = true;

      setVisible(false);

      try {
        await SplashScreen.hide();
      } catch (error) {
        console.error("Splash hide error:", error);
      }
    };

    const startVideo = async () => {
      if (started || finished) return;
      started = true;

      setVideoReady(true);

      try {
        await SplashScreen.hide();

        if (finished) return;

        await videoRef.current?.play();
      } catch (error) {
        console.error("Splash video error:", error);
        await finishSplash();
      }
    };

    const video = videoRef.current;

    if (video) {
      video.addEventListener("canplay", startVideo);
      video.addEventListener("ended", finishSplash);
      video.addEventListener("error", finishSplash);
    }

    const fallback = window.setTimeout(() => {
      void finishSplash();
    }, 15000);

    return () => {
      window.clearTimeout(fallback);

      if (video) {
        video.removeEventListener("canplay", startVideo);
        video.removeEventListener("ended", finishSplash);
        video.removeEventListener("error", finishSplash);
      }
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999999,
        width: "100%",
        height: "100dvh",
        backgroundColor: "#061f17",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <video
        ref={videoRef}
        src="/pajara-splash.mp4"
        muted
        playsInline
        preload="auto"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          opacity: videoReady ? 1 : 0,
        }}
      />
    </div>
  );
}
