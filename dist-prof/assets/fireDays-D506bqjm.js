//#region src/data/fireDays.ts
var isFireDay = (n) => n === 3 || n > 0 && n % 7 === 0 || n === 30 || n === 50 || n === 100 || n === 365 || n > 365 && n % 100 === 0;
/** A friend streak plays from its very first day too. */
var isFriendFireDay = (n) => n === 1 || isFireDay(n);
//#endregion
export { isFriendFireDay as n, isFireDay as t };
