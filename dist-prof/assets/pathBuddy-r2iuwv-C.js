import { b as parse, p as encode, v as normalize } from "./figure-DfeiMjwb.js";
import { l as reduced } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { o as myFigureCode, t as actor } from "./actor-CKGU5Uxr.js";
//#region src/ui/pathBuddy.ts
function pathBuddy(list) {
	const base = parse(myFigureCode());
	if (!base) return;
	let cur = null;
	const look = (sit) => encode(normalize({
		...base,
		pose: sit ? 1 : base.pose,
		hold: sit && base.hold !== 3 ? 2 : base.hold
	}));
	const place = () => {
		const grew = list.querySelector(".lp-tree.grew");
		const step = list.querySelector(".lp-step.is-current .lp-nodewrap");
		const trees = list.querySelectorAll(".lp-tree");
		const at = grew ?? step ?? trees[trees.length - 1] ?? null;
		if (!at) return;
		if (cur && cur.el === at && at.contains(cur.a.el)) return;
		list.querySelectorAll(".lp-buddy").forEach((e) => e.remove());
		const underTree = at.classList.contains("lp-tree");
		const a = actor(`lp-buddy ${underTree ? "tree" : "step"}`, look(underTree));
		if (!a) return;
		const x = parseFloat(at.closest(".lp-step")?.style.getPropertyValue("--x") ?? "0") || 0;
		a.el.classList.add(x > 0 ? "left" : "right");
		a.el.addEventListener("click", (e) => {
			e.stopPropagation();
			a.happy();
			sfx.tick();
		});
		at.append(a.el);
		cur = {
			el: at,
			a
		};
		if (reduced()) return;
		const io = new IntersectionObserver((es) => {
			if (!es.some((x) => x.isIntersecting)) return;
			io.disconnect();
			setTimeout(() => grew ? a.cheer() : underTree ? a.nod() : a.wave(), grew ? 900 : 400);
		}, { threshold: .6 });
		io.observe(a.el);
	};
	place();
	new MutationObserver(() => place()).observe(list, { childList: true });
}
//#endregion
export { pathBuddy };
