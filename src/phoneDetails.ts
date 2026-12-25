// Loaded with the Sentry SDK (errors.ts), never in the first load.
/** Which phone a report came from (owner 2026-12-24, "can't we know the phone … and region"): model, maker, Android /
 *  iOS version, app build and the phone's size, language and time zone. Device details only: never a name, email,
 *  account or install id. Country and city come from Sentry's own address lookup. */
export async function phoneDetails(): Promise<{ tags: Record<string, string>; context: Record<string, unknown> }> {
  const ua = navigator.userAgent;
  const nav = navigator as Navigator & { deviceMemory?: number; userAgentData?: { getHighEntropyValues?(h: string[]): Promise<{ model?: string; platform?: string; platformVersion?: string }> } };
  const hi = await nav.userAgentData?.getHighEntropyValues?.(['model', 'platform', 'platformVersion']).catch(() => undefined);
  const android = /Android ([\d.]+)(?:; ([^;)]+?))?(?: Build\/[^;)]*)?[;)]/.exec(ua);
  const ios = /(iPhone|iPad|iPod)[^)]*OS ([\d_]+)/.exec(ua);
  let model = hi?.model || (android?.[2] && !/^(K|wv)$/.test(android[2].trim()) ? android[2].trim() : '') || ios?.[1] || '';
  let os = android ? `Android ${android[1]}` : ios ? `iOS ${ios[2].replace(/_/g, '.')}` : hi?.platform ? `${hi.platform} ${hi.platformVersion ?? ''}`.trim() : '';
  let maker = '', native = 'web', ramMb: number | undefined;
  try {
    const { Capacitor, registerPlugin } = await import('@capacitor/core');
    native = Capacitor.getPlatform();
    if (Capacitor.isPluginAvailable('Exits')) {
      const Exits = registerPlugin<{ device?(): Promise<{ sdk: number; release?: string; maker: string; model: string; ramMb: number; lowRamDevice: boolean }> }>('Exits');
      const d = await Exits.device?.().catch(() => null);
      if (d) { maker = d.maker; model = d.model || model; ramMb = d.ramMb; if (d.release) os = `Android ${d.release} (SDK ${d.sdk})`; }
    }
  } catch { /* web */ }
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ''; } })();
  const tags: Record<string, string> = { phone: [maker, model].filter(Boolean).join(' ') || 'unknown', os_version: os || 'unknown',
    app_build: String(__BUILD__), app_platform: native, lang: document.documentElement.lang || navigator.language, tz };
  const context = { model, maker, os, build: String(__BUILD__), platform: native, screen: `${screen.width}x${screen.height}@${devicePixelRatio}`,
    memoryGb: nav.deviceMemory, ramMb, cores: navigator.hardwareConcurrency, languages: navigator.languages?.slice(0, 3), timezone: tz,
    lite: document.documentElement.classList.contains('lite') };
  return { tags, context };
}
