//#region src/light/support.ts
var reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
//#endregion
export { reducedMotion as t };
