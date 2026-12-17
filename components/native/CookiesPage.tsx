import type { NativeRouteProps } from "./registry";
import { PolicyDoc } from "@/components/site/PolicyDoc";
import { uiStringsFor } from "@/lib/ui-strings";

type Section = { id: string; title?: string; body?: string; items?: { title?: string; body?: string }[] };

export default function CookiesPage({ route, content, config }: NativeRouteProps) {
  const language = (config as unknown as { language?: string }).language ?? "en";
  const page = content as unknown as { h1?: string; heroText?: string; sections?: Section[] };
  return (
    <PolicyDoc
      h1={page.h1}
      heroText={page.heroText}
      sections={page.sections ?? []}
      config={config}
      strings={uiStringsFor(language)}
      path={(route as unknown as { path?: string }).path ?? "/cookies/"}
    />
  );
}
