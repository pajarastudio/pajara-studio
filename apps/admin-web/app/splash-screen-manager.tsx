
"use client";

import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";

export default function SplashScreenManager() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let active = true;

    const hideSplash = async () => {
      try {
        await SplashScreen.hide();
      } catch (error) {
        console.error("Failed to hide splash screen:", error);
      }
    };

    const handleReady = () => {
      if (active) {
        void hideSplash();
      }
    };

    if (document.readyState === "complete") {
      handleReady();
    } else {
      window.addEventListener("load", handleReady, { once: true });
    }

    return () => {
      active = false;
      window.removeEventListener("load", handleReady);
    };
  }, []);

  return null;
}
