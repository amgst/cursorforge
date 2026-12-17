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
    { title: "Turn it on in your theme", body: "Opens your theme editor. Turn on CursorForge, then click Save.", done: embedOpened },
  ];
  const doneCount = steps.filter((step) => step.done).length;
  const currentIndex = steps.findIndex((step) => !step.done);
  const current = currentIndex === -1 ? null : steps[currentIndex]!;
  const embedLink = embedded && apiKey ? themeEditorEmbedLink(apiKey, shop) : null;

  // One compact row: the three steps as a stepper, then a hint and the button for the next step.
  return <section aria-label="Setup guide" className="border-b border-border bg-panel px-4 py-2">
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="text-sm font-semibold">{current ? `Setup ${doneCount} of 3` : "Setup done"}</span>
      <ol className="flex flex-wrap items-center gap-1.5">{steps.map((step, index) => { const isCurrent = index === currentIndex; return <li key={step.title} className="flex items-center gap-1.5">
        {index > 0 ? <span aria-hidden="true" className={`h-px w-4 ${steps[index - 1]!.done ? "bg-mint" : "bg-border"}`}/> : null}
        <span title={step.body} className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium ${isCurrent ? "bg-sun/10 text-sun ring-1 ring-sun" : step.done ? "text-muted-foreground" : "text-muted-foreground"}`}>
          <span className={`grid size-4 place-items-center rounded-full text-[10px] font-bold ${step.done ? "bg-mint text-ink" : isCurrent ? "bg-sun text-ink" : "bg-panel-raised text-muted-foreground ring-1 ring-border"}`}>{step.done ? <Check size={10}/> : index + 1}</span>{step.title}
        </span>
      </li>; })}</ol>
      {current ? <span className="hidden min-w-0 flex-1 truncate text-xs text-muted-foreground lg:inline">{current.body}</span> : <span className="flex-1"/>}
      {currentIndex === 1 && embedded ? <button type="button" onClick={onPublish} disabled={publishing} className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50">{publishing ? "Publishing…" : "Publish now"}</button> : null}
      {currentIndex === 2 ? embedLink ? <a href={embedLink} target="_top" onClick={openedEmbed} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90">Open theme editor<ExternalLink size={13}/></a> : <span className="text-xs text-muted-foreground">Online Store, Themes, Customize, App embeds</span> : null}
      {currentIndex === -1 && embedLink ? <a href={embedLink} target="_top" className="text-xs font-medium text-sun hover:underline">Open theme editor</a> : null}
      <button type="button" aria-label="Hide setup steps" title="Hide setup steps" onClick={dismiss} className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-panel-raised hover:text-foreground"><X size={14}/></button>
    </div>
  </section>;
}
