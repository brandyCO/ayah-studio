//#region src/i18n/more.ts
var pr = null;
/** Picks each {n, plural, =0 {…} one {…} few {…} many {…} other {…}} by the language's rules (`#` = the number). */
function plurals(s, vars, num, loc) {
	let out = "", i = 0;
	for (;;) {
		const at = s.indexOf(", plural,", i);
		if (at < 0) return out + s.slice(i);
		const open = s.lastIndexOf("{", at);
		const name = s.slice(open + 1, at).trim();
		let depth = 0, end = open;
		for (; end < s.length; end++) if (s[end] === "{") depth++;
		else if (s[end] === "}" && --depth === 0) break;
		if (depth || !(name in vars)) return out + s.slice(i);
		const forms = {};
		const body = s.slice(at + 9, end);
		for (let j = 0; j < body.length;) {
			const m = /^\s*(=\d+|zero|one|two|few|many|other)\s*\{/.exec(body.slice(j));
			if (!m) break;
			let d = 0, k = j + m[0].length - 1;
			for (; k < body.length; k++) if (body[k] === "{") d++;
			else if (body[k] === "}" && --d === 0) break;
			forms[m[1]] = body.slice(j + m[0].length, k);
			j = k + 1;
		}
		const n = Number(vars[name]);
		pr ??= new Intl.PluralRules(loc);
		const form = forms[`=${n}`] ?? forms[pr.select(n)] ?? forms.other ?? "";
		out += s.slice(i, open) + form.replace(/#/g, num(vars[name]));
		i = end + 1;
	}
}
/** Languages written in Latin letters: an untranslated English message cannot be told from them. */
var LATIN = /* @__PURE__ */ new Set([
	"en",
	"id",
	"tr",
	"fr",
	"ms",
	"es",
	"de",
	"pt",
	"sw",
	"ha",
	"so",
	"uz",
	"az",
	"bs",
	"sq",
	"it",
	"nl"
]);
var PATTERNS = [
	[/^Could not play the recitation: /, "@play"],
	[/^No verified recording of surah (\d+) for (.+)$/, "@noRec"],
	[/^The recording of surah (\d+) changed since it was checked$/, "@recChanged"],
	[/^Could not download (?:the )?recitation(?: audio)? \(HTTP \d+\)$/, "@dlRecitation"],
	[/^Could not load .*\(HTTP \d+\)$/, "@load"],
	[/^Videos up to (\d+) MB, please$/, "@videoMax"],
	[/^(.+): not an image or a video$/, "@notMedia"],
	[/^Search failed \(\d+\)$/, "@search"],
	[/^Download failed \(\d+\)$/, "@download"],
	[/^(Pixabay|Pexels) is busy/, "@busy"],
	[/^(Pixabay|Pexels) is not set up$/, "@notSetUp"],
	[/^(?:The library|Pixabay|Pexels) answered \d+$/, "@libDown"],
	[/^Up to (\d+) scenes$/, "@scenes"],
	[/^Up to (\d+) downloads at a time/, "@downloads"],
	[/^HTTP \d+$/, "@load"],
	[/JWT expired|Invalid Refresh Token|refresh_token/i, "@session"],
	[/rate limit|too many requests/i, "@rate"],
	[/fetch|network|timeout|timed out/i, "@offline"]
];
/** This language's version of an English message from outside our strings, else null. */
function bundleMsg(msg, bundle) {
	const m = bundle?.msg;
	if (!m) return null;
	const s = msg.trim();
	if (m[s]) return m[s];
	for (const [re, key] of PATTERNS) {
		const g = s.match(re);
		if (g && m[key]) return m[key].replace(/\{(\d)\}/g, (x, i) => g[Number(i)] ?? x);
	}
	return null;
}
/** Whether `msg` is already in a non-Latin interface language (it has a letter of its script). */
var inOwnScript = (msg, current) => {
	return {
		ur: /[\u0600-\u06FF]/,
		fa: /[\u0600-\u06FF]/,
		ps: /[\u0600-\u06FF]/,
		ckb: /[\u0600-\u06FF]/,
		bn: /[\u0980-\u09FF]/,
		hi: /[\u0900-\u097F]/,
		ru: /[\u0400-\u04FF]/,
		ta: /[\u0B80-\u0BFF]/,
		ml: /[\u0D00-\u0D7F]/,
		zh: /[\u4E00-\u9FFF]/,
		ja: /[\u3040-\u30FF\u4E00-\u9FFF]/,
		ko: /[\uAC00-\uD7AF]/
	}[current]?.test(msg) ?? false;
};
var NAMES = {
	ur: { narrow: [
		"ا",
		"پ",
		"م",
		"ب",
		"ج",
		"ج",
		"س"
	] },
	ps: {
		narrow: [
			"ی",
			"د",
			"د",
			"څ",
			"پ",
			"ج",
			"ا"
		],
		days: [
			"یونۍ",
			"دونۍ",
			"درېنۍ",
			"څلرنۍ",
			"پينځنۍ",
			"جمعه",
			"اونۍ"
		],
		months: [
			"جنوري",
			"فبروري",
			"مارچ",
			"اپریل",
			"مۍ",
			"جون",
			"جولای",
			"اګست",
			"سپتمبر",
			"اکتوبر",
			"نومبر",
			"دسمبر"
		]
	},
	ckb: {
		narrow: [
			"ی",
			"د",
			"س",
			"چ",
			"پ",
			"ھ",
			"ش"
		],
		days: [
			"یەکشەممە",
			"دووشەممە",
			"سێشەممە",
			"چوارشەممە",
			"پێنجشەممە",
			"هەینی",
			"شەممە"
		],
		months: [
			"کانوونی دووەم",
			"شوبات",
			"ئازار",
			"نیسان",
			"ئایار",
			"حوزەیران",
			"تەمموز",
			"ئاب",
			"ئەیلوول",
			"تشرینی یەکەم",
			"تشرینی دووەم",
			"کانوونی یەکەم"
		]
	},
	ha: {
		narrow: [
			"L",
			"L",
			"T",
			"L",
			"A",
			"J",
			"A"
		],
		days: [
			"Lahadi",
			"Litinin",
			"Talata",
			"Laraba",
			"Alhamis",
			"Jummaʼa",
			"Asabar"
		],
		months: [
			"Janairu",
			"Faburairu",
			"Maris",
			"Afirilu",
			"Mayu",
			"Yuni",
			"Yuli",
			"Agusta",
			"Satumba",
			"Oktoba",
			"Nuwamba",
			"Disamba"
		]
	},
	so: {
		narrow: [
			"A",
			"I",
			"T",
			"A",
			"Kh",
			"J",
			"S"
		],
		days: [
			"Axad",
			"Isniin",
			"Talaado",
			"Arbaco",
			"Khamiis",
			"Jimco",
			"Sabti"
		],
		months: [
			"Jannaayo",
			"Febraayo",
			"Maarso",
			"Abriil",
			"May",
			"Juun",
			"Luuliyo",
			"Ogost",
			"Sebtembar",
			"Oktoobar",
			"Nofembar",
			"Desembar"
		]
	},
	sq: {
		narrow: [
			"d",
			"h",
			"m",
			"m",
			"e",
			"p",
			"sh"
		],
		days: [
			"e diel",
			"e hënë",
			"e martë",
			"e mërkurë",
			"e enjte",
			"e premte",
			"e shtunë"
		],
		months: [
			"janar",
			"shkurt",
			"mars",
			"prill",
			"maj",
			"qershor",
			"korrik",
			"gusht",
			"shtator",
			"tetor",
			"nëntor",
			"dhjetor"
		]
	},
	uz: {
		narrow: [
			"Y",
			"D",
			"S",
			"Ch",
			"P",
			"J",
			"Sh"
		],
		days: [
			"yakshanba",
			"dushanba",
			"seshanba",
			"chorshanba",
			"payshanba",
			"juma",
			"shanba"
		],
		months: [
			"yanvar",
			"fevral",
			"mart",
			"aprel",
			"may",
			"iyun",
			"iyul",
			"avgust",
			"sentabr",
			"oktabr",
			"noyabr",
			"dekabr"
		]
	},
	az: {
		narrow: [
			"B",
			"Be",
			"Ça",
			"Ç",
			"Ca",
			"C",
			"Ş"
		],
		days: [
			"bazar",
			"bazar ertəsi",
			"çərşənbə axşamı",
			"çərşənbə",
			"cümə axşamı",
			"cümə",
			"şənbə"
		],
		months: [
			"yanvar",
			"fevral",
			"mart",
			"aprel",
			"may",
			"iyun",
			"iyul",
			"avqust",
			"sentyabr",
			"oktyabr",
			"noyabr",
			"dekabr"
		]
	},
	bs: {
		narrow: [
			"N",
			"P",
			"U",
			"S",
			"Č",
			"P",
			"S"
		],
		days: [
			"nedjelja",
			"ponedjeljak",
			"utorak",
			"srijeda",
			"četvrtak",
			"petak",
			"subota"
		],
		months: [
			"januar",
			"februar",
			"mart",
			"april",
			"maj",
			"juni",
			"juli",
			"august",
			"septembar",
			"oktobar",
			"novembar",
			"decembar"
		]
	}
};
/** Puts this language's day and month names into Intl dates and Date#toLocale…String, when the browser lacks them. */
function patchDates(lang) {
	const n = NAMES[lang];
	if (!n) return;
	const Native = Intl.DateTimeFormat;
	const ours = (l) => {
		const x = Array.isArray(l) ? l[0] : l;
		return typeof x === "string" && x.toLowerCase().split("-")[0] === lang;
	};
	const latin = !/^(ps|ckb|ur)$/.test(lang);
	const short = (s) => latin ? s.slice(0, 3) : s;
	class Dtf extends Native {
		#mine;
		#o;
		constructor(locales, opts) {
			const mine = ours(locales) && (!!n.months || opts?.weekday === "narrow");
			super(mine && n.months ? "en-GB" : locales, opts);
			this.#mine = mine;
			this.#o = opts ?? {};
		}
		formatToParts(d) {
			const parts = super.formatToParts(d);
			if (!this.#mine) return parts;
			const date = d === void 0 ? /* @__PURE__ */ new Date() : new Date(d);
			return parts.map((p) => {
				if (p.type === "month" && !/^\d+$/.test(p.value) && n.months) {
					const m = n.months[date.getMonth()];
					return {
						...p,
						value: this.#o.month === "long" ? m : short(m)
					};
				}
				if (p.type === "weekday") {
					const w = this.#o.weekday === "narrow" ? n.narrow[date.getDay()] : n.days?.[date.getDay()];
					return w ? {
						...p,
						value: this.#o.weekday === "short" ? short(w) : w
					} : p;
				}
				return p;
			});
		}
		format = (d) => this.#mine ? this.formatToParts(d).map((p) => p.value).join("") : super.format(d);
	}
	Intl.DateTimeFormat = Dtf;
	const wrap = (name, base) => {
		const orig = Date.prototype[name];
		Date.prototype[name] = function(locales, opts) {
			return ours(locales) ? new Dtf(locales, opts && Object.keys(opts).length ? opts : base).format(this) : orig.call(this, locales, opts);
		};
	};
	wrap("toLocaleDateString", {
		day: "numeric",
		month: "numeric",
		year: "numeric"
	});
	wrap("toLocaleString", {
		day: "numeric",
		month: "numeric",
		year: "numeric",
		hour: "numeric",
		minute: "numeric"
	});
	wrap("toLocaleTimeString", {
		hour: "numeric",
		minute: "numeric",
		second: "numeric"
	});
}
//#endregion
export { LATIN, bundleMsg, inOwnScript, patchDates, plurals };
