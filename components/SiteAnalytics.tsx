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
    // clarity.js and gtag.js read each queued entry as an arguments object.
    clarity?: ((...args: unknown[]) => void) & { q?: IArguments[] };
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
      // gtag.js reads each dataLayer entry as an arguments object: it takes
      // entry[0], entry[1]… off the object itself and ignores an Array
      // ((...args) => dataLayer.push(args) pushes an array, so gtag.js skips
      // the config call and GA4 records nothing). So this function keeps its
      // own `arguments` and pushes that; it is never a rest-parameter one.
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer!.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      append(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    if (tags.clarity) {
      // Same rule as gtag: clarity.js reads each queued entry as an arguments
      // object, so this pushes its own `arguments`, never a rest array.
      window.clarity = window.clarity || function () {
        const q = (window.clarity!.q = window.clarity!.q || []);
        q.push(arguments);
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
