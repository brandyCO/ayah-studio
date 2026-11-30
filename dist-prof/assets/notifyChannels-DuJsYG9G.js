const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-BL2EH6AX.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
//#region src/ui/notifyChannels.ts
async function nameChannels() {
	try {
		const { LocalNotifications } = await __vitePreload(async () => {
			const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
			return { LocalNotifications };
		}, __vite__mapDeps([0,1,2]), import.meta.url);
		await LocalNotifications.createChannel({
			id: "default",
			name: t("notif.channel"),
			description: t("notif.channel"),
			importance: 3
		});
	} catch {}
}
//#endregion
export { nameChannels };
