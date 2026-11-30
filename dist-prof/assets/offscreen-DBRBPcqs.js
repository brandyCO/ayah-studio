//#region src/ui/offscreen.ts
var io = null;
function restOffscreen(el) {
	if (typeof IntersectionObserver === "undefined") return;
	io ??= new IntersectionObserver((es) => {
		for (const e of es) {
			e.target.classList.toggle("anim-off", !e.isIntersecting);
			if (!e.target.isConnected) io.unobserve(e.target);
		}
	});
	io.observe(el);
}
//#endregion
export { restOffscreen as t };
