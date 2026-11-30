import { W as streak } from "./journey-DH50JNp1.js";
import { $ as wallet, B as shopHas, P as prizeWins, z as shopAdd } from "./garden-gyDagufg.js";
import { n as limitedNow, r as thisWeek } from "./limited-DsSdRRjf.js";
//#region src/data/roomItems.ts
var SLOTS = [
	"wall",
	"floor",
	"view",
	"plant",
	"side",
	"seat",
	"rug",
	"curtain",
	"hang",
	"pet"
];
var ROOM_ITEMS = [
	{
		id: "zellige",
		slot: "wall",
		r: "rare",
		price: 160
	},
	{
		id: "panels",
		slot: "wall",
		r: "common",
		price: 100
	},
	{
		id: "arches",
		slot: "wall",
		r: "epic",
		price: 240
	},
	{
		id: "terracotta",
		slot: "floor",
		r: "common",
		price: 90
	},
	{
		id: "marble",
		slot: "floor",
		r: "rare",
		price: 170
	},
	{
		id: "mosaic",
		slot: "floor",
		r: "epic",
		price: 260
	},
	{
		id: "desert",
		slot: "view",
		r: "common",
		price: 100
	},
	{
		id: "sea",
		slot: "view",
		r: "common",
		price: 100
	},
	{
		id: "mountains",
		slot: "view",
		r: "rare",
		price: 150
	},
	{
		id: "city",
		slot: "view",
		r: "epic",
		price: 250
	},
	{
		id: "sprout",
		slot: "plant",
		r: "common",
		price: 40
	},
	{
		id: "fern",
		slot: "plant",
		r: "common",
		price: 60
	},
	{
		id: "palm",
		slot: "plant",
		r: "common",
		price: 100
	},
	{
		id: "jasmine",
		slot: "plant",
		r: "rare",
		price: 150
	},
	{
		id: "olive",
		slot: "plant",
		r: "epic",
		price: 250
	},
	{
		id: "dates",
		slot: "side",
		r: "common",
		price: 70
	},
	{
		id: "tea",
		slot: "side",
		r: "common",
		price: 90
	},
	{
		id: "rehal",
		slot: "side",
		r: "rare",
		price: 120
	},
	{
		id: "incense",
		slot: "side",
		r: "epic",
		price: 180
	},
	{
		id: "lamp",
		slot: "side",
		r: "common",
		price: 80
	},
	{
		id: "dallah",
		slot: "side",
		r: "rare",
		price: 140
	},
	{
		id: "books",
		slot: "side",
		r: "rare",
		price: 160
	},
	{
		id: "corner",
		slot: "side",
		r: "epic",
		price: 220
	},
	{
		id: "cushions",
		slot: "seat",
		r: "common",
		price: 70
	},
	{
		id: "pouf",
		slot: "seat",
		r: "common",
		price: 80
	},
	{
		id: "majlis",
		slot: "seat",
		r: "rare",
		price: 180
	},
	{
		id: "kilim",
		slot: "rug",
		r: "common",
		price: 90
	},
	{
		id: "prayer",
		slot: "rug",
		r: "rare",
		price: 120
	},
	{
		id: "persian",
		slot: "rug",
		r: "rare",
		price: 150
	},
	{
		id: "royal",
		slot: "rug",
		r: "epic",
		price: 300
	},
	{
		id: "sheer",
		slot: "curtain",
		r: "common",
		price: 70
	},
	{
		id: "velvet",
		slot: "curtain",
		r: "rare",
		price: 160
	},
	{
		id: "mashrabiya",
		slot: "curtain",
		r: "epic",
		price: 240
	},
	{
		id: "brass",
		slot: "hang",
		r: "rare",
		price: 140
	},
	{
		id: "glass",
		slot: "hang",
		r: "epic",
		price: 260
	},
	{
		id: "bronze",
		slot: "hang",
		r: "prize",
		win: 3
	},
	{
		id: "silver",
		slot: "hang",
		r: "prize",
		win: 2
	},
	{
		id: "gold",
		slot: "hang",
		r: "prize",
		win: 1
	},
	{
		id: "madinah",
		slot: "view",
		r: "legendary",
		price: 2500,
		limited: true
	},
	{
		id: "chandelier",
		slot: "hang",
		r: "legendary",
		price: 1500,
		limited: true
	},
	{
		id: "fountain",
		slot: "side",
		r: "legendary",
		price: 1200,
		limited: true
	},
	{
		id: "silk",
		slot: "rug",
		r: "legendary",
		price: 1200,
		limited: true
	},
	{
		id: "medallion",
		slot: "wall",
		r: "legendary",
		price: 1e3,
		limited: true
	},
	{
		id: "brocade",
		slot: "curtain",
		r: "legendary",
		price: 1e3,
		limited: true
	},
	{
		id: "orchid",
		slot: "plant",
		r: "rare",
		price: 180
	},
	{
		id: "lemon",
		slot: "plant",
		r: "epic",
		price: 280
	},
	{
		id: "kursi",
		slot: "side",
		r: "epic",
		price: 320
	},
	{
		id: "lanterns",
		slot: "side",
		r: "epic",
		price: 260
	},
	{
		id: "qandil",
		slot: "hang",
		r: "epic",
		price: 300
	},
	{
		id: "damask",
		slot: "curtain",
		r: "rare",
		price: 190
	},
	{
		id: "ginger",
		slot: "pet",
		r: "rare",
		price: 200
	},
	{
		id: "tabby",
		slot: "pet",
		r: "rare",
		price: 200
	},
	{
		id: "snow",
		slot: "pet",
		r: "epic",
		price: 280
	},
	{
		id: "ink",
		slot: "pet",
		r: "epic",
		price: 280
	},
	{
		id: "astrolabe",
		slot: "side",
		r: "legendary",
		price: 1800
	},
	{
		id: "hilal",
		slot: "hang",
		r: "legendary",
		price: 1800
	},
	{
		id: "alhambra",
		slot: "wall",
		r: "legendary",
		price: 1800
	},
	{
		id: "cosmos",
		slot: "wall",
		r: "legendary",
		price: 3500
	},
	{
		id: "aurora",
		slot: "view",
		r: "legendary",
		price: 3500
	},
	{
		id: "nur",
		slot: "rug",
		r: "legendary",
		price: 3500
	}
];
var roomItem = (id) => ROOM_ITEMS.find((i) => i.id === id) ?? null;
/** The best league place won so far (from the prize pieces kept), or null. */
var bestPlace = () => prizeWins().reduce((b, w) => b === null || w.place < b ? w.place : b, null);
/** Everyone starts with these (F20): a sprout that grows with the streak and a kilim, so a new room is not bare. */
var STARTER = {
	plant: "sprout",
	rug: "kilim"
};
function ownsRoom(it) {
	if (STARTER[it.slot] === it.id) return true;
	if (it.win) {
		const b = bestPlace();
		return b !== null && b <= it.win;
	}
	return shopHas(`rm:${it.id}`);
}
function buyRoom(it) {
	if (!it.price || it.win || ownsRoom(it) || wallet() < it.price) return false;
	if (it.limited && limitedNow(thisWeek()) !== `rm:${it.id}`) return false;
	if (!shopAdd(`rm:${it.id}`, it.price)) return false;
	setRoomLook(it.slot, it.id);
	return true;
}
var KEY = "roomLook";
function roomLook() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) || "{}");
		const out = {};
		for (const s of SLOTS) {
			const id = s in v ? v[s] : STARTER[s];
			const it = id ? roomItem(id) : null;
			if (it && it.slot === s && ownsRoom(it)) out[s] = it.id;
		}
		return out;
	} catch {
		return {};
	}
}
var trying = null;
function setRoomTry(slot, id = null) {
	trying = slot ? {
		slot,
		id
	} : null;
}
var roomTrying = () => trying;
/** The room as it shows now: what is placed, plus a piece being tried on. */
function roomLookShown() {
	const l = roomLook();
	if (trying) {
		if (trying.id) l[trying.slot] = trying.id;
		else delete l[trying.slot];
	}
	return l;
}
function setRoomLook(slot, id) {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) || "{}");
		v[slot] = id ?? "";
		localStorage.setItem(KEY, JSON.stringify(v));
	} catch {}
	try {
		window.dispatchEvent(new Event("room-look"));
	} catch {}
}
/** A room as a short code others can visit (round 5): `slot:id` for what stands there, `b:` the best streak,
*  `c:` the trophy places (e.g. `c:123`). Only ids from this list are written or read. */
function roomCode(look, best, cups) {
	const parts = SLOTS.filter((s) => look[s]).map((s) => `${s}:${look[s]}`);
	parts.push(`b:${Math.max(0, Math.min(9999, Math.floor(best)))}`);
	if (cups.length) parts.push(`c:${cups.slice(0, 5).join("")}`);
	return parts.join(",");
}
function readRoomCode(code) {
	if (!code || !/^[a-z0-9:,]{0,240}$/.test(code)) return null;
	const look = {};
	let best = 0, cups = [];
	for (const p of code.split(",")) {
		const [k, v] = p.split(":");
		if (k === "b") best = Number(v) || 0;
		else if (k === "c") cups = [...v ?? ""].map(Number).filter((n) => n >= 1 && n <= 3);
		else {
			const it = roomItem(v ?? "");
			if (it && it.slot === k) look[k] = it.id;
		}
	}
	return {
		look,
		best,
		cups
	};
}
/** This device's room as a code, for friends' visits. */
function myRoomCode() {
	const st = streak();
	return roomCode(roomLook(), Math.max(st.best, st.days), prizeWins().slice(0, 5).map((w) => w.place));
}
//#endregion
export { myRoomCode as a, roomCode as c, roomLookShown as d, roomTrying as f, buyRoom as i, roomItem as l, setRoomTry as m, SLOTS as n, ownsRoom as o, setRoomLook as p, STARTER as r, readRoomCode as s, ROOM_ITEMS as t, roomLook as u };
