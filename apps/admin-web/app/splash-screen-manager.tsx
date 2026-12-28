
"use client";

import { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";

export default function SplashScreenManager() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(
    Capacitor.isNativePlatform()
  );

  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let finished = false;

    const finishSplash = async () => {
      if (finished) return;
      finished = true;

      setVisible(false);

      try {
        await SplashScreen.hide();
      } catch (error) {
        console.error("Splash screen error:", error);
      }
    };

    const fallback = window.setTimeout(() => {
      void finishSplash();
    }, 8000);

    const handleReady = async () => {
      if (finished) return;

      setVideoReady(true);

      try {
        await SplashScreen.hide();
      } catch (error) {
        console.error("Native splash error:", error);
      }

      videoRef.current?.play().catch(() => {
        void finishSplash();
      });
    };

    const video = videoRef.current;

    if (video) {
      video.addEventListener("canplay", handleReady);
      video.addEventListener("ended", finishSplash);
      video.addEventListener("error", finishSplash);
    }

    return () => {
      window.clearTimeout(fallback);

      if (video) {
        video.removeEventListener("canplay", handleReady);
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
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={() => setVisible(false)}
        onError={() => setVisible(false)}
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
