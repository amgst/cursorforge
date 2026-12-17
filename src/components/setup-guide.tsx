import { Check, ExternalLink, X } from "lucide-react";
import { useEffect, useState } from "react";
import { currentShopDomain } from "@/lib/app-bridge";

// Onboarding for the theme app extension (App Store requirement 5.1.3): merchants must turn on
// the "CursorForge cursor" app embed before the cursor shows on their storefront.
// The embed handle is the block's filename: extensions/cursor-embed/blocks/cursor.liquid.
const EMBED_HANDLE = "cursor";
const DISMISS_KEY = "cursorforge-setup-dismissed";

/**
 * Deep link that opens the theme editor's App embeds panel with CursorForge switched on (the merchant still clicks Save).
 * Format from https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration#app-embed-block-deep-linking
 */
function themeEditorEmbedLink(apiKey: string, shop: string | undefined) {
  const path = `/admin/themes/current/editor?context=apps&activateAppId=${apiKey}/${EMBED_HANDLE}`;
  return shop ? `https://${shop}${path}` : `shopify:/${path}`;
}

const EMBED_OPENED_KEY = "cursorforge-embed-opened";

export function SetupGuide({ apiKey, embedded, published, publishing, onPublish }: { apiKey: string | undefined; embedded: boolean; published: boolean; publishing: boolean; onPublish: () => void }) {
  const [dismissed, setDismissed] = useState(false);
  const [embedOpened, setEmbedOpened] = useState(false);
  const [shop, setShop] = useState<string | undefined>();
  useEffect(() => {
    setShop(currentShopDomain());
    try {
      setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1");
      setEmbedOpened(window.localStorage.getItem(EMBED_OPENED_KEY) === "1");
    } catch { /* storage unavailable: keep showing the guide */ }
  }, []);
  const remember = (key: string, value: boolean) => { try { if (value) window.localStorage.setItem(key, "1"); else window.localStorage.removeItem(key); } catch { /* ignore */ } };
  const dismiss = () => { setDismissed(true); remember(DISMISS_KEY, true); };
  const openedEmbed = () => { setEmbedOpened(true); remember(EMBED_OPENED_KEY, true); };

  if (dismissed) return <div className="border-b border-border bg-panel px-4 py-1.5"><button type="button" onClick={() => { setDismissed(false); remember(DISMISS_KEY, false); }} className="text-xs font-medium text-sun hover:underline">Show the 3 setup steps</button></div>;

  const steps = [
    { title: "Choose a cursor", body: "Click any shape below, or upload your own image.", done: true },
    { title: "Publish it", body: "This saves your cursor to your store.", done: published },
    { title: "Switch it on in your theme", body: "We open your theme editor. Turn on CursorForge, then click Save.", done: embedOpened },
  ];
  const doneCount = steps.filter((step) => step.done).length;
  const currentIndex = steps.findIndex((step) => !step.done);
  const allDone = currentIndex === -1;

  return <section aria-label="Setup guide" className="border-b border-border bg-panel px-4 py-3">
    <div className="mx-auto flex max-w-5xl items-start gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-base font-semibold">{allDone ? "Your cursor is set up" : "Get your cursor on your store in 3 steps"}</h2>
          <span className="text-sm text-muted-foreground">{doneCount} of 3 done</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-panel-raised" aria-hidden="true"><div className="h-full rounded-full bg-mint transition-all" style={{ width: `${(doneCount / 3) * 100}%` }}/></div>
        <ol className="mt-3 grid gap-2 md:grid-cols-3">{steps.map((step, index) => { const current = index === currentIndex; return <li key={step.title} className={`flex gap-3 rounded-lg border p-3 ${current ? "border-sun bg-panel ring-1 ring-sun" : "border-border bg-panel"}`}>
          <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${step.done ? "bg-mint text-ink" : current ? "bg-sun text-ink" : "bg-panel-raised text-muted-foreground"}`}>{step.done ? <Check size={13}/> : index + 1}</span>
          <div className="min-w-0">
            <p className={`text-sm font-semibold ${step.done && !current ? "text-muted-foreground" : ""}`}>{step.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{step.body}</p>
            {index === 1 && !step.done && embedded ? <button type="button" onClick={onPublish} disabled={publishing} className="mt-2 inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50">{publishing ? "Publishing…" : "Publish now"}</button> : null}
            {index === 2 ? embedded && apiKey ? <a href={themeEditorEmbedLink(apiKey, shop)} target="_top" onClick={openedEmbed} className={`mt-2 inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium shadow-sm ${current ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-panel text-foreground ring-1 ring-border hover:bg-panel-raised"}`}>{step.done ? "Open theme editor again" : "Open theme editor"}<ExternalLink size={13}/></a> : <p className="mt-1 text-xs text-muted-foreground">In Shopify: Online Store, Themes, Customize, then App embeds.</p> : null}
          </div>
        </li>; })}</ol>
      </div>
      <button type="button" aria-label="Hide setup steps" title="Hide setup steps" onClick={dismiss} className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-panel-raised hover:text-foreground"><X size={14}/></button>
    </div>
  </section>;
}
