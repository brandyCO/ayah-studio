//#region src/ui/sparksCore.ts
function sprite(color, px, star) {
	const c = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(px, px) : Object.assign(document.createElement("canvas"), {
		width: px,
		height: px
	});
	const x = c.getContext("2d");
	const r = px / 2;
	if (star) {
		const g = x.createRadialGradient(r, r, 0, r, r, r);
		g.addColorStop(0, "#fff");
		g.addColorStop(.25, color);
		g.addColorStop(1, "rgba(0,0,0,0)");
		x.fillStyle = g;
		x.beginPath();
		for (let i = 0; i < 8; i++) {
			const a = i * Math.PI / 4 - Math.PI / 2;
			const rad = i % 2 ? r * .16 : r;
			x.lineTo(r + rad * Math.cos(a), r + rad * Math.sin(a));
		}
		x.closePath();
		x.fill();
	} else {
		const g = x.createRadialGradient(r, r, 0, r, r, r);
		g.addColorStop(0, "#fff");
		g.addColorStop(.2, color);
		g.addColorStop(.5, color.replace(/[\d.]+\)$/, "0.35)"));
		g.addColorStop(1, "rgba(0,0,0,0)");
		x.fillStyle = g;
		x.fillRect(0, 0, px, px);
	}
	return c;
}
/** Runs the particles on `canvas` (CSS size `w` × `h`) with these colours (rgba(…, 1) strings). */
function engine(canvas, colors, lite, devDpr, w, h) {
	let dpr = Math.min(lite ? 1.5 : 2, devDpr || 1);
	let cap = lite ? 110 : 220;
	let slow = lite, slowSum = 0, slowN = 0;
	const ctx = canvas.getContext("2d");
	let cw = w, ch = h;
	const fit = () => {
		canvas.width = Math.round(cw * dpr);
		canvas.height = Math.round(ch * dpr);
	};
	fit();
	let drawn = false;
	const sprites = colors.flatMap((c) => [sprite(c, 64, false), sprite(c, 64, true)]);
	const ps = [];
	let mote = false;
	let lastMote = 0;
	let raf = 0;
	let last = performance.now();
	let stopped = false;
	const rand = (a, b) => a + Math.random() * (b - a);
	const frame = (now) => {
		const gap = now - last;
		const dt = Math.min(.05, gap / 1e3);
		last = now;
		if (!slow && ps.length > 20) {
			slowSum += gap;
			slowN++;
			if (slowN >= 20) {
				if (slowSum / slowN > 26) {
					slow = true;
					cap = Math.round(cap / 2);
					dpr = Math.min(dpr, 1);
					fit();
					ps.splice(0, Math.max(0, ps.length - cap));
				}
				slowSum = 0;
				slowN = 0;
			}
		}
		if (drawn) ctx.clearRect(0, 0, canvas.width, canvas.height);
		drawn = ps.length > 0;
		ctx.globalCompositeOperation = "lighter";
		if (mote && now - lastMote > 140) {
			lastMote = now;
			ps.push({
				x: rand(cw * .2, cw * .8),
				y: ch * rand(.45, .62),
				vx: rand(-6, 6),
				vy: rand(-26, -14),
				life: 0,
				max: rand(2.6, 4),
				size: rand(5, 10),
				spr: Math.floor(rand(0, colors.length)) * 2,
				star: false,
				tw: rand(0, 6),
				g: -2
			});
		}
		for (let i = ps.length - 1; i >= 0; i--) {
			const p = ps[i];
			p.life += dt;
			if (p.life >= p.max) {
				ps.splice(i, 1);
				continue;
			}
			const drag = Math.pow(p.star ? .2 : .12, dt);
			p.vx *= drag;
			p.vy = p.vy * drag + p.g * dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			const k = p.life / p.max;
			const fade = k < .08 ? k / .08 : Math.pow(1 - k, 1.4);
			const twinkle = p.star ? .65 + .35 * Math.sin(p.tw + p.life * 14) : 1;
			const s = p.size * (p.star ? 1 - k * .4 : 1 - k * .6) * dpr;
			ctx.globalAlpha = Math.max(0, fade * twinkle);
			ctx.drawImage(sprites[p.spr + (p.star ? 1 : 0)], p.x * dpr - s / 2, p.y * dpr - s / 2, s, s);
		}
		ctx.globalAlpha = 1;
		if (!stopped && (ps.length || mote)) raf = requestAnimationFrame(frame);
		else raf = 0;
	};
	const kick = () => {
		if (!raf && !stopped) {
			last = performance.now();
			raf = requestAnimationFrame(frame);
		}
	};
	return {
		burst(x, y, n, power = 1) {
			n = Math.min(slow ? Math.ceil(n / 2) : n, Math.max(0, cap - ps.length));
			for (let i = 0; i < n; i++) {
				const a = rand(0, Math.PI * 2);
				const star = i % 4 === 0;
				const v = rand(140, 420) * power * (star ? .8 : 1);
				ps.push({
					x,
					y,
					vx: Math.cos(a) * v,
					vy: Math.sin(a) * v - rand(40, 120) * power,
					life: 0,
					max: rand(1.1, 2.1),
					size: star ? rand(16, 28) : rand(6, 14),
					spr: Math.floor(rand(0, colors.length)) * 2,
					star,
					tw: rand(0, 6),
					g: rand(120, 220)
				});
			}
			kick();
		},
		motes(on) {
			mote = on;
			if (on) kick();
		},
		resize(w2, h2) {
			cw = w2;
			ch = h2;
			fit();
		},
		stop() {
			stopped = true;
			cancelAnimationFrame(raf);
		}
	};
}
//#endregion
//#region src/ui/sparks.ts
var worker = null;
var ids = 0;
try {
	if (typeof OffscreenCanvas === "function" && "transferControlToOffscreen" in HTMLCanvasElement.prototype) worker = new Worker(new URL(
		/* @vite-ignore */
		new URL("sparksWorker-CgRY1kfH.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
} catch {
	worker = null;
}
/** Starts the particle layer on `canvas` (sized to its box) with these colours (rgba(…, 1) strings). */
function sparks(canvas, colors) {
	const lite = document.documentElement.classList.contains("lite");
	const dpr = window.devicePixelRatio || 1;
	const w = canvas.clientWidth, h = canvas.clientHeight;
	let local = null;
	const id = ++ids;
	const send = (m) => worker.postMessage({
		id,
		...m
	});
	if (worker) try {
		const off = canvas.transferControlToOffscreen();
		worker.postMessage({
			t: "init",
			id,
			canvas: off,
			colors,
			lite,
			dpr,
			w,
			h
		}, [off]);
	} catch {
		local = engine(canvas, colors, lite, dpr, w, h);
	}
	else local = engine(canvas, colors, lite, dpr, w, h);
	const ro = typeof ResizeObserver === "function" ? new ResizeObserver((es) => {
		const r = es[es.length - 1].contentRect;
		if (local) local.resize(r.width, r.height);
		else send({
			t: "resize",
			w: r.width,
			h: r.height
		});
	}) : null;
	ro?.observe(canvas);
	return {
		burst(x, y, n, power = 1) {
			if (local) local.burst(x, y, n, power);
			else send({
				t: "burst",
				x,
				y,
				n,
				power
			});
		},
		motes(on) {
			if (local) local.motes(on);
			else send({
				t: "motes",
				on
			});
		},
		stop() {
			ro?.disconnect();
			if (local) local.stop();
			else send({ t: "stop" });
		}
	};
}
//#endregion
export { sparks as t };
