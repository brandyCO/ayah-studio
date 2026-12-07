import Capacitor
import UIKit
import UIKit.UIGestureRecognizerSubclass
import WebKit

/// Reward moments played by the phone (src/native/moment.ts, MomentPlugin.java): the page describes a moment once
/// (pictures, layers, cues of keyframed moves, timers, tap regions) and it plays here on the display's clock, full screen
/// over the page and under the native stage (StageView: the user's character and the sparks stand in front of it). Every
/// layer is a Core Animation layer whose place and opacity are set each frame, so the moment never waits for the page.
/// The engine follows src/native/momentSim.ts line for line (its reference, checked in Chromium).

// ---------- the scene, as momentSim.ts reads it
final class MomentLayer {
    var k = 0, i = -1, al = 1, p = -1, mk = -1
    var c: UIColor = .clear
    var pre = false
    var gw: CGFloat = 10, pw: CGFloat = 0, v: Double = 0, x: CGFloat = 0, y: CGFloat = 0, w: CGFloat = 0, h: CGFloat = 0
    var ox: CGFloat = 0.5, oy: CGFloat = 0.5, op: Double = 1
    var cx: CGFloat = 0.5, cy: CGFloat = 0.5, rx: CGFloat = 0.5, ry: CGFloat = 0.5, an: CGFloat = 180, sp: CGFloat = 22, wd: CGFloat = 7
    var stOff: [CGFloat] = [0, 1]
    var stCol: [UIColor] = [.clear, .clear]
}
final class MomentTrack { var p = 0; var t: [Double] = []; var v: [Double] = []; var e: [[Double]?] = []; var c0 = false, c1 = false }
final class MomentAnim { var l = 0, it = 1; var d: Double = 1, dl: Double = 0; var ae: [Double]?; var fb = false; var tr: [MomentTrack] = []; var props = 0 }
final class MomentCue {
    var n = ""; var a: [MomentAnim] = []
    var ev: [(Double, String)] = []; var hp: [(Double, [Double])] = []
    var go: [(Double, String, Double, String)] = []; var rg: [(Double, Int, Bool)] = []
    var cx: [String] = []; var fin = false
}
final class MomentRegion { var r: [CGFloat]?; var on = false, rep = false; var seq: [String] = []; var ev = "" }
final class MomentScene {
    var w: CGFloat = 0, h: CGFloat = 0
    var layers: [MomentLayer] = []
    var cues: [String: MomentCue] = [:]
    var regions: [MomentRegion] = []
    var start = "in"
}

private func dbl(_ a: Any?) -> Double {
    if let n = a as? NSNumber { return n.doubleValue }
    if let d = a as? Double { return d }
    if let i = a as? Int { return Double(i) }
    return 0
}
private func dbls(_ a: Any?) -> [Double] { (a as? [Any] ?? []).map { dbl($0) } }
private func ease(_ a: Any?) -> [Double]? { let v = dbls(a); return v.count == 4 ? v : nil }
/// #aarrggbb (or #rrggbb) as a colour.
func momentColor(_ s: String?) -> UIColor {
    guard var t = s, t.hasPrefix("#") else { return .clear }
    t.removeFirst()
    guard let n = UInt64(t, radix: 16) else { return .clear }
    if t.count == 8 {
        return UIColor(red: CGFloat((n >> 16) & 255) / 255, green: CGFloat((n >> 8) & 255) / 255, blue: CGFloat(n & 255) / 255, alpha: CGFloat((n >> 24) & 255) / 255)
    }
    return UIColor(red: CGFloat((n >> 16) & 255) / 255, green: CGFloat((n >> 8) & 255) / 255, blue: CGFloat(n & 255) / 255, alpha: 1)
}

/// One cue of a scene (also one sent while the scene plays).
func momentParseCue(_ j: [String: Any]) -> MomentCue {
    let c = MomentCue()
    c.n = j["n"] as? String ?? ""
    for x in j["a"] as? [[String: Any]] ?? [] {
        let a = MomentAnim()
        a.l = Int(dbl(x["l"])); a.d = max(1, dbl(x["d"])); a.dl = dbl(x["dl"]); a.it = x["it"] == nil ? 1 : Int(dbl(x["it"]))
        a.ae = ease(x["ae"]); a.fb = dbl(x["fb"]) == 1
        for y in x["tr"] as? [[String: Any]] ?? [] {
            let t = MomentTrack()
            t.p = Int(dbl(y["p"])); t.t = dbls(y["t"]); t.v = dbls(y["v"])
            t.e = (y["e"] as? [Any] ?? []).map { ease($0) }
            t.c0 = dbl(y["c0"]) == 1; t.c1 = dbl(y["c1"]) == 1
            a.tr.append(t); a.props |= 1 << t.p
        }
        c.a.append(a)
    }
    for e in j["ev"] as? [[Any]] ?? [] where e.count >= 2 { c.ev.append((dbl(e[0]), e[1] as? String ?? "")) }
    for e in j["hp"] as? [[Any]] ?? [] where e.count >= 2 { c.hp.append((dbl(e[0]), dbls(e[1]))) }
    for e in j["go"] as? [[Any]] ?? [] where e.count >= 2 {
        c.go.append((dbl(e[0]), e[1] as? String ?? "", e.count > 2 ? dbl(e[2]) : 0, e.count > 3 ? (e[3] as? String ?? "") : ""))
    }
    for e in j["rg"] as? [[Any]] ?? [] where e.count >= 3 { c.rg.append((dbl(e[0]), Int(dbl(e[1])), dbl(e[2]) == 1)) }
    c.cx = j["cx"] as? [String] ?? []
    c.fin = dbl(j["fin"]) == 1
    return c
}

func momentParse(_ json: String) -> MomentScene? {
    guard let data = json.data(using: .utf8), let o = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return nil }
    let s = MomentScene()
    s.w = CGFloat(dbl(o["w"])); s.h = CGFloat(dbl(o["h"]))
    s.start = o["start"] as? String ?? "in"
    for j in o["layers"] as? [[String: Any]] ?? [] {
        let l = MomentLayer()
        l.k = Int(dbl(j["k"])); l.i = j["i"] == nil ? -1 : Int(dbl(j["i"]))
        l.c = momentColor(j["c"] as? String)
        if j["gw"] != nil { l.gw = CGFloat(dbl(j["gw"])) }
        if j["pw"] != nil { l.pw = CGFloat(dbl(j["pw"])) }
        if j["al"] != nil { l.al = Int(dbl(j["al"])) }
        l.pre = dbl(j["pre"]) == 1; l.v = dbl(j["v"])
        if j["cx"] != nil { l.cx = CGFloat(dbl(j["cx"])) }
        if j["cy"] != nil { l.cy = CGFloat(dbl(j["cy"])) }
        if j["rx"] != nil { l.rx = CGFloat(dbl(j["rx"])) }
        if j["ry"] != nil { l.ry = CGFloat(dbl(j["ry"])) }
        if j["an"] != nil { l.an = CGFloat(dbl(j["an"])) }
        if j["sp"] != nil { l.sp = max(1, CGFloat(dbl(j["sp"]))) }
        if j["wd"] != nil { l.wd = CGFloat(dbl(j["wd"])) }
        l.x = CGFloat(dbl(j["x"])); l.y = CGFloat(dbl(j["y"])); l.w = CGFloat(dbl(j["w"])); l.h = CGFloat(dbl(j["h"]))
        if j["ox"] != nil { l.ox = CGFloat(dbl(j["ox"])) }
        if j["oy"] != nil { l.oy = CGFloat(dbl(j["oy"])) }
        if j["p"] != nil { l.p = Int(dbl(j["p"])) }
        if j["mk"] != nil { l.mk = Int(dbl(j["mk"])) }
        l.op = j["op"] == nil ? 1 : dbl(j["op"])
        if let st = j["st"] as? [[Any]], !st.isEmpty {
            var off: [CGFloat] = [], col: [UIColor] = []
            for e in st { off.append(max(off.last ?? 0, CGFloat(dbl(e.first)))); col.append(momentColor(e.count > 1 ? e[1] as? String : nil)) }
            if off.count == 1 { off = [0, 1]; col = [col[0], col[0]] }
            l.stOff = off; l.stCol = col
        }
        s.layers.append(l)
    }
    for j in o["cues"] as? [[String: Any]] ?? [] { let c = momentParseCue(j); s.cues[c.n] = c }
    for j in o["regions"] as? [[String: Any]] ?? [] {
        let g = MomentRegion()
        let r = dbls(j["r"]); if r.count == 4 { g.r = r.map { CGFloat($0) } }
        g.on = dbl(j["on"]) == 1; g.rep = dbl(j["rep"]) == 1; g.ev = j["ev"] as? String ?? ""
        g.seq = j["seq"] as? [String] ?? []
        s.regions.append(g)
    }
    return s
}

/// Cubic bezier easing (the CSS one): y for x in 0…1.
func momentBezier(_ e: [Double]?, _ x: Double) -> Double {
    guard let e = e else { return x }
    if x <= 0 { return 0 }; if x >= 1 { return 1 }
    let cx = 3 * e[0], bx = 3 * (e[2] - e[0]) - cx, ax = 1 - cx - bx
    let cy = 3 * e[1], by = 3 * (e[3] - e[1]) - cy, ay = 1 - cy - by
    var t = x
    for _ in 0..<8 {
        let fx = ((ax * t + bx) * t + cx) * t - x
        let d = (3 * ax * t + 2 * bx) * t + cx
        if abs(fx) < 1e-5 { break }
        if abs(d) < 1e-6 { break }
        t -= fx / d
    }
    if t < 0 || t > 1 {
        var lo = 0.0, hi = 1.0; t = x
        for _ in 0..<24 { let fx = ((ax * t + bx) * t + cx) * t; if fx < x { lo = t } else { hi = t }; t = (lo + hi) / 2 }
    }
    return ((ay * t + by) * t + cy) * t
}

final class MomentRun {
    let a: MomentAnim; let start: Double; let begin: Double; var props: Int
    var from: [Double] = []
    var T: [[Double]] = [], V: [[Double]] = [], E: [[[Double]?]] = []
    init(_ a: MomentAnim, _ start: Double, _ begin: Double) { self.a = a; self.start = start; self.begin = begin; props = a.props }
}

final class MomentPlayer {
    let s: MomentScene
    let id: Int
    let emit: (String, Int, CGFloat, CGFloat) -> Void
    let buzz: ([Double]) -> Void
    var base: [[Double]]
    var runs: [[MomentRun]], wait: [[MomentRun]]
    var timers: [(at: Double, cue: String, group: String)] = []
    var taps: [Int], regionOn: [Bool]
    var pending: [(at: Double, f: () -> Void)] = []
    var fadeFrom: Double = 0, fadeMs: Double = 0

    init(_ s: MomentScene, _ id: Int, emit: @escaping (String, Int, CGFloat, CGFloat) -> Void, buzz: @escaping ([Double]) -> Void) {
        self.s = s; self.id = id; self.emit = emit; self.buzz = buzz
        base = s.layers.map { [0, 0, 0, 1, 1, $0.op, $0.v] }
        runs = s.layers.map { _ in [] }; wait = s.layers.map { _ in [] }
        taps = s.regions.map { _ in 0 }; regionOn = s.regions.map { $0.on }
    }

    func value(_ l: Int, _ p: Int, _ now: Double) -> Double {
        for r in runs[l].reversed() where r.props & (1 << p) != 0 { return sample(r, p, now) }
        return base[l][p]
    }
    func sample(_ r: MomentRun, _ p: Int, _ now: Double) -> Double {
        let a = r.a
        let t = max(0, now - r.start - a.dl)
        var k: Double
        if a.it > 0 && t >= a.d * Double(a.it) { k = 1 } else { k = t / a.d; k -= floor(k) }
        let u = momentBezier(a.ae, k)
        guard let ti = a.tr.firstIndex(where: { $0.p == p }) else { return base[a.l][p] }
        let T = r.T[ti], V = r.V[ti], E = r.E[ti]
        if u <= T[0] { return V[0] }
        for i in 0..<(T.count - 1) where u <= T[i + 1] {
            let span = T[i + 1] - T[i]
            let f = span > 0 ? (u - T[i]) / span : 1
            return V[i] + (V[i + 1] - V[i]) * momentBezier(E[i], f)
        }
        return V[V.count - 1]
    }
    func endOf(_ r: MomentRun, _ p: Int) -> Double { sample(r, p, r.start + r.a.dl + r.a.d * Double(r.a.it) + 1) }

    func startAnim(_ a: MomentAnim, _ now: Double) {
        guard a.l >= 0 && a.l < runs.count, !a.tr.isEmpty else { return }
        let r = MomentRun(a, now, now + (a.fb ? 0 : a.dl))
        var i = wait[a.l].count
        while i > 0 && wait[a.l][i - 1].begin > r.begin { i -= 1 }
        wait[a.l].insert(r, at: i)
        promote(a.l, now)
    }
    func promote(_ l: Int, _ now: Double) {
        while let f = wait[l].first, f.begin <= now { wait[l].removeFirst(); begin(l, f, now) }
    }
    func begin(_ l: Int, _ r: MomentRun, _ now: Double) {
        r.from = (0..<7).map { value(l, $0, now) }
        for tr in r.a.tr {
            var T = tr.t, V = tr.v, E: [[Double]?] = (0..<tr.t.count).map { $0 < tr.e.count ? tr.e[$0] : nil }
            if T.isEmpty { T = [0, 1]; V = [r.from[tr.p], r.from[tr.p]]; E = [nil, nil] }
            if tr.c0 { if T[0] > 0 { T.insert(0, at: 0); V.insert(r.from[tr.p], at: 0); E.insert(nil, at: 0) } else { V[0] = r.from[tr.p] } }
            if tr.c1 { if T[T.count - 1] < 1 { T.append(1); V.append(r.from[tr.p]); E.append(nil) } else { V[V.count - 1] = r.from[tr.p] } }
            r.T.append(T); r.V.append(V); r.E.append(E)
        }
        var i = runs[l].count - 1
        while i >= 0 {
            runs[l][i].props &= ~r.props
            if runs[l][i].props == 0 { runs[l].remove(at: i) }
            i -= 1
        }
        runs[l].append(r)
    }

    func cue(_ n: String, _ now: Double) { if let c = s.cues[n] { runCue(c, now) } }
    func runCue(_ c: MomentCue, _ now: Double) {
        if c.fin { finishAll(now) }
        if !c.cx.isEmpty { timers = timers.filter { !c.cx.contains($0.group) } }
        for a in c.a { startAnim(a, now) }
        for (ms, name) in c.ev { pending.append((now + ms, { [weak self] in self?.emit(name, 0, 0, 0) })) }
        for (ms, p) in c.hp { pending.append((now + ms, { [weak self] in self?.buzz(p) })) }
        for (ms, r, on) in c.rg { pending.append((now + ms, { [weak self] in if let s = self, r >= 0, r < s.regionOn.count { s.regionOn[r] = on } })) }
        for (ms, cue, jit, group) in c.go { timers.append((now + ms + Double.random(in: 0..<1) * jit, cue, group)) }
    }
    func finishAll(_ now: Double) {
        for l in 0..<runs.count {
            for r in wait[l] { begin(l, r, now) }
            wait[l] = []
            var i = 0
            while i < runs[l].count {
                let r = runs[l][i]
                if r.a.it == 0 { i += 1; continue }
                for p in 0..<7 where r.props & (1 << p) != 0 { base[l][p] = endOf(r, p) }
                runs[l].remove(at: i)
            }
        }
        pending = []
    }
    func tick(_ now: Double) {
        if !pending.isEmpty {
            pending.sort { $0.at < $1.at }
            while let f = pending.first, f.at <= now { pending.removeFirst(); f.f() }
        }
        if !timers.isEmpty {
            let due = timers.filter { $0.at <= now }
            timers = timers.filter { $0.at > now }
            for t in due { cue(t.cue, now) }
        }
        for l in 0..<runs.count {
            promote(l, now)
            var i = 0
            while i < runs[l].count {
                let r = runs[l][i]
                if r.a.it == 0 || now - r.start - r.a.dl < r.a.d * Double(r.a.it) { i += 1; continue }
                for p in 0..<7 where r.props & (1 << p) != 0 { base[l][p] = endOf(r, p) }
                runs[l].remove(at: i)
            }
        }
    }
    func tap(_ x: CGFloat, _ y: CGFloat, _ now: Double) {
        let R = s.regions
        var i = R.count - 1
        while i >= 0 {
            defer { i -= 1 }
            if !regionOn[i] { continue }
            if let r = R[i].r, !(x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) { continue }
            taps[i] += 1
            let n = taps[i], seq = R[i].seq
            let cue: String? = n - 1 < seq.count ? seq[n - 1] : (R[i].rep && !seq.isEmpty ? seq[seq.count - 1] : nil)
            emit(R[i].ev, n, x, y)
            if let c = cue { self.cue(c, now) }
            return
        }
    }
    /// Each layer's place (a b c d e f, CSS px) and opacity.
    func frame(_ now: Double, _ draw: (Int, CGAffineTransform, Double, Double) -> Void) {
        let L = s.layers
        var mats = [CGAffineTransform](repeating: .identity, count: L.count)
        var ops = [Double](repeating: 0, count: L.count)
        for i in 0..<L.count {
            let l = L[i]
            let x = value(i, 0, now), y = value(i, 1, now), rot = value(i, 2, now), sx = value(i, 3, now), sy = value(i, 4, now)
            let op = value(i, 5, now), v = value(i, 6, now)
            let px = Double(l.x + l.ox * l.w), py = Double(l.y + l.oy * l.h)
            let rad = rot * .pi / 180, cs = cos(rad), sn = sin(rad)
            let a = cs * sx, b = sn * sx, c = -sn * sy, d = cs * sy
            let ow = Double(-l.ox * l.w), oh = Double(-l.oy * l.h)
            let e = px + x + a * ow + c * oh, f = py + y + b * ow + d * oh
            var m = CGAffineTransform(a: CGFloat(a), b: CGFloat(b), c: CGFloat(c), d: CGFloat(d), tx: CGFloat(e), ty: CGFloat(f))
            var o = max(0, min(1, op))
            if l.p >= 0 && l.p < i { m = m.concatenating(mats[l.p]); o *= ops[l.p] }
            mats[i] = m; ops[i] = o
            draw(i, m, o, v)
        }
    }
}

// ---------- the view: one CALayer per scene layer, placed each frame
final class MomentView: UIView {
    var scenes: [Int: MomentPlayer] = [:]
    var order: [Int] = []
    var images: [Int: CGImage] = [:]
    var onEach: (() -> Void)?
    var onTap: ((CGPoint) -> Void)?
    /// The page's CSS origin in this view (the web view's place and its content inset).
    var origin: CGPoint = .zero
    private var link: CADisplayLink?
    private var sceneLayers: [Int: [CALayer]] = [:]
    private var digitLayers: [Int: [Int: [CALayer]]] = [:]
    var frames = 0, slow = 0
    var worst: Double = 0, ms: Double = 0
    private var lastFrame: Double = 0

    override init(frame: CGRect) {
        super.init(frame: frame)
        isOpaque = false
        backgroundColor = .clear
        isAccessibilityElement = false
        isMultipleTouchEnabled = false
    }
    required init?(coder: NSCoder) { fatalError("not from a storyboard") }
    static func now() -> Double { CACurrentMediaTime() * 1000 }

    override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? { scenes.isEmpty ? nil : self }
    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let t = touches.first else { return }
        let p = t.location(in: self)
        onTap?(CGPoint(x: p.x - origin.x, y: p.y - origin.y))
    }

    func kick() {
        if link == nil {
            let l = CADisplayLink(target: self, selector: #selector(tick(_:)))
            if #available(iOS 15.0, *) { l.preferredFrameRateRange = CAFrameRateRange(minimum: 60, maximum: 60, preferred: 60) }
            l.add(to: .main, forMode: .common)
            link = l
            lastFrame = 0
        }
        link?.isPaused = false
    }
    func stop() { link?.invalidate(); link = nil }

    /// The scene's layers, made once (pictures set as they arrive).
    func build(_ id: Int, _ p: MomentPlayer) {
        let scale = window?.screen.scale ?? UIScreen.main.scale
        var ls: [CALayer] = []
        let root = CALayer()
        root.anchorPoint = .zero
        root.frame = bounds
        root.actions = MomentView.noActions
        for l in p.s.layers {
            let c = CALayer()
            c.anchorPoint = .zero
            c.bounds = CGRect(x: 0, y: 0, width: l.w, height: l.h)
            c.position = .zero
            c.actions = MomentView.noActions
            c.isHidden = true
            c.contentsScale = scale
            c.contentsGravity = .resize
            switch l.k {
            case 1: c.backgroundColor = l.c.cgColor
            case 3, 4, 5: c.contents = MomentView.light(l, scale)
            default: break
            }
            root.addSublayer(c)
            ls.append(c)
        }
        layer.addSublayer(root)
        ls.append(root) // last: the scene's root
        sceneLayers[id] = ls
        digitLayers[id] = [:]
    }
    func drop(_ id: Int) {
        sceneLayers[id]?.last?.removeFromSuperlayer()
        sceneLayers[id] = nil; digitLayers[id] = nil
    }
    static let noActions: [String: CAAction] = ["position": NSNull(), "bounds": NSNull(), "transform": NSNull(), "opacity": NSNull(),
                                                "contents": NSNull(), "hidden": NSNull(), "sublayers": NSNull(), "contentsRect": NSNull(),
                                                "backgroundColor": NSNull(), "affineTransform": NSNull()]

    @objc private func tick(_ l: CADisplayLink) {
        let now = MomentView.now()
        if lastFrame != 0 { let d = now - lastFrame; frames += 1; ms += d; if d > 20 { slow += 1 }; if d > worst { worst = d } }
        lastFrame = now
        onEach?()
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        for id in order {
            guard let p = scenes[id] else { continue }
            p.tick(now)
            place(id, p, now)
        }
        CATransaction.commit()
        var gone: [Int] = []
        for id in order { if let p = scenes[id], p.fadeMs > 0, now - p.fadeFrom >= p.fadeMs { gone.append(id) } }
        for id in gone {
            scenes[id] = nil; order.removeAll { $0 == id }; drop(id)
            if scenes.isEmpty { stop() }
            goneHandler?(id)
        }
    }
    var goneHandler: ((Int) -> Void)?

    private func place(_ id: Int, _ p: MomentPlayer, _ now: Double) {
        guard let ls = sceneLayers[id] else { return }
        let fade = p.fadeMs > 0 ? max(0, 1 - (now - p.fadeFrom) / p.fadeMs) : 1
        // The page's CSS pixels are the web view's points.
        let shift = CGAffineTransform(translationX: origin.x, y: origin.y)
        var mats = [CGAffineTransform](repeating: .identity, count: p.s.layers.count)
        p.frame(now) { i, m, o, v in
            let c = ls[i], l = p.s.layers[i]
            mats[i] = m
            // Masked: kept only where an earlier picture layer is (its own place, in this layer's space).
            if l.mk >= 0 && l.mk < i {
                let ml = p.s.layers[l.mk]
                if c.mask == nil, ml.i >= 0, let img = images[ml.i] {
                    let mk = CALayer()
                    mk.anchorPoint = .zero; mk.position = .zero
                    mk.bounds = CGRect(x: 0, y: 0, width: ml.w, height: ml.h)
                    mk.contents = img; mk.contentsGravity = .resize; mk.actions = MomentView.noActions
                    c.mask = mk
                }
                c.mask?.setAffineTransform(mats[l.mk].concatenating(m.inverted()))
                if c.mask == nil { c.isHidden = true; return }
            }
            let show = o > 0.002
            var ready = true
            if l.k == 0 || l.k == 2 {
                if l.i >= 0, let img = images[l.i] {
                    if l.k == 0 { if c.contents == nil { c.contents = img } } else { digits(id, i, c, l, img, v) }
                } else { ready = false }
            }
            c.isHidden = !(show && ready)
            if !c.isHidden {
                c.setAffineTransform(m.concatenating(shift))
                c.opacity = Float(o * fade)
            }
        }
    }
    /// A counted number: one sublayer per character, each showing its cell of the glyph strip.
    private func digits(_ id: Int, _ i: Int, _ c: CALayer, _ l: MomentLayer, _ img: CGImage, _ v: Double) {
        let s = (l.pre ? "+" : "") + String(Int(v.rounded()))
        var subs = digitLayers[id]?[i] ?? []
        while subs.count < s.count {
            let d = CALayer()
            d.actions = MomentView.noActions
            d.anchorPoint = .zero
            d.contents = img
            d.contentsGravity = .resize
            c.addSublayer(d); subs.append(d)
        }
        digitLayers[id]?[i] = subs
        let pw = l.pw > 0 ? l.pw : l.gw // the '+' advances by its own width, as text does
        let W = CGFloat(s.count) * l.gw - (l.pre ? l.gw - pw : 0)
        var x0: CGFloat = l.al == 0 ? 0 : l.al == 2 ? l.w - W : (l.w - W) / 2
        for (n, ch) in s.enumerated() {
            let d = subs[n]
            let j: Int = ch == "+" ? 10 : Int(String(ch)) ?? -1
            d.isHidden = j < 0
            d.frame = CGRect(x: j == 10 ? x0 - (l.gw - pw) / 2 : x0, y: 0, width: l.gw, height: l.h)
            if j >= 0 { d.contentsRect = CGRect(x: CGFloat(j) / 11, y: 0, width: 1.0 / 11, height: 1) }
            x0 += j == 10 ? pw : l.gw
        }
        for n in s.count..<subs.count { subs[n].isHidden = true }
    }

    /// The light layers (kinds 3–5), drawn once as momentSim.ts `light()` draws them.
    static func light(_ l: MomentLayer, _ scale: CGFloat) -> CGImage? {
        let W = max(1, l.w), H = max(1, l.h)
        let f = UIGraphicsImageRendererFormat()
        f.scale = min(scale, max(1, 2048 / max(W, H)))
        f.opaque = false
        let img = UIGraphicsImageRenderer(size: CGSize(width: W, height: H), format: f).image { r in
            let g = r.cgContext
            let space = CGColorSpaceCreateDeviceRGB()
            if l.k == 3 {
                let rx = l.rx * W, ry = l.ry * H
                guard rx > 0, ry > 0, let gr = CGGradient(colorsSpace: space, colors: l.stCol.map { $0.cgColor } as CFArray, locations: l.stOff) else { return }
                g.saveGState()
                g.translateBy(x: l.cx * W, y: l.cy * H)
                g.scaleBy(x: 1, y: ry / rx)
                g.drawRadialGradient(gr, startCenter: .zero, startRadius: 0, endCenter: .zero, endRadius: rx, options: [.drawsAfterEndLocation])
                g.restoreGState()
            } else if l.k == 4 {
                let a = l.an * .pi / 180, dx = sin(a), dy = -cos(a)
                let L = abs(W * dx) + abs(H * dy)
                guard let gr = CGGradient(colorsSpace: space, colors: l.stCol.map { $0.cgColor } as CFArray, locations: l.stOff) else { return }
                g.drawLinearGradient(gr, start: CGPoint(x: W / 2 - dx * L / 2, y: H / 2 - dy * L / 2), end: CGPoint(x: W / 2 + dx * L / 2, y: H / 2 + dy * L / 2),
                                     options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
            } else {
                let cx = W / 2, cy = H / 2, R = hypot(cx, cy)
                var rr: CGFloat = 0, gg: CGFloat = 0, bb: CGFloat = 0, aa: CGFloat = 0
                l.c.getRed(&rr, green: &gg, blue: &bb, alpha: &aa)
                let cols = l.stCol.map { c -> CGColor in
                    var r2: CGFloat = 0, g2: CGFloat = 0, b2: CGFloat = 0, a2: CGFloat = 0
                    c.getRed(&r2, green: &g2, blue: &b2, alpha: &a2)
                    return UIColor(red: rr, green: gg, blue: bb, alpha: aa * a2).cgColor
                }
                guard let gr = CGGradient(colorsSpace: space, colors: cols as CFArray, locations: l.stOff) else { return }
                let path = CGMutablePath()
                var d: CGFloat = 0
                while d < 360 {
                    path.move(to: CGPoint(x: cx, y: cy))
                    path.addArc(center: CGPoint(x: cx, y: cy), radius: R, startAngle: (d - 90) * .pi / 180, endAngle: (d + l.wd - 90) * .pi / 180, clockwise: false)
                    path.closeSubpath()
                    d += l.sp
                }
                g.addPath(path)
                g.clip()
                g.drawRadialGradient(gr, startCenter: CGPoint(x: cx, y: cy), startRadius: 0, endCenter: CGPoint(x: cx, y: cy), endRadius: R, options: [.drawsAfterEndLocation])
            }
        }
        return img.cgImage
    }
}

/// Notes every touch in the app (the phone's own screens, sheets and mushaf too) and takes none: automatic moments wait
/// until the person has left the screen alone (src/quiet.ts whenStill; those touches never reach the page).
final class TouchNote: UIGestureRecognizer {
    static let start = CACurrentMediaTime()
    static var last = start
    static var downs: [CFTimeInterval] = []
    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) {
        let t = CACurrentMediaTime()
        TouchNote.last = t
        TouchNote.downs.append(t)
        if TouchNote.downs.count > 8 { TouchNote.downs.removeFirst() }
        state = .failed
    }
}

@objc(MomentPlugin)
public class MomentPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MomentPlugin"
    public let jsName = "Moment"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "img", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cue", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "end", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "forget", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stat", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "still", returnType: CAPPluginReturnPromise),
    ]
    override public func load() {
        _ = TouchNote.start
        DispatchQueue.main.async { [weak self] in
            guard let root = self?.bridge?.viewController?.view else { return }
            let g = TouchNote(target: nil, action: nil)
            g.cancelsTouchesInView = false; g.delaysTouchesBegan = false; g.delaysTouchesEnded = false
            root.addGestureRecognizer(g)
        }
    }
    @objc func still(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let now = CACurrentMediaTime()
            call.resolve(["ms": Int((now - TouchNote.last) * 1000), "n": TouchNote.downs.filter { now - $0 < 30 }.count, "up": Int((now - TouchNote.start) * 1000)])
        }
    }
    private var view: MomentView?
    private var hiddenBar: UIView?
    private var stageZ: CGFloat?
    private let work = DispatchQueue(label: "moment.decode", qos: .userInitiated, attributes: .concurrent)
    private let haptic = UIImpactFeedbackGenerator(style: .medium)

    /// The moment's view: over the page, under the native stage (kept there if the stage comes later); the tab bar hidden.
    private func ensureView() -> MomentView? {
        guard let web = bridge?.webView, let parent = web.superview else { return nil }
        let v: MomentView
        if let x = view { v = x } else {
            v = MomentView(frame: parent.bounds)
            v.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            v.onTap = { [weak self] p in
                guard let s = self?.view else { return }
                let now = MomentView.now()
                for id in s.order { s.scenes[id]?.tap(p.x, p.y, now) }
            }
            v.goneHandler = { [weak self] id in
                self?.notifyListeners("ev", data: ["id": id, "n": "gone"])
                self?.tidy()
            }
            v.onEach = { [weak self] in self?.arrange() }
            view = v
        }
        if v.superview !== parent {
            v.removeFromSuperview()
            v.frame = parent.bounds
            // Over everything of the page (a native screen too), under the stage (arrange() keeps it there).
            parent.addSubview(v)
        }
        arrange()
        return v
    }
    private func arrange() {
        guard let v = view, let parent = v.superview, let web = bridge?.webView else { return }
        let o = web.convert(CGPoint.zero, to: v)
        let inset = web.scrollView.adjustedContentInset
        v.origin = CGPoint(x: o.x + inset.left, y: o.y + inset.top)
        if let me = parent.subviews.firstIndex(of: v) {
            if let st = parent.subviews.firstIndex(where: { $0 is StageView }) {
                // Right under the stage: anything else between us (a native screen added later) goes under the moment.
                if me != st - 1 { parent.insertSubview(v, belowSubview: parent.subviews[st]) }
            } else if parent.subviews[(me + 1)...].contains(where: { !($0 is ShellBar) }) {
                parent.bringSubviewToFront(v)
            }
        }
        for c in parent.subviews where c is ShellBar && hiddenBar == nil && !c.isHidden { hiddenBar = c; c.isHidden = true }
        // Kit sheets and cards sit at zPosition 2: the moment (and the stage, its characters) above them while it plays.
        v.layer.zPosition = 60
        if let st = parent.subviews.first(where: { $0 is StageView }) { if stageZ == nil { stageZ = st.layer.zPosition }; st.layer.zPosition = 61 }
    }
    private func tidy() {
        guard let v = view, v.scenes.isEmpty else { return }
        v.removeFromSuperview()
        hiddenBar?.isHidden = false
        hiddenBar = nil
        if let z = stageZ, let st = v.superview?.subviews.first(where: { $0 is StageView }) ?? bridge?.webView?.superview?.subviews.first(where: { $0 is StageView }) { st.layer.zPosition = z }
        stageZ = nil
    }
    private func buzz(_ p: [Double]) {
        // navigator.vibrate's pattern: buzz, pause, buzz… → one tap per buzz, stronger for longer ones.
        var at = 0.0
        for (i, ms) in p.enumerated() {
            if i % 2 == 0 {
                let strong = ms >= 30
                DispatchQueue.main.asyncAfter(deadline: .now() + at / 1000) { [weak self] in
                    self?.haptic.impactOccurred(intensity: strong ? 1 : 0.6)
                }
            }
            at += ms
        }
    }

    @objc func img(_ call: CAPPluginCall) {
        let i = call.getInt("i") ?? -1
        guard i >= 0, let d = call.getString("d") else { call.reject("no picture"); return }
        work.async {
            guard let data = Data(base64Encoded: d, options: .ignoreUnknownCharacters), let ui = UIImage(data: data) else { call.reject("bad picture"); return }
            // Decoded now, off the main thread, not in the frame it first shows.
            var cg = ui.cgImage
            if #available(iOS 15.0, *), let p = ui.preparingForDisplay() { cg = p.cgImage ?? cg }
            guard let img = cg else { call.reject("bad picture"); return }
            DispatchQueue.main.async {
                self.images[i] = img
                self.view?.images[i] = img
                call.resolve()
            }
        }
    }
    private var images: [Int: CGImage] = [:]

    @objc func play(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0
        guard let json = call.getString("scene") else { call.reject("no scene"); return }
        work.async {
            guard let s = momentParse(json) else { call.reject("scene"); return }
            DispatchQueue.main.async {
                guard let v = self.ensureView() else { call.reject("no page"); return }
                v.images = self.images
                let p = MomentPlayer(s, id, emit: { [weak self] n, c, x, y in
                    var o: [String: Any] = ["id": id, "n": n]
                    if c > 0 { o["c"] = c; o["x"] = Double(x); o["y"] = Double(y) }
                    self?.notifyListeners("ev", data: o)
                }, buzz: { [weak self] pt in self?.buzz(pt) })
                v.scenes[id] = p
                v.order.append(id)
                v.build(id, p)
                self.haptic.prepare()
                p.cue(s.start, MomentView.now())
                v.kick()
                call.resolve()
            }
        }
    }
    @objc func cue(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, n = call.getString("n") ?? ""
        var made: MomentCue? = nil
        if let def = call.getString("def"), let d = def.data(using: .utf8), let j = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any] {
            made = momentParseCue(j)
        }
        DispatchQueue.main.async {
            if let v = self.view, let p = v.scenes[id] {
                if let c = made { p.s.cues[c.n] = c }
                p.cue(n, MomentView.now()); v.kick()
            }
            call.resolve()
        }
    }
    @objc func end(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, ms = call.getDouble("ms") ?? 260
        DispatchQueue.main.async {
            if let v = self.view, let p = v.scenes[id] { p.fadeFrom = MomentView.now(); p.fadeMs = max(1, ms); v.kick() }
            else { self.notifyListeners("ev", data: ["id": id, "n": "gone"]) }
            call.resolve()
        }
    }
    @objc func forget(_ call: CAPPluginCall) {
        let ids = (call.getArray("ids") ?? []).compactMap { ($0 as? NSNumber)?.intValue }
        DispatchQueue.main.async {
            for i in ids { self.images[i] = nil; self.view?.images[i] = nil }
            call.resolve()
        }
    }
    @objc func stat(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let v = self.view
            call.resolve(["frames": v?.frames ?? 0, "slow": v?.slow ?? 0, "worst": Int((v?.worst ?? 0).rounded()), "ms": Int((v?.ms ?? 0).rounded())])
            v?.frames = 0; v?.slow = 0; v?.worst = 0; v?.ms = 0
        }
    }
}
