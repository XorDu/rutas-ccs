"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      return;
    }

    const rawBasePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/+$/, "");
    const basePath =
      rawBasePath && rawBasePath !== "/"
        ? rawBasePath.startsWith("/")
          ? rawBasePath
          : `/${rawBasePath}`
        : "";

    const register = () => {
      navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => {
        // El registro es opcional; la guía funciona sin conexión solo después del primer uso.
      });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
