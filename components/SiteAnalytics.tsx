"use client";

// Loads the owner's analytics tags (lib/site-config.json → analyticsTags) on the
// production build only. Renders nothing; the tags are appended to <head> from a
// useEffect so they run after hydration. Shipsite keeps analyticsTags current, so
// this component needs no edit when a tag is added or removed.
import { useEffect } from "react";
import { siteConfig } from "../lib/site-config";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] };
  }
}

export default function SiteAnalytics() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    const append = (src: string, attrs: Record<string, string> = {}) => {
      const el = document.createElement("script");
      el.src = src;
      el.async = true;
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
      document.head.appendChild(el);
    };

    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function (...args: unknown[]) {
        window.dataLayer!.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      append(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    if (tags.clarity) {
      window.clarity = window.clarity || function (...args: unknown[]) {
        const q = (window.clarity!.q = window.clarity!.q || []);
        q.push(args);
      };
      append(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      append(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    if (tags.cloudflare) {
      append("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    if (tags.plausible?.src && tags.plausible.domain) {
      append(tags.plausible.src, { "data-domain": tags.plausible.domain });
    }
  }, []);

  return null;
}
