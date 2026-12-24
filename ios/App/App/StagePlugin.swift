import UIKit
import QuartzCore
import WebKit
import Capacitor

// The native stage on the iPhone (owner 2026-12-02: "make characters and everything that is engine heavy native … so it
// can be drawn on home processor"): the same as Android's StagePlugin / StageView / StageBendy / StageFlame (Java), line
// for line, drawn with Core Graphics on a see-through view over the web view. The page leaves an empty place for each
// character or flame (src/native/stage.ts) and hands over its pictures once (PNG at the phone's pixel size) and each move
// as a track of numbers (src/native/stageActor.ts `trackOf`). It never takes a touch.

// ---------- easing (StageEase.java)
struct StageEase {
    let ax, bx, cx, ay, by, cy: CGFloat
    init(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat) {
        let cx = 3 * x1, bx = 3 * (x2 - x1) - cx, cy = 3 * y1, by = 3 * (y2 - y1) - cy
        self.cx = cx; self.bx = bx; self.ax = 1 - cx - bx; self.cy = cy; self.by = by; self.ay = 1 - cy - by
    }
    func at(_ x: CGFloat) -> CGFloat {
        if x <= 0 || x >= 1 { return x }
        var t = x
        for _ in 0..<6 {
            let X = ((ax * t + bx) * t + cx) * t - x, d = (3 * ax * t + 2 * bx) * t + cx
            if abs(d) < 1e-6 { break }
            t -= X / d
        }
        t = max(0, min(1, t))
        return ((ay * t + by) * t + cy) * t
    }
    static let IN = StageEase(0.42, 0, 1, 1)
    static let SLIDE = StageEase(0.2, 0.9, 0.3, 1.15)
    static func clamp(_ v: CGFloat) -> CGFloat { v < 0 ? 0 : v > 1 ? 1 : v }
}

/// A colour from "#rrggbb" or "#aarrggbb" (stage.ts `argb`).
func stageColor(_ s: String?, _ def: UIColor) -> CGColor {
    guard var h = s, h.hasPrefix("#") else { return def.cgColor }
    h.removeFirst()
    guard let v = UInt64(h, radix: 16) else { return def.cgColor }
    let a: CGFloat, r: CGFloat, g: CGFloat, b: CGFloat
    if h.count == 8 { a = CGFloat((v >> 24) & 255) / 255; r = CGFloat((v >> 16) & 255) / 255; g = CGFloat((v >> 8) & 255) / 255; b = CGFloat(v & 255) / 255 }
    else if h.count == 6 { a = 1; r = CGFloat((v >> 16) & 255) / 255; g = CGFloat((v >> 8) & 255) / 255; b = CGFloat(v & 255) / 255 }
    else { return def.cgColor }
    return UIColor(red: r, green: g, blue: b, alpha: a).cgColor
}

func num(_ v: Any?, _ def: CGFloat = 0) -> CGFloat {
    if let n = v as? NSNumber { return CGFloat(truncating: n) }
    if let d = v as? Double { return CGFloat(d) }
    return def
}

/// Draws `im` over `r` in a context whose y runs down (a UIKit view, or a bitmap set up the same way).
func stageImage(_ c: CGContext, _ im: CGImage, _ r: CGRect) {
    c.saveGState()
    c.translateBy(x: r.minX, y: r.maxY)
    c.scaleBy(x: 1, y: -1)
    c.draw(im, in: CGRect(x: 0, y: 0, width: r.width, height: r.height))
    c.restoreGState()
}

// ---------- the pictures (src/native/stageBuild.ts)
final class StagePart { var bm: CGImage; var x, y, w, h: CGFloat
    init(bm: CGImage, x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat) { self.bm = bm; self.x = x; self.y = y; self.w = w; self.h = h }
    var rect: CGRect { CGRect(x: x, y: y, width: w, height: h) }
}
final class StageEyes { var whole, white, pupil, lid: StagePart?; var blink = true; var cx: CGFloat = 0, cy: CGFloat = 0, sx: CGFloat = 1, sy: CGFloat = 1 }

enum StageRead {
    /// A PNG decoded now (off the main thread), so the first frame that draws it does not.
    static func image(_ b64: String) -> CGImage? {
        guard let data = Data(base64Encoded: b64), let ui = UIImage(data: data), let cg = ui.cgImage else { return nil }
        let w = cg.width, h = cg.height
        guard let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
                                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return cg }
        ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
        return ctx.makeImage() ?? cg
    }
    static func part(_ o: [String: Any]?) -> StagePart? {
        guard let o = o, let png = o["png"] as? String, !png.isEmpty, let bm = image(png) else { return nil }
        return StagePart(bm: bm, x: num(o["x"]), y: num(o["y"]), w: num(o["w"]), h: num(o["h"]))
    }
    static func read(_ key: String, _ o: [String: Any]?) -> AnyObject? {
        if !key.hasPrefix("e|") { return part(o) }
        guard let o = o else { return nil }
        let e = StageEyes()
        e.whole = part(o["whole"] as? [String: Any]); e.white = part(o["white"] as? [String: Any])
        e.pupil = part(o["pupil"] as? [String: Any]); e.lid = part(o["lid"] as? [String: Any])
        e.blink = (o["blink"] as? Bool) ?? true
        if let c = o["c"] as? [Any], c.count > 1 { e.cx = num(c[0]); e.cy = num(c[1]) }
        if let s = o["s"] as? [Any], s.count > 1 { e.sx = num(s[0]); e.sy = num(s[1]) }
        return e
    }
}

// ---------- the moves (stageActor.ts `trackOf`)
final class StageTrack { var n = 1; var d: [CGFloat] = []; var faces: [String] = [""] }
/// Numbers per frame (stageActor.ts TRACK_F): the body's 28, then the whole character's move (tx, ty, rot, yaw, sc),
/// then where the pupils look up or down and the hem's flare, then each hand's depth and whether it goes over the head
/// onto the face.
let TRACK_F = 39
/// The numbers per frame before the whole character's move (an opening kept from an older version).
let TRACK_F0 = 28
/// The numbers per frame before the pupils' height and the hem (a track kept from an older version).
let TRACK_F1 = 33
/// The numbers per frame before the hands' depth and the hands on the face (a track kept from an older version).
let TRACK_F2 = 35
/// The whole character's move at rest (tx, ty, rot, yaw, sc), then the pupils' height and the hem's flare.
let TRACK_MOVE0: [CGFloat] = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
/// A turn round is drawn from STAGE_TURN_N pictures (bendy.ts TURN_N), 22.5 degrees apart.
let STAGE_TURN_N = 16
/// How far in front of the body a hand is carried while turned (bendy.ts HAND_Z).
let STAGE_HAND_Z: CGFloat = 10
func stageTurnIndex(_ yaw: CGFloat) -> Int { let i = Int((yaw / (360 / CGFloat(STAGE_TURN_N))).rounded()) % STAGE_TURN_N; return i < 0 ? i + STAGE_TURN_N : i }
/// A track's numbers laid out TRACK_F a frame (a track of TRACK_F0 numbers a frame gets the move at rest).
func stageTrackData<T>(_ d: [T], _ n: Int) -> [CGFloat] {
    var out = [CGFloat](repeating: 0, count: n * TRACK_F)
    let st = d.count == n * TRACK_F0 ? TRACK_F0 : d.count == n * TRACK_F1 ? TRACK_F1 : d.count == n * TRACK_F2 ? TRACK_F2 : TRACK_F
    for i in 0..<n {
        for j in 0..<TRACK_F {
            let k = i * st + j
            out[i * TRACK_F + j] = j < st && k < d.count ? num(d[k]) : j >= TRACK_F0 ? TRACK_MOVE0[j - TRACK_F0] : 0
        }
    }
    return out
}
let TRACK_NUL: CGFloat = 9999
let TRACK_SHAPES = ["fist", "open", "cup", "point", "thumb", "raise", "palm", "wave"]

struct StageWant {
    var lift: CGFloat = 0, sq: CGFloat = 1, bulge: CGFloat = 0, bend: CGFloat = 0, hip: CGFloat = 0, tilt: CGFloat = 0, dip: CGFloat = 0
    var snap: CGFloat = 1, arm: CGFloat = 1, wob: CGFloat = 1, lookX: CGFloat = 0, lookY: CGFloat = 0, flare: CGFloat = 0
    var hands: [CGPoint?] = [nil, nil], open = [false, false], at: [CGPoint?] = [nil, nil], el: [CGPoint?] = [nil, nil]
    var shape: [String?] = [nil, nil]
    /// Each hand's depth (arm lengths, + towards the viewer) and whether it goes over the head (bendy.ts hz, front).
    var hz: [CGFloat] = [0, 0], front = [false, false]
    var face = ""
    /// The whole character's move (bendy.ts Want tx, ty, rot, yaw, sc).
    var tx: CGFloat = 0, ty: CGFloat = 0, rot: CGFloat = 0, yaw: CGFloat = 0, sc: CGFloat = 1
    mutating func frame(_ t: StageTrack, _ i0: Int) {
        let i = max(0, min(t.n - 1, i0)), o = i * TRACK_F, d = t.d
        guard o + TRACK_F <= d.count else { self = StageWant(); return }
        lift = d[o]; sq = d[o + 1]; bulge = d[o + 2]; bend = d[o + 3]; hip = d[o + 4]; tilt = d[o + 5]; dip = d[o + 6]
        snap = d[o + 7]; arm = d[o + 8]; wob = d[o + 9]
        for j in 0..<2 {
            hands[j] = d[o + 10 + 2 * j] == TRACK_NUL ? nil : CGPoint(x: d[o + 10 + 2 * j], y: d[o + 11 + 2 * j])
            open[j] = d[o + 14 + j] != 0
            at[j] = d[o + 16 + 2 * j] == TRACK_NUL ? nil : CGPoint(x: d[o + 16 + 2 * j], y: d[o + 17 + 2 * j])
            el[j] = d[o + 20 + 2 * j] == TRACK_NUL ? nil : CGPoint(x: d[o + 20 + 2 * j], y: d[o + 21 + 2 * j])
            let s = Int(d[o + 24 + j])
            shape[j] = s >= 0 && s < TRACK_SHAPES.count ? TRACK_SHAPES[s] : nil
        }
        let fi = Int(d[o + 26])
        face = fi >= 0 && fi < t.faces.count ? t.faces[fi] : ""
        lookX = d[o + 27]
        tx = d[o + 28]; ty = d[o + 29]; rot = d[o + 30]; yaw = d[o + 31]; sc = d[o + 32]
        lookY = d[o + 33]; flare = d[o + 34]
        hz = [d[o + 35], d[o + 36]]; front = [d[o + 37] != 0, d[o + 38] != 0]
    }
    /// The move at `fr` frames in (a fraction): blended between the two frames either side, so the phone's frame times
    /// never fall on one frame twice and skip the next. What cannot be blended (a hand coming or going, its shape, the
    /// face) is the earlier frame's.
    mutating func frame(_ t: StageTrack, at fr: CGFloat) {
        let i = Int(fr.rounded(.down))
        frame(t, i)
        let u = fr - CGFloat(i)
        guard i >= 0, i + 1 < t.n, u >= 1e-3 else { return }
        let o = (i + 1) * TRACK_F, d = t.d
        guard o + TRACK_F <= d.count else { return }
        func mix(_ a: CGFloat, _ b: CGFloat) -> CGFloat { a + (b - a) * u }
        func turn(_ a: CGFloat, _ b: CGFloat) -> CGFloat { var e = b - a; e -= 360 * (e / 360).rounded(); return a + e * u }
        lift = mix(lift, d[o]); sq = mix(sq, d[o + 1]); bulge = mix(bulge, d[o + 2]); bend = mix(bend, d[o + 3])
        hip = mix(hip, d[o + 4]); tilt = mix(tilt, d[o + 5]); dip = mix(dip, d[o + 6])
        snap = mix(snap, d[o + 7]); arm = mix(arm, d[o + 8]); wob = mix(wob, d[o + 9])
        for j in 0..<2 {
            if let h = hands[j], d[o + 10 + 2 * j] != TRACK_NUL { hands[j] = CGPoint(x: mix(h.x, d[o + 10 + 2 * j]), y: mix(h.y, d[o + 11 + 2 * j])) }
            if let a = at[j], d[o + 16 + 2 * j] != TRACK_NUL { at[j] = CGPoint(x: mix(a.x, d[o + 16 + 2 * j]), y: mix(a.y, d[o + 17 + 2 * j])) }
            if let e = el[j], d[o + 20 + 2 * j] != TRACK_NUL { el[j] = CGPoint(x: mix(e.x, d[o + 20 + 2 * j]), y: mix(e.y, d[o + 21 + 2 * j])) }
        }
        lookX = mix(lookX, d[o + 27])
        tx = mix(tx, d[o + 28]); ty = mix(ty, d[o + 29]); rot = turn(rot, d[o + 30]); yaw = turn(yaw, d[o + 31])
        sc = mix(sc, d[o + 32]); lookY = mix(lookY, d[o + 33]); flare = mix(flare, d[o + 34])
        hz = [mix(hz[0], d[o + 35]), mix(hz[1], d[o + 36])]
    }
}

final class StageSpring {
    var x: CGFloat, v: CGFloat = 0, k: CGFloat, c: CGFloat
    init(_ x: CGFloat, _ k: CGFloat, _ c: CGFloat) { self.x = x; self.k = k; self.c = c }
    func step(_ target: CGFloat, _ dt: CGFloat) { v += (k * (target - x) - c * v) * dt; x += v * dt }
}

struct StageRig {
    var kid = false, cape = false
    var sh: [CGPoint] = [.zero, .zero], rest: [CGPoint] = [.zero, .zero]
    var len: CGFloat = 60, w: CGFloat = 20, ws: CGFloat = 24, r: CGFloat = 13
    var face: [CGFloat]? = nil
    var sleeve: CGColor = UIColor.white.cgColor, shade: CGColor = UIColor.lightGray.cgColor
    var skin: CGColor = UIColor.brown.cgColor, skinD: CGColor = UIColor(white: 0, alpha: 0.18).cgColor
    /// The anime finish (figure.ts setAnime): the sleeve's cel colour; the hand at rest drawn as figure.ts animeHand.
    var cel: CGColor? = nil
    init(_ o: [String: Any]) {
        kid = (o["kid"] as? Bool) ?? false; cape = (o["cape"] as? Bool) ?? false
        let pt = { (a: Any?) -> CGPoint in let v = a as? [Any] ?? []; return CGPoint(x: num(v.first), y: num(v.count > 1 ? v[1] : nil)) }
        let s = o["sh"] as? [Any] ?? [], r0 = o["rest"] as? [Any] ?? []
        for i in 0..<2 { sh[i] = pt(i < s.count ? s[i] : nil); rest[i] = pt(i < r0.count ? r0[i] : nil) }
        if let f = o["face"] as? [Any], f.count > 2 { face = [num(f[0]), num(f[1]), num(f[2])] }
        len = num(o["len"], 60); w = num(o["w"], 20); ws = num(o["ws"], 24); r = num(o["r"], 13)
        sleeve = stageColor(o["sleeve"] as? String, .white); shade = stageColor(o["shade"] as? String, .lightGray)
        skin = stageColor(o["skin"] as? String, .brown); skinD = stageColor(o["skinD"] as? String, UIColor(white: 0, alpha: 0.18))
        if let cs = o["cel"] as? String { cel = stageColor(cs, .lightGray) }
    }
}

// ---------- the bendy character (StageBendy.java, src/ui/bendy.ts)
final class StageBendy {
    private weak var stage: StageView?
    private let scope: String
    let R: StageRig
    private let bold: Bool
    private let free: [Bool]
    private let fk, fdamp, fbend, farms, fhead: CGFloat
    private let lift, sq, bulge, bend, hip, tilt, hx, hy, hs, dip, flare: StageSpring
    private var hands: [[StageSpring]] = []
    /// Each hand's depth (arm lengths) and whether it goes over the head onto the face, this frame (bendy.ts hzv, fr).
    private var hzv: [CGFloat] = [0, 0], fr = [false, false]
    private var elw: [StageSpring] = []
    private var elT: [CGPoint?] = [nil, nil]
    /// bendy.ts elE: the drawn elbow eased to a new pose's (a pose following another moved it in one frame).
    private var elE: [CGPoint?] = [nil, nil]
    private var shape: [String?] = [nil, nil]
    private var open = [false, false]
    private var ao: CGFloat = 0
    private var look = CGPoint.zero
    private let neck: CGPoint
    private var t: CGFloat
    private var face = ""
    private let headC: [CGFloat]?
    private var hL: [CGFloat] = [1, 0, 0, 1]
    private let BASE: CGFloat = 250
    private var cur: StageTrack?; private var curAt: Double = 0
    private var faceO: String?; private var faceTill: Double = 0
    private var w = StageWant()

    var x: CGFloat = 0, y: CGFloat = 0, wd: CGFloat = 0
    var placed = false
    private var slide: CGFloat = 0, slideAt: Double = 0, slideMs: CGFloat = 0, slideDelay: CGFloat = 0
    private var leaving = false, leaveDx: CGFloat = 0, leaveAt: Double = 0, leaveMs: CGFloat = 1
    private var readyAt: Double = 0, last: Double = 0
    /// Arrives at full strength (it comes in from off screen, a leap from below the edge: a fade would show it as a ghost).
    var pop = false
    private var alpha: CGFloat = 1
    private var M: [CGFloat] = [1, 0, 0, 1, 0, 0]
    /// The pivot of the whole character's move (bendy.ts PIVOT).
    private let PX: CGFloat = 100, PY: CGFloat = 160
    /// The whole character's move this frame (the gesture's own path, no spring).
    private var mtx: CGFloat = 0, mty: CGFloat = 0, mrot: CGFloat = 0, myaw: CGFloat = 0, msc: CGFloat = 1
    /// While turned: cos and sin of the turn drawn (the arms are carried round with it); `yon` false otherwise.
    private var yon = false, yc: CGFloat = 1, ys: CGFloat = 0
    /// Where each hand was last drawn while turned (its smear comes from how fast it went), and the frame's time step.
    private var ph: [CGPoint?] = [nil, nil]
    private var lastDt: CGFloat = 1 / 60
    /// the hands' last speed: a second drawing at the same moment (a held clock) keeps the smear
    private var pv: [CGPoint] = [.zero, .zero]
    private var sameNow = false
    /// The turned picture drawn last (its index): the frame it steps to the next one the hands jump with it (bendy.ts pti).
    private var pti = -1

    init(stage: StageView, scope: String, rig: StageRig, feel: [CGFloat], bold: Bool, hold: String, phase: CGFloat) {
        self.stage = stage; self.scope = scope + "|"; self.R = rig; self.bold = bold
        fk = feel[0]; fdamp = feel[1]; fbend = feel[2]; farms = feel[3]; fhead = feel[4]
        free = hold == "two" ? [false, false] : hold == "one" ? [true, false] : [true, true]
        t = phase
        let k = fk, c = fdamp
        dip = StageSpring(0, 200 * k, 15 * c)
        // The hem: soft and lightly damped, so it trails the body and swings past (bendy.ts flare).
        flare = StageSpring(0, 260, 9)
        elw = [StageSpring(0, 220, 26), StageSpring(0, 220, 26)]
        lift = StageSpring(0, 900 * k, 40 * c); sq = StageSpring(1, 520 * k, 15 * c); bulge = StageSpring(0, 420 * k, 14 * c)
        bend = StageSpring(0, 160 * k, 11 * c); hip = StageSpring(0, 200 * k, 12 * c); tilt = StageSpring(0, 140 * k, 10 * c)
        neck = CGPoint(x: 100, y: rig.kid ? 147.2 : 125)
        hx = StageSpring(neck.x, 380 * k, 15 * c); hy = StageSpring(neck.y, 380 * k, 15 * c); hs = StageSpring(1, 300 * k, 9 * c)
        hands = (0..<2).map { i in [StageSpring(rig.rest[i].x, 150 * k, 10.5 * c), StageSpring(rig.rest[i].y, 150 * k, 10.5 * c)] }
        if let f = rig.face { headC = [f[0] - neck.x, f[1] - neck.y, f[2]] } else { headC = nil }
    }

    private func lib(_ k: String) -> AnyObject? { stage?.lib[scope + k] }
    private func P(_ k: String) -> StagePart? { lib(k) as? StagePart }
    private func E(_ k: String) -> StageEyes? { lib(k) as? StageEyes }
    private func has(_ k: String) -> Bool { stage?.lib.keys.contains(scope + k) ?? false }
    private func rest() -> StagePart? { P("b|") }
    private func body() -> StagePart? { !free[0] && !free[1] ? nil : P(free[1] ? "b|wave" : "b|one") }
    private func ready() -> Bool { has("b|") && P("h|") != nil && has("e|") }

    func show(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ dx: CGFloat, _ delay: CGFloat, _ ms: CGFloat, _ now: Double) {
        self.x = x; self.y = y; self.wd = w; placed = true
        slide = dx; slideDelay = delay; slideMs = ms; slideAt = now
    }
    func move(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat) { if gMs > 0 { gtx = x; gty = y; gtw = w; return }; self.x = x; self.y = y; self.wd = w }
    /// Glides to a new place and size over `ms` (a screen whose character changes place, onboarding).
    func glide(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ ms: CGFloat, _ now: Double) {
        if !placed || ms <= 0 { gMs = 0; move(x, y, w); return }
        gx = self.x; gy = self.y; gw = self.wd; gtx = x; gty = y; gtw = w; gAt = now; gMs = ms
    }
    private var gx: CGFloat = 0, gy: CGFloat = 0, gw: CGFloat = 0, gtx: CGFloat = 0, gty: CGFloat = 0, gtw: CGFloat = 0, gMs: CGFloat = 0, gAt: Double = 0
    /// Where it may draw (its place's scrolling box, above the tab bar), nil for anywhere.
    var clip: CGRect?
    /// Pinned to the page (stageAuto.ts): x, y and `clip` are in the page's own points, StageView moves it with the
    /// page's scroll, and `vclip` (the stage's points) is the part of the window it may draw in.
    var doc = false
    var vclip: CGRect?
    /// Off while the page scrolls it, is under a sheet or off screen (the page shows its still picture then).
    var seen = true
    private var seenAt: Double = 0
    func see(_ on: Bool, _ now: Double) { if on && !seen { last = 0; seenAt = pop ? now - 160 : now }; seen = on }
    func hide(_ dx: CGFloat, _ ms: CGFloat, _ now: Double) { leaving = true; leaveDx = dx; leaveMs = max(1, ms); leaveAt = now }
    func gone(_ now: Double) -> Bool { leaving && CGFloat(now - leaveAt) >= leaveMs }
    func changed() { eyeCache.removeAll() }

    // —— inside the flame (powerUp.ts): lit in the flame's colours (its gradient map as a colour matrix, blended by k
    // over `ms`), and the flame's low base drawn again over the feet (`front`, box units), so it stands in the fire.
    private var fireM: [CGFloat]?, fireK0: CGFloat = 0, fireK1: CGFloat = 0, fireMs: CGFloat = 0, fireAt: Double = 0
    private var frontIm: CGImage?, frontR = CGRect.zero, frontOp0: CGFloat = 0, frontOp1: CGFloat = 0, frontMs: CGFloat = 0, frontAt: Double = 0
    private var fireCtx: CGContext?
    func fire(_ o: [String: Any], _ front: CGImage?, _ now: Double) {
        if let m = o["m"] as? [Any], m.count == 20 { fireM = m.map { num($0, 0) } }
        fireK0 = fireK(now); fireK1 = num(o["k"], 0); fireMs = num(o["ms"], 0); fireAt = now
        if let f = front {
            frontIm = f
            frontR = CGRect(x: num(o["fx"], 0), y: num(o["fy"], 0), width: num(o["fw"], 0), height: num(o["fh"], 0))
        }
        if o["fop"] != nil { frontOp0 = frontOp(now); frontOp1 = num(o["fop"], 0); frontMs = num(o["fms"], 0); frontAt = now }
    }
    private func fireK(_ now: Double) -> CGFloat {
        let p = fireMs > 0 ? StageEase.clamp(CGFloat(now - fireAt) / fireMs) : 1, q = 1 - p
        return fireK0 + (fireK1 - fireK0) * (1 - q * q * q)
    }
    private func frontOp(_ now: Double) -> CGFloat {
        let p = frontMs > 0 ? StageEase.clamp(CGFloat(now - frontAt) / frontMs) : 1
        return frontOp0 + (frontOp1 - frontOp0) * p
    }
    /** The character drawn into its own picture, then recoloured pixel by pixel (premultiplied: the offsets scale with
     *  alpha), then laid on the stage. Box units: B is the area it may cover. */
    private func paintLit(_ c: CGContext, _ k: CGFloat, _ m: [CGFloat]) {
        let B = CGRect(x: -60, y: -140, width: 320, height: 420)
        let sc = min(4, max(0.5, abs(c.ctm.a)))
        let pw = Int(ceil(B.width * sc)), ph = Int(ceil(B.height * sc))
        if fireCtx == nil || fireCtx!.width != pw || fireCtx!.height != ph {
            fireCtx = CGContext(data: nil, width: pw, height: ph, bitsPerComponent: 8, bytesPerRow: pw * 4, space: CGColorSpaceCreateDeviceRGB(),
                                bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)
        }
        guard let g = fireCtx, let data = g.data else { paint(c); return }
        g.saveGState()
        g.clear(CGRect(x: 0, y: 0, width: pw, height: ph))
        g.translateBy(x: 0, y: CGFloat(ph)); g.scaleBy(x: sc, y: -sc) // top-left origin, as the view's own context
        g.translateBy(x: -B.minX, y: -B.minY)
        paint(g)
        g.restoreGState()
        // M = k·A + (1 − k)·I, rows R G B (A untouched), in 1/256ths; the offset (0–255) scaled by alpha.
        var q = [Int32](repeating: 0, count: 15)
        for r in 0..<3 { for j in 0..<5 {
            let id: CGFloat = j == r ? 1 : 0
            let v = (k * m[r * 5 + j] + (1 - k) * (j < 4 ? id : 0)) / (j == 4 ? 255 : 1) // the offset as a share of alpha
            q[r * 5 + j] = Int32((v * 256).rounded())
        } }
        let px = data.bindMemory(to: UInt8.self, capacity: g.bytesPerRow * ph), row = g.bytesPerRow
        for y in 0..<ph {
            var o = y * row
            for _ in 0..<pw {
                let a = Int32(px[o + 3])
                if a != 0 {
                    let b = Int32(px[o]), gg = Int32(px[o + 1]), r = Int32(px[o + 2])
                    let nr = (q[0] * r + q[1] * gg + q[2] * b + q[4] * a) >> 8
                    let ng = (q[5] * r + q[6] * gg + q[7] * b + q[9] * a) >> 8
                    let nb = (q[10] * r + q[11] * gg + q[12] * b + q[14] * a) >> 8
                    px[o + 2] = UInt8(max(0, min(a, nr))); px[o + 1] = UInt8(max(0, min(a, ng))); px[o] = UInt8(max(0, min(a, nb)))
                }
                o += 4
            }
        }
        if let im = g.makeImage() { stageImage(c, im, B) }
    }

    func act(_ a: String, _ o: [String: Any], _ now: Double) {
        switch a {
        case "play":
            if let tr = lib("t|" + ((o["key"] as? String) ?? "")) as? StageTrack { cur = tr; curAt = now }
        case "face":
            let k = (o["key"] as? String) ?? ""
            if k.isEmpty { faceO = nil } else { faceO = k; faceTill = now + Double(num(o["ms"], 1600)) }
        case "stop": cur = nil
        default: break
        }
    }

    // The moment's wants (bendyStage.ts `want()`).
    private func want(_ now: Double) {
        if let c = cur {
            let fr = CGFloat((now - curAt) * 0.06) // frames of 1/60 s, with the fraction between two
            let i = Int(fr)
            // A move that ends off screen (a leap that drops back down) is held at its last frame while it fades out.
            if i >= c.n && leaving { w.frame(c, c.n - 1); return }
            if i >= c.n { cur = nil } else { w.frame(c, at: fr); return }
        }
        w = StageWant()
        let T = t, amp: CGFloat = bold ? 1 : 0.8, B: CGFloat = 3.2, tau = CGFloat.pi * 2
        w.sq = 1 + 0.016 * amp * sin(T * tau / B)
        w.bulge = 0.022 * amp * sin(T * tau / B)
        w.bend = 2 * amp * sin(T * tau / 4.6)
        w.tilt = -1.6 * sin(T * tau / 7.4 + 0.8)
    }
    private static let DART: [(CGFloat, CGFloat, CGFloat)] = [(0, 0, 0), (0.21, -4.5, 0), (0.33, 0, 0), (0.58, 4, -2.5), (0.66, 4.5, 0), (0.78, 0, 0), (0.92, -3, 1.5), (0.97, 0, 0)]

    // The body's curve: a point at height v (0 = the feet, 1 = the neck) and its width there.
    private var H: CGFloat { BASE - neck.y }
    private func bx(_ v: CGFloat) -> CGFloat { (bend.x * v * v + hip.x * sin(.pi * min(1, max(0, v)))) * fbend }
    private func wx(_ v: CGFloat) -> CGFloat { let sy = max(0.5, sq.x); return (1 / sqrt(sy)) * (1 + bulge.x * sin(.pi * min(1, max(0, v))) + flare.x * StageBendy.hemK(v)) }
    /// How much of the hem's flare a height of the body takes (bendy.ts hemK): all of it at the hem (0.12), easing in
    /// from the feet on the ground and gone by the waist.
    static func hemK(_ v: CGFloat) -> CGFloat {
        if v <= 0 || v >= 0.7 { return 0 }
        let f = max(0, (v - 0.12) / 0.58)
        return sin(.pi / 2 * min(1, v / 0.12)) * (1 - f) * (1 - f)
    }
    private func Y(_ v: CGFloat) -> CGFloat { BASE - lift.x - v * H * sq.x }
    private func at(_ x: CGFloat, _ y: CGFloat) -> CGPoint { let v = (BASE - y) / H; return CGPoint(x: 100 + (x - 100) * wx(v) + bx(v), y: Y(v)) }

    private func step(_ dt: CGFloat) {
        let n = max(1, Int(ceil(dt / (1 / 480)))), h = dt / CGFloat(n)
        for i in 0..<2 { elT[i] = free[i] ? w.el[i] : nil }
        for _ in 0..<n { tick(h) }
        t += dt; face = w.face; open = w.open
        mtx = w.tx; mty = w.ty; mrot = w.rot; myaw = w.yaw; msc = w.sc
        for i in 0..<2 { shape[i] = w.shape[i] ?? (w.open[i] ? "open" : nil) }
        if rest() != nil {
            // No cross-fade (bendy.ts): the rubber arms take over at once, and hand back only once home and still.
            var busy = false, home = true
            if body() == nil && (free[0] || free[1]) { ao = 0; return }
            for i in 0..<2 where free[i] {
                if w.at[i] != nil || w.hands[i] != nil { busy = true; break }
                let r = at(R.rest[i].x, R.rest[i].y), X = hands[i][0], Yy = hands[i][1]
                let d = hypot(X.x - r.x, Yy.x - r.y), sp = hypot(X.v, Yy.v)
                if d > R.r * 0.22 || sp > 40 { busy = true }
                if d > R.r * 0.05 || sp > 10 { home = false }
            }
            if busy { ao = 1 } else if home { ao = max(0, ao - dt / 0.18) }
        } else { ao = 1 }
    }
    private func tick(_ dt: CGFloat) {
        let snap = w.snap
        lift.x = w.lift
        let loose = [sq, bulge, bend, hip, tilt], c0 = loose.map { $0.c }
        if w.wob != 1 { for s in loose { s.c *= w.wob } }
        let k0 = sq.k, cq = sq.c
        sq.k = k0 * snap; if bold { sq.c = cq * sqrt(snap) }
        sq.step(w.sq, dt); sq.k = k0; sq.c = cq
        bulge.step(w.bulge, dt); bend.step(w.bend, dt); hip.step(w.hip, dt); tilt.step(w.tilt, dt); dip.step(w.dip, dt)
        flare.step(w.flare, dt)
        for i in 0..<2 {
            elw[i].step(elT[i] != nil ? 1 : 0, dt)
            if let T = elT[i] {
                if let E = elE[i], elw[i].x >= 0.02 {
                    let a = 1 - exp(-dt * 16)
                    elE[i] = CGPoint(x: E.x + (T.x - E.x) * a, y: E.y + (T.y - E.y) * a)
                } else { elE[i] = T }
            }
        }
        if w.wob != 1 { for (j, s) in loose.enumerated() { s.c = c0[j] } }
        let nk = at(100, neck.y)
        hx.step(nk.x, dt); hy.step(nk.y, dt); hs.step(sq.x, dt)
        let ox = hx.x - nk.x, oy = hy.x - nk.y, od = hypot(ox, oy), Mx = (bold ? 5 : 3.5) * fhead
        if od > Mx { hx.x = nk.x + ox / od * Mx; hy.x = nk.y + oy / od * Mx; hx.v *= 0.6; hy.v *= 0.6 }
        for i in 0..<2 {
            let ab: CGPoint? = free[i] ? w.at[i] : nil
            let S = at(R.sh[i].x, R.sh[i].y)
            let hw: CGPoint? = free[i] && ab == nil ? w.hands[i] : nil
            // A raised hand reaches further (the head is big against the arm): up beside the head (bendy.ts reachUp).
            let hy0 = hw?.y ?? 0
            let up: CGFloat = hw == nil || hy0 >= 0 ? 1 : R.kid ? 1.4 : 1 + 0.45 * min(1, max(0, (-hy0 - 0.4) / 0.5))
            let onFace = hw != nil && w.front[i]
            fr[i] = onFace; hzv[i] = hw != nil ? w.hz[i] : 0
            var T: CGPoint
            if let a = ab { T = at(a.x, a.y) }
            else if let h = hw { T = CGPoint(x: S.x + h.x * R.len, y: S.y + h.y * up * R.len) }
            else { T = at(R.rest[i].x, R.rest[i].y) }
            if hw != nil, headC != nil, !onFace {
                let c = faceAt(), ex = T.x - c.x, ey = T.y - c.y, ed = hypot(ex, ey) == 0 ? 1 : hypot(ex, ey)
                let m = c.r + R.r * (w.open[i] ? 1.55 : 1.15)
                if ed < m {
                    let sd: CGFloat = i == 1 ? 1 : -1
                    let ux = ex * sd > 0 ? ex / ed : sd * 0.7, uy = ex * sd > 0 ? ey / ed : -0.7
                    T = CGPoint(x: c.x + ux * m, y: c.y + uy * m)
                }
            }
            let X = hands[i][0], Yy = hands[i][1], hk = X.k, hc = X.c
            X.k = hk * w.arm; Yy.k = hk * w.arm
            X.c = hc * sqrt(w.arm) * (bold ? 1.15 : 1); Yy.c = X.c
            X.step(T.x, dt); Yy.step(T.y, dt)
            X.k = hk; Yy.k = hk; X.c = hc; Yy.c = hc
            if headC != nil && ab == nil && !onFace {
                let c = faceAt(), ex = X.x - c.x, ey = Yy.x - c.y, ed = hypot(ex, ey) == 0 ? 1 : hypot(ex, ey)
                let m = c.r + R.r * (w.open[i] ? 1.45 : 1.05)
                if ed < m && ey < c.r * 1.1 {
                    let ux = ex / ed, uy = ey / ed, vin = X.v * ux + Yy.v * uy
                    X.x = c.x + ux * m; Yy.x = c.y + uy * m
                    if vin < 0 { X.v -= vin * ux; Yy.v -= vin * uy }
                }
            }
            let floor = 250 - lift.x - R.r
            if Yy.x > floor { Yy.x = floor; if Yy.v > 0 { Yy.v *= -0.2 } }
        }
    }
    private func faceAt() -> (x: CGFloat, y: CGFloat, r: CGFloat) {
        let C = headC!, sc = max(hypot(hL[0], hL[1]), hypot(hL[2], hL[3]))
        return (hx.x + hL[0] * C[0] + hL[2] * C[1], hy.x + dip.x + hL[1] * C[0] + hL[3] * C[1], C[2] * sc)
    }

    /// The region it may draw in, in the stage's points (for redrawing only that).
    var bounds: CGRect {
        if !seen { return .null }
        let u = wd / 200
        let b = CGRect(x: x - 80 * u + min(0, slide), y: y - 120 * u, width: 360 * u + abs(slide) + abs(leaveDx), height: 400 * u)
        return clip.map { b.intersection($0) } ?? b
    }

    /// Draws this moment; true while it should keep being drawn.
    func draw(_ c: CGContext, _ now: Double) -> Bool {
        if !placed { return false }
        if gMs > 0 {
            let p = min(1, max(0, CGFloat(now - gAt) / gMs)), q = 1 - p, e = 1 - q * q * q * (1 - 1.6 * p)
            x = gx + (gtx - gx) * e; y = gy + (gty - gy) * e; wd = gw + (gtw - gw) * e
            if p >= 1 { gMs = 0; x = gtx; y = gty; wd = gtw }
        }
        if !seen { return leaving }
        if !ready() { return leaving }
        if readyAt == 0 { readyAt = pop ? now - 200 : now }
        var a = StageEase.clamp(CGFloat(now - readyAt) / 200), dx: CGFloat = 0
        if slideMs > 0 || slide != 0 {
            let p = slideMs > 0 ? StageEase.clamp((CGFloat(now - slideAt) - slideDelay) / slideMs) : 1
            let e = StageEase.SLIDE.at(p)
            dx = slide * (1 - e); a *= StageEase.clamp(e)
        }
        if seenAt != 0 { a *= StageEase.clamp(CGFloat(now - seenAt) / 160) }
        if leaving {
            let p = StageEase.clamp(CGFloat(now - leaveAt) / leaveMs)
            dx += leaveDx * StageEase.IN.at(p); a *= 1 - p
        }
        let dt = last != 0 ? min(0.05, max(0, CGFloat(now - last) / 1000)) : 1 / 60
        sameNow = last != 0 && now == last
        last = now; if !sameNow { lastDt = max(1 / 240, dt) }
        want(now)
        if faceO != nil && now > faceTill { faceO = nil }
        var f = !w.face.isEmpty ? w.face : (faceO ?? "")
        if !f.isEmpty && P("h|" + f) == nil { f = "" }
        w.face = f
        look = .zero
        if cur == nil && faceO == nil {
            let p = t.truncatingRemainder(dividingBy: 11.6) / 11.6
            for d in StageBendy.DART where p >= d.0 { look = CGPoint(x: d.1, y: d.2) }
        } else if cur != nil { look = CGPoint(x: w.lookX, y: w.lookY) }
        step(dt)
        if a <= 0 { return true }
        alpha = a
        c.saveGState()
        if let k = clip { c.clip(to: k) }
        let u = wd / 200
        c.translateBy(x: x + dx, y: y)
        c.scaleBy(x: u, y: u)
        shadow(c)
        let moved = mtx != 0 || mty != 0 || mrot != 0 || msc != 1
        if moved {
            c.saveGState()
            c.translateBy(x: mtx + PX, y: -mty + PY)
            if mrot != 0 { c.rotate(by: mrot * .pi / 180) }
            if msc != 1 { c.scaleBy(x: msc == 0 ? 0.001 : msc, y: msc == 0 ? 0.001 : msc) }
            c.translateBy(x: -PX, y: -PY)
        }
        let k = fireM != nil ? fireK(now) : 0
        if k > 0.002, let m = fireM { paintLit(c, k, m) } else { paint(c) }
        if moved { c.restoreGState() }
        let fo = frontIm != nil ? frontOp(now) : 0
        if fo > 0.002, let fi = frontIm {
            c.saveGState(); c.setAlpha(fo * alpha); stageImage(c, fi, frontR); c.restoreGState()
        }
        c.restoreGState()
        return true
    }

    /** The shadow on the ground, smaller while up (outside the flame's light, as the web's .sf-shadow). */
    private func shadow(_ c: CGContext) {
        // None while the character is still below its ground (a leap coming up from under the screen).
        let up = max(0, lift.x + mty), sk = max(0, 1 - up / 130)
        if mty <= -4 || sk <= 0 { return }
        c.saveGState()
        c.translateBy(x: 100 + mtx, y: 247.8); c.scaleBy(x: sk * wx(0) * msc, y: sk * msc)
        let rx: CGFloat = R.kid ? 46 : 56
        c.setFillColor(UIColor(white: 0, alpha: 0.16 * (1 - up / 100) * alpha).cgColor)
        c.fillEllipse(in: CGRect(x: -rx, y: -5.2, width: 2 * rx, height: 10.4))
        c.restoreGState()
    }

    /// The body's turned picture's pose (the arms that act are left off it, as the pose's body).
    private func turnPose() -> String { !free[0] ? "" : !free[1] ? "one" : "wave" }
    private func paint(_ c: CGContext) {
        let ti = stageTurnIndex(myaw)
        if ti != 0, let tb = P("b|" + turnPose() + "|y\(ti)"), let th = P("h|" + face + "|y\(ti)") ?? P("h||y\(ti)") {
            turnedPaint(c, tb, th, CGFloat(ti) * 2 * .pi / CGFloat(STAGE_TURN_N)); return
        }
        yon = false; ph = [nil, nil]; pti = -1
        let cape = R.cape, live = ao > 0 || rest() == nil
        // Handing back (the hands home and still): the resting picture whole, the rubber arms fading out over it
        // (bendy.ts): the resting picture is never drawn over a rubber arm.
        let rs = rest(), fading = rs != nil && ao < 1, full = alpha, armA = fading ? ao * alpha : alpha
        var arms: [Arm?] = [nil, nil]
        if live { for i in 0..<2 where free[i] { arms[i] = arm(i) } }
        var smear: [[CGFloat]?] = [nil, nil]
        if live && bold && !fading { for i in 0..<2 where arms[i] != nil { smear[i] = smearOf(i) } }
        // A sleeve lies behind the body while its hand is near home (as the drawn arms do at rest) and swings in front
        // of it as the hand moves away (bendy.ts `front`).
        alpha = armA
        if cape { for A in arms { if let A = A { hose(c, A, 1) } } }
        if !cape { for A in arms { if let A = A { hose(c, A, 0) } } }
        alpha = full
        warp(c, fading || !live ? rs : body(), 1)
        if !cape { for i in 0..<2 { if let A = arms[i] { let f = front(i); if f > 0.01 { alpha = armA * f; hose(c, A, 0) } } } }
        alpha = armA
        if !cape { for i in 0..<2 { if let A = arms[i], !fr[i] { hand(c, A, i) } } }
        alpha = full
        head(c)
        if let fore = P("f|") { let fa = free[1] ? 1 - ao : 1; if fa > 0.01 { warp(c, fore, fa) } }
        alpha = armA
        if cape { for A in arms { if let A = A { hose(c, A, 2) } } }
        for i in 0..<2 { if let m = smear[i], let A = arms[i] { streak(c, A.H, m) } }
        if cape { for i in 0..<2 { if let A = arms[i] { hand(c, A, i) } } }
        // A hand on the face (bendy.ts front): its sleeve and hand over the head.
        if !cape { for i in 0..<2 { if let A = arms[i], fr[i] { hose(c, A, 0); hand(c, A, i) } } }
        alpha = full
    }

    /// The character turned round (bendy.ts `turnedFigure`): the pictures drawn at that angle, the rubber arms carried
    /// round with it, the far arm behind the body, the near one in front; a hand going fast smears.
    private func turnedPaint(_ c: CGContext, _ body: StagePart, _ head: StagePart, _ psi: CGFloat) {
        yc = cos(psi); ys = sin(psi); yon = true
        let cape = R.cape
        let ti = Int((psi * CGFloat(STAGE_TURN_N) / (2 * .pi)).rounded())
        let stepped = ti != pti && !sameNow
        if !sameNow { pti = ti }
        var arms: [Arm?] = [nil, nil], z: [CGFloat] = [0, 0], sm: [[CGFloat]?] = [nil, nil]
        for i in 0..<2 where free[i] {
            let A = arm(i); arms[i] = A
            z[i] = -(R.sh[i].x - 100) * ys + 4 * yc
            if !sameNow || ph[i] == nil {
                let p0 = ph[i]
                pv[i] = p0 != nil && !stepped ? CGPoint(x: (A.H.x - p0!.x) / lastDt, y: (A.H.y - p0!.y) / lastDt) : .zero
                ph[i] = A.H
            }
            sm[i] = bold ? smearAt(A.H.x, A.H.y, pv[i].x, pv[i].y) : nil
        }
        for i in 0..<2 { if let A = arms[i], z[i] < 0 { hose(c, A, 0); hand(c, A, i) } }
        warp(c, body, 1)
        // A cape lies over the shoulders from every side (bendy.ts): the whole arm under it, the forearm and hand over it.
        nearArms(c, arms, z, sm, false, 0, !cape)
        self.head(c, head)
        if cape { nearArms(c, arms, z, sm, false, 2, true) }
        nearArms(c, arms, z, sm, true, 0, true)
    }
    /// A near hand raised above the shoulder is beside the head, nearer the viewer than the head: its arm goes over it
    /// (bendy.ts `above`); so does a hand meant to be on the face.
    private func above(_ i: Int, _ A: Arm) -> Bool { fr[i] || (abs(ys) > (yc < 0 ? 0.5 : 0.8) && A.H.y < A.S.y - 0.3 * R.len) }
    /// The near arms: those going over the head (`over`) or the rest.
    private func nearArms(_ c: CGContext, _ arms: [Arm?], _ z: [CGFloat], _ sm: [[CGFloat]?], _ over: Bool, _ part: Int, _ withHand: Bool) {
        for i in 0..<2 {
            guard let A = arms[i], z[i] >= 0, above(i, A) == over else { continue }
            hose(c, A, part)
            if !withHand { continue }
            if let m = sm[i] { streak(c, A.H, m) }
            hand(c, A, i)
        }
    }

    /// How far in front of the body a sleeve lies: 0 near home, 1 once the hand has moved a good way off.
    private func front(_ i: Int) -> CGFloat {
        let r = at(R.rest[i].x, R.rest[i].y)
        let q = min(1, max(0, (hypot(hands[i][0].x - r.x, hands[i][1].x - r.y) / R.len - 0.08) / 0.37))
        return q * q * (3 - 2 * q)
    }

    /// A picture of the body drawn along the body's curve, slice by slice (each its own width and shear).
    private func warp(_ c: CGContext, _ p: StagePart?, _ al: CGFloat) {
        guard let p = p else { return }
        let hw = p.w / 2
        var vr: CGFloat = 0
        let v0s = (BASE - p.y - p.h) / H, dv = p.h / H / 8
        var w0 = wx(v0s)
        for j in 0..<8 { let w1 = wx(v0s + dv * CGFloat(j + 1)); vr += abs(w1 - w0); w0 = w1 }
        let N = min(72, max(10, Int(ceil(hw * vr / 0.35))))
        c.saveGState()
        c.setAlpha(al * alpha)
        for i in 0..<N {
            let y1 = p.y + p.h * (1 - CGFloat(i) / CGFloat(N)), y0 = p.y + p.h * (1 - CGFloat(i + 1) / CGFloat(N))
            let v1 = (BASE - y1) / H, v0 = (BASE - y0) / H, vm = (v0 + v1) / 2
            let xb = 100 + bx(v1), Yb = Y(v1), xt = 100 + bx(v0), Yt = Y(v0)
            let a = wx(vm), cc = (xt - xb) / (y0 - y1), d = (Yt - Yb) / (y0 - y1)
            let ov: CGFloat = i < N - 1 ? 1.2 : 0
            c.saveGState()
            c.concatenate(CGAffineTransform(a: a, b: 0, c: cc, d: d, tx: xb - a * 100 - cc * y1, ty: Yb - d * y1))
            c.clip(to: CGRect(x: p.x - 1, y: y0 - ov, width: p.w + 2, height: y1 - y0 + ov))
            stageImage(c, p.bm, p.rect)
            c.restoreGState()
        }
        c.restoreGState()
    }

    /// `turned`: the head drawn turned round, its face already on it (no eyes or face over it).
    private func head(_ c: CGContext, _ turned: StagePart? = nil) {
        let f = face
        let h = turned ?? P("h|" + f) ?? P("h|"), e = turned != nil ? nil : E("e|" + f) ?? E("e|")
        let o = turned != nil ? nil : P("h|" + f) != nil ? P("o|" + f) : P("o|")
        let slope = 2 * bend.x * fbend / (H * sq.x)
        let ang = atan(slope) * 0.9 + tilt.x * fhead * .pi / 180
        let cl: CGFloat = R.cape ? 0.6 : 1
        let hsx = max(0.6, hs.x), k0 = 1 + (hsx - 1) * (bold ? 0.6 * cl : 0.45) * fhead, k = bold ? min(1.18, max(0.82, k0)) : k0
        let ca = cos(ang), sa = sin(ang), qx = 1 / sqrt(k)
        M = [ca * qx, sa * qx, -sa * k, ca * k, 0, 0]
        if bold {
            let vx = hx.v, vy = hy.v, sp = hypot(vx, vy), st = 1 + min(0.22 * cl, max(0, sp - 80) * 0.0009 * cl * fhead)
            if st > 1.002 {
                let ux = vx / sp, uy = vy / sp, q = 1 / sqrt(st), S0 = q + (st - q) * ux * ux, S1 = (st - q) * ux * uy, S3 = q + (st - q) * uy * uy
                let a = S0 * M[0] + S1 * M[1], b = S1 * M[0] + S3 * M[1], cc = S0 * M[2] + S1 * M[3], d = S1 * M[2] + S3 * M[3]
                M[0] = a; M[1] = b; M[2] = cc; M[3] = d
            }
        }
        M[4] = hx.x - M[0] * neck.x - M[2] * neck.y; M[5] = hy.x + dip.x - M[1] * neck.x - M[3] * neck.y
        hL = [M[0], M[1], M[2], M[3]]
        c.saveGState()
        c.setAlpha(alpha)
        if let h = h, R.cape { cape(c, h) }
        c.concatenate(CGAffineTransform(a: M[0], b: M[1], c: M[2], d: M[3], tx: M[4], ty: M[5]))
        if let h = h, !R.cape { stageImage(c, h.bm, h.rect) }
        if let e = e {
            let blink = f.isEmpty ? self.blink() : 1
            c.saveGState()
            let wow: CGFloat = f == "wow" ? 1.14 : 1
            let fe: CGFloat = bold ? min(1.15, max(0.8, 1 + (hsx - 1) * 0.4)) * wow : 1
            let fx: CGFloat = bold ? (f == "wow" ? 1.12 : 1) / sqrt(fe / wow) : 1
            if blink != 1 || fe != 1 { c.translateBy(x: e.cx, y: e.cy); c.scaleBy(x: fx, y: blink * fe); c.translateBy(x: -e.cx, y: -e.cy) }
            if let wh = e.whole { stageImage(c, wh.bm, wh.rect) } else if let m = eyes(e, f, look.x, look.y) { stageImage(c, m.bm, m.rect) }
            c.restoreGState()
        }
        if let o = o { stageImage(c, o.bm, o.rect) }
        c.restoreGState()
    }
    private func capeMap(_ x: CGFloat, _ y: CGFloat, _ ys: CGFloat, _ ye: CGFloat) -> CGPoint {
        let uu = min(1, max(0, (y - ys) / max(1, ye - ys))), ww = uu * uu * (3 - 2 * uu)
        let v = (BASE - y) / H, bw = 1 + (wx(v) - 1) * 0.4, bX = 100 + (x - 100) * bw + bx(v), bY = Y(v)
        let hxx = M[0] * x + M[2] * y + M[4], hyy = M[1] * x + M[3] * y + M[5]
        return CGPoint(x: hxx + (bX - hxx) * ww, y: hyy + (bY - hyy) * ww)
    }
    /// A head with a cape: above the chin it turns with the head; below, the cloth is pulled from the head's place to the
    /// body's, slice by slice, so it always lies on the shoulders however the body bends.
    private func cape(_ c: CGContext, _ h: StagePart) {
        let ys = max(h.y, neck.y - 8), ye = min(h.y + h.h, R.sh[0].y + 4), yb = h.y + h.h
        if ys > h.y {
            c.saveGState()
            c.concatenate(CGAffineTransform(a: M[0], b: M[1], c: M[2], d: M[3], tx: M[4], ty: M[5]))
            c.clip(to: CGRect(x: h.x - 1, y: h.y - 1, width: h.w + 2, height: ys - h.y + 1))
            stageImage(c, h.bm, h.rect)
            c.restoreGState()
        }
        let x0 = h.x, x1 = h.x + h.w, xc = (x0 + x1) / 2
        var vr: CGFloat = 0, w0 = capeMap(x1, ys, ys, ye).x - capeMap(x0, ys, ys, ye).x
        for j in 0..<8 { let yy = ys + (yb - ys) * CGFloat(j + 1) / 8, w1 = capeMap(x1, yy, ys, ye).x - capeMap(x0, yy, ys, ye).x; vr += abs(w1 - w0) / 2; w0 = w1 }
        let N = min(64, max(12, Int(ceil(vr / 0.35))))
        for i in 0..<N {
            let yt = ys + (yb - ys) * CGFloat(i) / CGFloat(N) - ((i > 0 || ys > h.y + 1.5) ? 1.2 : 0)
            let y2 = ys + (yb - ys) * CGFloat(i + 1) / CGFloat(N), ym = (yt + y2) / 2
            let A = capeMap(xc, yt, ys, ye), C = capeMap(xc, y2, ys, ye), Rl = capeMap(x0, ym, ys, ye), Rr = capeMap(x1, ym, ys, ye)
            let ax = (Rr.x - Rl.x) / (x1 - x0), ay = (Rr.y - Rl.y) / (x1 - x0), cx = (C.x - A.x) / (y2 - yt), cy = (C.y - A.y) / (y2 - yt)
            c.saveGState()
            c.concatenate(CGAffineTransform(a: ax, b: ay, c: cx, d: cy, tx: A.x - ax * xc - cx * yt, ty: A.y - ay * xc - cy * yt))
            c.clip(to: CGRect(x: x0 - 1, y: yt, width: h.w + 2, height: y2 - yt))
            stageImage(c, h.bm, h.rect)
            c.restoreGState()
        }
    }
    private func blink() -> CGFloat { let q = t.truncatingRemainder(dividingBy: 4.2) / 4.2; return q > 0.6 && q < 0.64 ? 0.12 + 0.88 * abs(q - 0.62) / 0.02 : 1 }

    // The whites, the pupils where they look (inside the whites) and the lids, put together once per look.
    private var eyeCache: [String: StagePart] = [:]
    private func eyes(_ e: StageEyes, _ fc: String, _ dx: CGFloat, _ dy: CGFloat) -> StagePart? {
        guard let W = e.white, let pu = e.pupil else { return nil }
        let id = "\(fc)|\(dx)|\(dy)"
        if let m = eyeCache[id] { return m }
        let L = e.lid
        let x0 = min(W.x, L?.x ?? W.x), y0 = min(W.y, L?.y ?? W.y)
        let x1 = max(W.x + W.w, L.map { $0.x + $0.w } ?? 0), y1 = max(W.y + W.h, L.map { $0.y + $0.h } ?? 0)
        let k = CGFloat(W.bm.width) / W.w
        let pw = max(1, Int(((x1 - x0) * k).rounded())), ph = max(1, Int(((y1 - y0) * k).rounded()))
        guard let g = CGContext(data: nil, width: pw, height: ph, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
                                bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return nil }
        g.translateBy(x: 0, y: CGFloat(ph)); g.scaleBy(x: 1, y: -1) // y down, as the view
        g.interpolationQuality = .high
        let r = { (p: StagePart, ox: CGFloat, oy: CGFloat) in CGRect(x: (p.x + ox - x0) * k, y: (p.y + oy - y0) * k, width: p.w * k, height: p.h * k) }
        stageImage(g, pu.bm, r(pu, dx * e.sx, dy * e.sy))
        g.setBlendMode(.destinationIn); stageImage(g, W.bm, r(W, 0, 0))
        g.setBlendMode(.destinationOver); stageImage(g, W.bm, r(W, 0, 0))
        g.setBlendMode(.normal)
        if let L = L { stageImage(g, L.bm, r(L, 0, 0)) }
        guard let im = g.makeImage() else { return nil }
        let m = StagePart(bm: im, x: x0, y: y0, w: x1 - x0, h: y1 - y0)
        if eyeCache.count > 40 { eyeCache.removeAll() }
        eyeCache[id] = m
        return m
    }

    // The arms: a soft hose from the shoulder (on the curve) to the hand, bowed outward and dragged behind.
    struct Arm { var S, C, W, H: CGPoint; var ang: CGFloat; var sd: CGFloat }
    private func smearOf(_ i: Int) -> [CGFloat]? { let X = hands[i][0], Yy = hands[i][1]; return smearAt(X.x, Yy.x, X.v, Yy.v) }
    /// A hand at (hX, hY) moving at (vx, vy) units a second: its smear, or nil.
    private func smearAt(_ hX: CGFloat, _ hY: CGFloat, _ vx: CGFloat, _ vy: CGFloat) -> [CGFloat]? {
        let sp = hypot(vx, vy), a = min(1, max(0, (sp - 520) / 480))
        if a <= 0 { return nil }
        let r = R.r, ux = vx / sp, uy = vy / sp
        var L = min(sp * 0.03, r * 1.7) * a
        if headC != nil {
            let c = faceAt(), m = c.r + r * 1.05
            for k in 1...8 {
                let d = L * CGFloat(k) / 8
                if hypot(hX - ux * d - c.x, hY - uy * d - c.y) < m { L = L * CGFloat(k - 1) / 8; break }
            }
        }
        if L < r * 0.25 { return nil }
        return [a, hX - ux * L, hY - uy * L, ux, uy]
    }
    private func streak(_ c: CGContext, _ H: CGPoint, _ m: [CGFloat]) {
        let r = R.r, nx = -m[4], ny = m[3], tt = r * (1 - 0.32 * m[0]), an = atan2(ny, nx)
        c.saveGState(); c.setAlpha(alpha)
        c.setFillColor(R.skin)
        c.beginPath()
        c.move(to: CGPoint(x: H.x + nx * r, y: H.y + ny * r)); c.addLine(to: CGPoint(x: m[1] + nx * tt, y: m[2] + ny * tt))
        c.addArc(center: CGPoint(x: m[1], y: m[2]), radius: tt, startAngle: an, endAngle: an + .pi, clockwise: false)
        c.addLine(to: CGPoint(x: H.x - nx * r, y: H.y - ny * r)); c.closePath()
        c.fillPath()
        c.restoreGState()
    }
    private func arm(_ i: Int) -> Arm {
        var sd: CGFloat = i == 1 ? 1 : -1
        var S = at(R.sh[i].x, R.sh[i].y)
        let X = hands[i][0], Yy = hands[i][1]
        var H = CGPoint(x: X.x, y: Yy.x)
        if yon {
            // Turned round (bendy.ts): the shoulder and the hand carried round the body, the hand a little in front of it,
            // the elbow bowing out from the side the shoulder now shows on (seen from the side: backwards).
            S.x = 100 + (S.x - 100) * yc; H.x = 100 + (H.x - 100) * yc + (STAGE_HAND_Z + hzv[i] * R.len) * ys
            let q = (R.sh[i].x - 100) * yc
            sd = abs(q) > 8 ? (q > 0 ? 1 : -1) : ys > 0 ? -1 : 1
        }
        let dx = H.x - S.x, dy = H.y - S.y, d = hypot(dx, dy) == 0 ? 1 : hypot(dx, dy)
        let L = R.len, a: CGFloat = d < L ? d * sqrt((L / d - 1) * 3 / 8) : 0
        var nx = -dy / d, ny = dx / d
        if nx * sd + ny * 0.25 < 0 { nx = -nx; ny = -ny }
        let vp = (X.v * nx + Yy.v * ny) * -0.03 * farms
        let bow = max(-26, min(30, 2 * a + 3 + vp))
        var C = CGPoint(x: S.x + dx / 2 + nx * bow, y: S.y + dy / 2 + ny * bow)
        let ew = elw[i].x
        if ew > 0.001, let eT = elE[i] ?? elT[i] {
            let E = at(eT.x, eT.y), cex = 2 * E.x - (S.x + H.x) / 2, cey = 2 * E.y - (S.y + H.y) / 2, k = min(1, ew)
            C.x += (cex - C.x) * k + nx * vp * 0.5 * k; C.y += (cey - C.y) * k + ny * vp * 0.5 * k
        }
        var cx = H.x - C.x, cy = H.y - C.y, cd = hypot(cx, cy) == 0 ? 1 : hypot(cx, cy)
        // bendy.ts: near the hand (or pointing back at the shoulder) the bend's direction swings, so the hand leans to
        // the shoulder-to-hand line (the cuff covered the fist for two frames of the 5 in a row's punch).
        let sx = H.x - S.x, sy = H.y - S.y, sdd = hypot(sx, sy) == 0 ? 1 : hypot(sx, sy)
        let dot = (cx * sx + cy * sy) / (cd * sdd)
        let lw = min(1, max(0, max((R.r * 1.6 - cd) / (R.r * 1.2), (0.25 - dot) / 0.5)))
        if lw > 0 {
            cx = cx / cd * (1 - lw) + sx / sdd * lw; cy = cy / cd * (1 - lw) + sy / sdd * lw
            cd = hypot(cx, cy) == 0 ? 1 : hypot(cx, cy)
        }
        let Wr = CGPoint(x: H.x - cx / cd * R.r * 0.55, y: H.y - cy / cd * R.r * 0.55)
        return Arm(S: S, C: C, W: Wr, H: H, ang: atan2(cy, cx), sd: sd)
    }
    /// part: 0 all, 1 the upper arm, 2 the forearm.
    private func hose(_ c: CGContext, _ A: Arm, _ part: Int) {
        var p0 = A.S, p1 = A.C, p2 = A.W
        if part != 0 {
            let m = CGPoint(x: (p0.x + 2 * p1.x + p2.x) / 4, y: (p0.y + 2 * p1.y + p2.y) / 4)
            if part == 1 { p1 = CGPoint(x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2); p2 = m }
            else { p0 = m; p1 = CGPoint(x: (A.C.x + A.W.x) / 2, y: (A.C.y + A.W.y) / 2) }
        }
        c.saveGState(); c.setAlpha(alpha)
        c.setLineCap(part == 2 ? .butt : .round); c.setLineJoin(.round)
        // A forearm over a cape: square at the elbow, round at the wrist (the hand is cut where a round sleeve end lies
        // over it, animeHand: a square end there left a hole in the hand).
        let end = { (col: CGColor, wd: CGFloat, q: CGPoint) in
            if part == 2 { c.setFillColor(col); c.fillEllipse(in: CGRect(x: q.x - wd / 2, y: q.y - wd / 2, width: wd, height: wd)) }
        }
        for (col, wd) in [(R.shade, R.ws), (R.cel ?? R.sleeve, R.w)] {
            c.beginPath(); c.move(to: p0); c.addQuadCurve(to: p2, control: p1)
            c.setStrokeColor(col); c.setLineWidth(wd); c.strokePath(); end(col, wd, p2)
        }
        if R.cel != nil {
            // Anime (figure.ts arm5): the lit cloth narrower and laid 3.5 units towards the light over the cel colour, so
            // the underside shows as a hard step. A forearm's square end over a cape stays where it is.
            let o = -3.5 * (R.r / 25), q0 = part == 2 ? 0 : o
            c.beginPath(); c.move(to: CGPoint(x: p0.x + q0, y: p0.y + q0))
            c.addQuadCurve(to: CGPoint(x: p2.x + o, y: p2.y + o), control: CGPoint(x: p1.x + o, y: p1.y + o))
            c.setStrokeColor(R.sleeve); c.setLineWidth(R.w * 31 / 38); c.strokePath()
            end(R.sleeve, R.w * 31 / 38, CGPoint(x: p2.x + o, y: p2.y + o))
        }
        c.restoreGState()
    }
    /// bendy.ts openHand: the open hand's fingers (index to little: where they start across the palm, angle, length).
    private static let OH_Y: [CGFloat] = [11, 3.6, -3.8, -11], OH_A: [CGFloat] = [15, 5, -6, -18], OH_L: [CGFloat] = [26, 30, 28, 21]
    /// hands.ts openHandSpec: a palm, four fingers fanned a little and the thumb lower on the side towards the body.
    private func openHand(_ c: CGContext, _ x: CGFloat, _ y: CGFloat, _ ang: CGFloat, _ sd: CGFloat, _ spread: CGFloat) {
        let k = R.r / 25, t: CGFloat = sd < 0 ? -1 : 1, th = 58 * t * .pi / 180
        var sil: [[CGFloat]] = [[0, 2, 0, 19, 21], [1, -2, 15 * t, -2 + cos(th) * 21, 15 * t + sin(th) * 21, 12.5]]
        for j in 0..<4 {
            let a = StageBendy.OH_A[j] * t * spread * .pi / 180, y0 = StageBendy.OH_Y[j] * t, L = StageBendy.OH_L[j]
            sil.append([1, 13, y0, 13 + cos(a) * L, y0 + sin(a) * L, 11.5])
        }
        c.saveGState(); defer { c.restoreGState() }
        c.translateBy(x: x, y: y); c.rotate(by: ang); c.scaleBy(x: k, y: k)
        handSpec(c, sil, [], [], -1.4, 1.6 * t)
    }
    /// hands.ts handCanvas: the outline once in the skin's shade, then in the skin moved by (sx, sy); the parts lying on
    /// the hand the same way; then the creases in the shade. A shape: [0, cx, cy, rx, ry] an ellipse, [1, x0, y0, x1, y1, w]
    /// a stroke with round ends, [2, x, y, w, h, r] a rounded box. Hand units, in the frame the caller set.
    private func handSpec(_ c: CGContext, _ sil: [[CGFloat]], _ inner: [[CGFloat]], _ lines: [[CGFloat]], _ sx: CGFloat, _ sy: CGFloat) {
        c.setLineCap(.round)
        for ps in [sil, inner] where !ps.isEmpty {
            for pass in 0..<2 {
                let col = pass == 0 ? R.skinD : R.skin, dx: CGFloat = pass == 0 ? 0 : sx, dy: CGFloat = pass == 0 ? 0 : sy
                c.setFillColor(col); c.setStrokeColor(col)
                for q in ps {
                    if q[0] == 0 { c.fillEllipse(in: CGRect(x: q[1] - q[3] + dx, y: q[2] - q[4] + dy, width: 2 * q[3], height: 2 * q[4])) }
                    else if q[0] == 1 { c.setLineWidth(q[5]); c.beginPath(); c.move(to: CGPoint(x: q[1] + dx, y: q[2] + dy)); c.addLine(to: CGPoint(x: q[3] + dx, y: q[4] + dy)); c.strokePath() }
                    else { c.addPath(CGPath(roundedRect: CGRect(x: q[1] + dx, y: q[2] + dy, width: q[3], height: q[4]), cornerWidth: q[5], cornerHeight: q[5], transform: nil)); c.fillPath() }
                }
            }
        }
        c.setStrokeColor(R.skinD); c.setLineWidth(2.6)
        for l in lines { c.beginPath(); c.move(to: CGPoint(x: l[0] + sx, y: l[1] + sy)); c.addLine(to: CGPoint(x: l[2] + sx, y: l[3] + sy)); c.strokePath() }
        c.setFillColor(R.skin)
    }
    private func hand(_ c: CGContext, _ A: Arm, _ i: Int) {
        let x = A.H.x, y = A.H.y, sh = shape[i]
        c.saveGState(); c.setAlpha(alpha)
        c.setFillColor(R.skin); c.setStrokeColor(R.skin)
        defer { c.restoreGState() }
        if let s = sh, s != "open", s != "fist", s != "wave" { drawnHand(c, x, y, A.ang, A.sd, s); return }
        if sh == "open" || sh == "wave" || (sh == nil && open[i]) { openHand(c, x, y, A.ang, A.sd, sh == "wave" ? 1.15 : 1) }
        else if R.cel != nil { animeHand(c, x, y, A.ang, A.sd) }
        else { c.fillEllipse(in: CGRect(x: x - R.r, y: y - R.r, width: 2 * R.r, height: 2 * R.r)) }
    }
    /// figure.ts `animeHand` (bendy.ts animeHand): the palm along the forearm with the fingers together (two creases part
    /// them), the thumb towards the body (or the head, raised), its underside a hard step darker; hand units, x along the
    /// forearm. Drawn over the sleeve, so the sleeve's end is left out of it, as in the drawing where the sleeve lies over it.
    private func animeHand(_ c: CGContext, _ x: CGFloat, _ y: CGFloat, _ ang: CGFloat, _ sd: CGFloat) {
        let k = R.r / 25, sn = sin(ang), wx: CGFloat = -0.55 * 25, hw = R.ws / 2 / k
        var t: CGFloat = abs(sn) > 0.3 ? (sd * sn > 0 ? 1 : sd * sn < 0 ? -1 : 0) : (cos(ang) < 0 ? 1 : cos(ang) > 0 ? -1 : 0)
        if t == 0 { t = 1 }
        let P = { (a: CGFloat, b: CGFloat) in CGPoint(x: a, y: b) }
        c.saveGState(); defer { c.restoreGState() }
        c.translateBy(x: x, y: y); c.rotate(by: ang); c.scaleBy(x: k, y: k)
        c.beginPath(); c.addRect(CGRect(x: -60, y: -60, width: 120, height: 120))
        c.move(to: P(-40, -hw)); c.addLine(to: P(wx, -hw)); c.addArc(center: P(wx, 0), radius: hw, startAngle: -.pi / 2, endAngle: .pi / 2, clockwise: false)
        c.addLine(to: P(-40, hw)); c.closePath()
        c.clip(using: .evenOdd)
        let palm = CGMutablePath()
        palm.move(to: P(-15, -15)); palm.addQuadCurve(to: P(-7, -19.5), control: P(-15, -19)); palm.addLine(to: P(7, -20))
        palm.addQuadCurve(to: P(25, 0), control: P(25, -20)); palm.addQuadCurve(to: P(7, 20), control: P(25, 20)); palm.addLine(to: P(-7, 19.5))
        palm.addQuadCurve(to: P(-15, 15), control: P(-15, 19)); palm.closeSubpath()
        c.setFillColor(R.skin); c.addPath(palm); c.fillPath()
        c.saveGState(); c.addPath(palm); c.clip()
        c.beginPath(); c.move(to: P(-30, t * 10)); c.addQuadCurve(to: P(40, t * 7), control: P(6, t * 15)); c.addLine(to: P(40, t * 40)); c.addLine(to: P(-30, t * 40)); c.closePath()
        c.setFillColor(R.skinD); c.fillPath()
        c.restoreGState()
        c.setStrokeColor(R.skinD); c.setLineWidth(2.6); c.setLineCap(.round)
        for (yy, x0) in [(-t * 6.5, CGFloat(14)), (t * 1, CGFloat(15)), (t * 8.5, CGFloat(16))] { c.beginPath(); c.move(to: P(x0, yy)); c.addLine(to: P(22, yy)); c.strokePath() }
        c.beginPath(); c.move(to: P(-9, -t * 13)); c.addQuadCurve(to: P(9, -t * 24), control: P(-2, -t * 26)); c.addQuadCurve(to: P(12, -t * 17), control: P(15, -t * 22.5))
        c.addQuadCurve(to: P(1, -t * 9), control: P(6, -t * 13)); c.closePath(); c.setFillColor(R.skin); c.fillPath()
        c.beginPath(); c.move(to: P(-1, -t * 11)); c.addQuadCurve(to: P(10, -t * 16.5), control: P(5, -t * 15.5)); c.strokePath()
    }
    private func cap(_ c: CGContext, _ a: CGPoint, _ b: CGPoint, _ w: CGFloat, _ k: CGFloat) {
        c.setLineCap(.round); c.setStrokeColor(R.skin); c.setLineWidth(w * k)
        c.beginPath(); c.move(to: a); c.addLine(to: b); c.strokePath()
    }
    private func drawnHand(_ c: CGContext, _ x: CGFloat, _ y: CGFloat, _ ang: CGFloat, _ sd: CGFloat, _ sh: String) {
        let k = R.r / 25, ux = cos(ang), uy = sin(ang)
        c.saveGState()
        defer { c.restoreGState() }
        switch sh {
        case "cup":
            c.translateBy(x: x, y: y); c.rotate(by: sd * 8 * .pi / 180); c.scaleBy(x: k, y: k)
            c.beginPath(); c.move(to: CGPoint(x: -23, y: -9)); c.addQuadCurve(to: CGPoint(x: -19, y: -13), control: CGPoint(x: -23, y: -13))
            c.addLine(to: CGPoint(x: 19, y: -13)); c.addQuadCurve(to: CGPoint(x: 23, y: -9), control: CGPoint(x: 23, y: -13))
            c.addQuadCurve(to: CGPoint(x: 0, y: 15), control: CGPoint(x: 23, y: 15)); c.addQuadCurve(to: CGPoint(x: -23, y: -9), control: CGPoint(x: -23, y: 15))
            c.closePath(); c.fillPath()
        case "palm":
            c.translateBy(x: x, y: y - 6 * k); c.rotate(by: -sd * 10 * .pi / 180); c.scaleBy(x: k, y: k)
            c.addPath(CGPath(roundedRect: CGRect(x: -31, y: -10, width: 62, height: 20), cornerWidth: 10, cornerHeight: 10, transform: nil)); c.fillPath()
        case "thumb":
            // hands.ts thumbSpec: upright, three creases for the four curled fingers.
            let i: CGFloat = sd < 0 ? 1 : -1
            c.translateBy(x: x, y: y); c.scaleBy(x: k, y: k)
            handSpec(c, [[2, -23, -17, 46, 40, 16], [1, i * 11, -8, i * 8, -45, 17]], [],
                     [[-i * 20, -4, i * 4, -4], [-i * 20, 5, i * 4, 5], [-i * 20, 14, i * 4, 14]], -1.5, -1.7)
        case "point":
            // hands.ts pointSpec: a fist, the index out on the side that is up, the thumb tucked across.
            let top: CGFloat = ux * sd < 0 ? 1 : -1, t: CGFloat = sd * top < 0 ? -1 : 1
            c.translateBy(x: x, y: y); c.rotate(by: ang); c.scaleBy(x: k, y: k)
            handSpec(c, [[0, 3, 0, 20, 21], [1, 6, 10 * t, 44, 10 * t, 14.5]], [[1, -6, 15 * t, 11, 2 * t, 11.5]],
                     [[13, 2.5 * t, 21, 2.5 * t], [14, -5 * t, 22, -5 * t], [13, -12.5 * t, 20, -12.5 * t]], -1.4, 1.6 * t)
        case "raise":
            let tx = -sd * 0.94, ty: CGFloat = -0.34
            cap(c, CGPoint(x: x - ux * 6 * k, y: y - uy * 6 * k), CGPoint(x: x + ux * 20 * k, y: y + uy * 20 * k), 31, k)
            let b = CGPoint(x: x - ux * 4 * k, y: y - uy * 4 * k)
            cap(c, b, CGPoint(x: b.x + tx * 17 * k, y: b.y + ty * 17 * k), 13, k)
        default:
            c.fillEllipse(in: CGRect(x: x - R.r, y: y - R.r, width: 2 * R.r, height: 2 * R.r))
        }
    }
}

// ---------- the streak moment's flame (StageFlame.java, src/ui/streakMoment.ts + flatFireCore.ts)
final class StageFlame {
    static let MELT: CGFloat = 520, CHARGE: CGFloat = 820, LAUNCH: CGFloat = 1080, LAND: CGFloat = 1900, SHOOT: CGFloat = 1960, SETTLE: CGFloat = 2180
    struct Shape { var w, h, lean, bump, sq: CGFloat }
    struct Look { var rim, top, bottom, inTop, inBottom, core: CGColor }
    final class Bit { var x: CGFloat = 0, y: CGFloat = 0, vx: CGFloat = 0, vy: CGFloat = 0, r: CGFloat = 0, life: CGFloat = 0, max: CGFloat = 0; var comma = false }
    static let REST = Shape(w: 66, h: 170, lean: 9, bump: 52, sq: 1), PUDDLE = Shape(w: 84, h: 88, lean: 0, bump: 0, sq: 0.42)
    static let TAU = CGFloat.pi * 2

    let fire, grey: Look
    let face: Bool
    var x: CGFloat = 0, y: CGFloat = 0, w: CGFloat = 0, h: CGFloat = 0
    private let born: Double
    private var t0: Double, offAt: Double = 0, offMs: CGFloat = 1, off = false, lastNow: Double = 0, prevTt: CGFloat = -1
    private var bits: [Bit] = []
    private var trail: [CGPoint] = []
    private var al: CGFloat = 1

    init(fire: Look, grey: Look, face: Bool, now: Double) { self.fire = fire; self.grey = grey; self.face = face; t0 = now; born = now }
    func at(_ t: CGFloat, _ now: Double) { t0 = now - Double(t); prevTt = t; trail.removeAll() }
    func setOff(_ ms: CGFloat, _ now: Double) { off = true; offMs = max(1, ms); offAt = now }
    func gone(_ now: Double) -> Bool { off && CGFloat(now - offAt) >= offMs }
    var bounds: CGRect { CGRect(x: x - w, y: y - h, width: 3 * w, height: 2.2 * h) }

    private static func clamp(_ v: CGFloat) -> CGFloat { StageEase.clamp(v) }
    private static func ease(_ v: CGFloat) -> CGFloat { let q = 1 - clamp(v); return 1 - q * q * q }
    private static func easeIn(_ v: CGFloat) -> CGFloat { let q = clamp(v); return q * q }
    private static func lerp(_ a: CGFloat, _ b: CGFloat, _ t: CGFloat) -> CGFloat { a + (b - a) * t }
    private static func mix(_ a: Shape, _ b: Shape, _ t: CGFloat) -> Shape { Shape(w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t), lean: lerp(a.lean, b.lean, t), bump: lerp(a.bump, b.bump, t), sq: lerp(a.sq, b.sq, t)) }
    private static func spring(_ from: CGFloat, _ to: CGFloat, _ s: CGFloat, _ f: CGFloat, _ damp: CGFloat) -> CGFloat { to + (from - to) * exp(-damp * s) * cos(TAU * f * s) }

    private func headAt(_ tt: CGFloat) -> (CGFloat, CGFloat, CGFloat) {
        let S = StageFlame.self
        let u = S.clamp((tt - S.LAUNCH) / (S.LAND - S.LAUNCH))
        let up = u < 0.55 ? S.ease(u / 0.55) : 1 - S.easeIn((u - 0.55) / 0.45)
        let swirl = sin(u * S.TAU * 1.6) * 74 * sin(.pi * min(1, u * 1.3))
        return (swirl, -40 - 270 * up, u)
    }

    func draw(_ c: CGContext, _ now: Double) -> Bool {
        let S = StageFlame.self
        let tt = CGFloat(now - t0)
        let dt: CGFloat = lastNow == 0 ? 0 : min(0.05, CGFloat(now - lastNow) / 1000)
        lastNow = now
        al = S.clamp(CGFloat(now - born) / 300) * (off ? 1 - S.clamp(CGFloat(now - offAt) / offMs) : 1)
        let k = min(w / 300, h / 400)
        c.saveGState()
        c.translateBy(x: x + w / 2, y: y + h - 12 * k)
        c.scaleBy(x: k, y: k)
        var s: Shape, lit: CGFloat = 1, show = true
        if tt < S.MELT { s = S.REST; lit = 0 }
        else if tt < S.CHARGE { s = S.mix(S.REST, S.PUDDLE, S.easeIn((tt - S.MELT) / (S.CHARGE - S.MELT))); lit = 0 }
        else if tt < S.LAUNCH {
            let q = (tt - S.CHARGE) / (S.LAUNCH - S.CHARGE), sn = sin(q * .pi)
            s = Shape(w: S.PUDDLE.w * (1 + 0.08 * sn), h: S.PUDDLE.h, lean: S.PUDDLE.lean, bump: S.PUDDLE.bump, sq: S.PUDDLE.sq * (1 - 0.18 * sn))
            lit = S.ease(q * 1.4)
        } else if tt < S.LAND { s = S.PUDDLE; show = false }
        else if tt < S.SHOOT { s = Shape(w: 96, h: 80, lean: 0, bump: 0, sq: S.lerp(0.3, 0.5, (tt - S.LAND) / (S.SHOOT - S.LAND))) }
        else if tt < S.SETTLE {
            let q = S.ease((tt - S.SHOOT) / (S.SETTLE - S.SHOOT))
            s = Shape(w: S.lerp(96, 50, q), h: S.lerp(40, 330, q), lean: S.lerp(0, -8, q), bump: S.lerp(0, 90, q), sq: S.lerp(0.5, 1, q))
        } else {
            let sec = (tt - S.SETTLE) / 1000
            let fl = sin(tt / 210) * 0.035 + sin(tt / 83) * 0.015
            s = Shape(w: S.spring(50, S.REST.w, sec, 2.2, 4.4), h: S.spring(330, S.REST.h, sec, 2.4, 4) * (1 + fl),
                      lean: S.spring(-8, S.REST.lean, sec, 1.6, 3) + sin(tt / 340) * 5,
                      bump: S.spring(90, S.REST.bump, sec, 2.8, 4) * (1 + sin(tt / 170 + 1) * 0.08), sq: 1)
        }
        let leaping = tt >= S.LAUNCH && tt < S.LAND
        let gw = (show ? s.w : 44) * (leaping ? 0.6 + 0.4 * abs(headAt(tt).2 * 2 - 1) : 1)
        c.setFillColor(tt < S.CHARGE ? UIColor(white: 0, alpha: 0.1 * al).cgColor : fire.bottom.copy(alpha: 0.3 * al) ?? fire.bottom)
        c.fillEllipse(in: CGRect(x: -gw * 1.2, y: -6, width: gw * 2.4, height: 20))
        if tt >= S.LAND && tt < S.LAND + 600 {
            let q = (tt - S.LAND) / 600, e = S.ease(q), rx = 50 + 140 * e, ry = 40 + 130 * e
            c.saveGState()
            c.setStrokeColor(fire.inBottom.copy(alpha: (1 - q) * al) ?? fire.inBottom); c.setLineWidth(16 * (1 - q) + 2)
            let p = CGMutablePath()
            p.addArc(center: .zero, radius: 1, startAngle: .pi, endAngle: 2 * .pi, clockwise: false,
                     transform: CGAffineTransform(translationX: 0, y: -10).scaledBy(x: rx, y: ry))
            c.addPath(p); c.strokePath()
            c.restoreGState()
        }
        if show {
            drawFire(c, 0, 0, s, grey, 1, 1)
            if lit > 0 { drawFire(c, 0, 0, s, fire, 1, lit) }
            if face && tt > S.SETTLE + 150 { drawFace(c, s, tt, S.clamp((tt - S.SETTLE - 150) / 250)) }
        }
        if tt >= S.LAUNCH && tt < S.LAND + 40 {
            let hd = headAt(tt)
            trail.append(CGPoint(x: hd.0, y: hd.1))
            if trail.count > 16 { trail.removeFirst() }
            ribbon(c, trail, 9, fire.inBottom)
            let ph = tt / 70, n = CGFloat(trail.count)
            let twin = trail.enumerated().map { (i, q) in CGPoint(x: q.x + cos(ph - CGFloat(i) * 0.5) * 40 * (CGFloat(i) / n), y: q.y + sin(ph - CGFloat(i) * 0.5) * 14) }
            ribbon(c, twin, 4, fire.inBottom)
            var ang: CGFloat = 0
            if trail.count > 2 { let q = trail[trail.count - 3]; ang = atan2(hd.0 - q.x, -(hd.1 - q.y)) }
            c.saveGState(); c.translateBy(x: hd.0, y: hd.1 + 18); c.rotate(by: ang * 0.35)
            drawFire(c, 0, 0, Shape(w: 15, h: 44, lean: 3, bump: 12, sq: 1), fire, 1, 1)
            c.restoreGState()
            if CGFloat.random(in: 0..<1) < dt * 22 { addBit(hd.0, hd.1, (CGFloat.random(in: 0..<1) - 0.5) * 200, (CGFloat.random(in: 0..<1) - 0.3) * 160, 4 + CGFloat.random(in: 0..<4), 0.5, true) }
        } else { trail.removeAll() }
        if prevTt < S.LAUNCH && tt >= S.LAUNCH { fling(0, -20, 6, 260, false) }
        if prevTt < S.LAND && tt >= S.LAND { fling(0, -6, 14, 420, true) }
        prevTt = tt
        if tt > S.SETTLE && CGFloat.random(in: 0..<1) < dt * 4 {
            addBit((CGFloat.random(in: 0..<1) - 0.5) * 40, -S.REST.h * 0.8, (CGFloat.random(in: 0..<1) - 0.5) * 30, -60 - CGFloat.random(in: 0..<50), 3 + CGFloat.random(in: 0..<2.5), 1.2, false)
        }
        bits = bits.filter { b in
            b.life += dt
            if b.life >= b.max { return false }
            b.vx *= 1 - 2 * dt; b.vy = b.vy * (1 - 2 * dt) + (b.comma ? 380 : -10) * dt
            b.x += b.vx * dt; b.y += b.vy * dt
            let f = b.life / b.max, r = b.r * (f < 0.2 ? 0.5 + f * 2.5 : 1 - (f - 0.2) / 0.8)
            let rr = b.comma ? max(0.1, r) * 0.75 : r * 0.8
            c.setFillColor(fire.inBottom.copy(alpha: (b.comma ? 1 : 1 - f) * al) ?? fire.inBottom)
            c.fillEllipse(in: CGRect(x: b.x - rr, y: b.y - rr, width: 2 * rr, height: 2 * rr))
            return true
        }
        c.restoreGState()
        return true
    }
    private func addBit(_ x: CGFloat, _ y: CGFloat, _ vx: CGFloat, _ vy: CGFloat, _ r: CGFloat, _ max: CGFloat, _ comma: Bool) {
        let b = Bit(); b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.r = r; b.max = max; b.comma = comma; bits.append(b)
    }
    private func fling(_ x: CGFloat, _ y: CGFloat, _ n: Int, _ speed: CGFloat, _ flat: Bool) {
        for i in 0..<n {
            let r1 = CGFloat.random(in: 0..<1)
            let a: CGFloat = flat ? (i % 2 == 1 ? .pi : 0) + (r1 - 0.5) * 0.8 - (i % 2 == 1 ? -0.35 : 0.35) : -.pi / 2 + (r1 - 0.5) * 2.4
            let sp = speed * (0.5 + CGFloat.random(in: 0..<0.6))
            addBit(x, y, cos(a) * sp, sin(a) * sp * (flat ? 0.5 : 1) - (flat ? 160 : 0), 5 + CGFloat.random(in: 0..<6), 0.55 + CGFloat.random(in: 0..<0.4), true)
        }
    }
    private func ribbon(_ c: CGContext, _ pts: [CGPoint], _ wd: CGFloat, _ color: CGColor) {
        guard pts.count > 1 else { return }
        c.saveGState()
        c.setLineCap(.round); c.setLineJoin(.round); c.setStrokeColor(color.copy(alpha: al) ?? color)
        for i in 1..<pts.count {
            c.setLineWidth(wd * 2 * pow(CGFloat(i) / CGFloat(pts.count - 1), 1.2))
            c.beginPath(); c.move(to: pts[i - 1]); c.addLine(to: pts[i]); c.strokePath()
        }
        c.restoreGState()
    }
    private func drawFace(_ c: CGContext, _ sh: Shape, _ tt: CGFloat, _ a: CGFloat) {
        let cx = sh.lean * 0.12, cy = -sh.w * 1.3, e = sh.w * 0.13, gap = sh.w * 0.34
        let ph = tt.truncatingRemainder(dividingBy: 3400), blink = ph < 130 ? abs(ph - 65) / 65 : 1
        let A = a * al
        c.saveGState()
        c.setFillColor(UIColor(red: 1, green: 120 / 255, blue: 120 / 255, alpha: 0.45 * A).cgColor)
        for sx: CGFloat in [-1, 1] { c.fillEllipse(in: CGRect(x: cx + sx * gap * 1.35 - e * 1.1, y: cy + e * 1.7 - e * 0.65, width: e * 2.2, height: e * 1.3)) }
        let brown = UIColor(red: 0x4a / 255, green: 0x24 / 255, blue: 0x10 / 255, alpha: A).cgColor
        c.setFillColor(brown)
        let ey = e * 1.3 * max(0.12, blink)
        for sx: CGFloat in [-1, 1] { c.fillEllipse(in: CGRect(x: cx + sx * gap - e, y: cy - ey, width: 2 * e, height: 2 * ey)) }
        if blink > 0.6 {
            c.setFillColor(UIColor(white: 1, alpha: A).cgColor)
            for sx: CGFloat in [-1, 1] { let r = e * 0.36; c.fillEllipse(in: CGRect(x: cx + sx * gap + e * 0.32 - r, y: cy - e * 0.45 - r, width: 2 * r, height: 2 * r)) }
        }
        c.setStrokeColor(brown); c.setLineWidth(e * 0.55); c.setLineCap(.round)
        c.beginPath()
        c.addArc(center: CGPoint(x: cx, y: cy + e * 1.1), radius: e * 0.85, startAngle: 36 * .pi / 180, endAngle: 144 * .pi / 180, clockwise: false)
        c.strokePath()
        c.restoreGState()
    }
    private func flamePath(_ x: CGFloat, _ y: CGFloat, _ s: Shape) -> CGPath {
        let R = s.w, sq = s.sq, lean = s.lean, H = max(s.h, R * 1.05), rise = H - R
        let cy = y - R * sq, Tx = x + R * 0.12 + lean, Ty = y - H * sq, sh = min(R * 0.22, s.bump * 0.18)
        let p = CGMutablePath()
        p.move(to: CGPoint(x: x + R, y: cy))
        p.addCurve(to: CGPoint(x: Tx, y: Ty), control1: CGPoint(x: x + R, y: cy - rise * 0.55 * sq), control2: CGPoint(x: Tx + R * 0.32, y: Ty + rise * 0.28 * sq))
        p.addCurve(to: CGPoint(x: x - R, y: cy), control1: CGPoint(x: Tx - R * 0.42, y: Ty + rise * 0.3 * sq), control2: CGPoint(x: x - R - sh, y: cy - rise * 0.42 * sq))
        p.addArc(center: .zero, radius: 1, startAngle: .pi, endAngle: 0, clockwise: true, transform: CGAffineTransform(translationX: x, y: cy).scaledBy(x: R, y: R * sq))
        p.closeSubpath()
        return p
    }
    /// The flame's shape filled with its gradient, its edge rounded (a fill and a round-joined stroke as one).
    private func fill(_ c: CGContext, _ sh: Shape, _ x: CGFloat, _ yy: CGFloat, _ top: CGColor, _ bottom: CGColor, _ round: CGFloat) {
        let path = flamePath(x, yy, sh)
        guard let g = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [top, bottom] as CFArray, locations: [0, 1]) else { return }
        let a = CGPoint(x: 0, y: yy - sh.h * sh.sq), b = CGPoint(x: 0, y: yy)
        for p in [path, path.copy(strokingWithWidth: round, lineCap: .butt, lineJoin: .round, miterLimit: 10)] {
            c.saveGState(); c.addPath(p); c.clip(using: .winding)
            c.drawLinearGradient(g, start: a, end: b, options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
            c.restoreGState()
        }
    }
    private func drawFire(_ c: CGContext, _ x: CGFloat, _ y: CGFloat, _ s: Shape, _ look: Look, _ drop: CGFloat, _ alpha: CGFloat) {
        let A = alpha * al
        if A <= 0 { return }
        c.saveGState()
        c.setAlpha(A)
        c.beginTransparencyLayer(auxiliaryInfo: nil)
        let soft = min(s.w * 0.22, max(s.h, s.w) * 0.2), base = y - soft * 0.5 * s.sq
        fill(c, s, x, base, look.top, look.bottom, soft)
        let inn = Shape(w: s.w * 0.7, h: max(s.w * 0.75, s.h * 0.68), lean: s.lean * 0.55, bump: s.bump * 0.5, sq: s.sq)
        fill(c, inn, x, base - s.w * 0.08 * s.sq, look.inTop, look.inBottom, soft * 0.75)
        if drop > 0 {
            let r = s.w * 0.3 * drop, cx = x + s.lean * 0.1, cy = base - s.w * 0.62 * s.sq
            let p = CGMutablePath()
            p.move(to: CGPoint(x: cx, y: cy - r * 1.75 * s.sq))
            p.addCurve(to: CGPoint(x: cx + r, y: cy), control1: CGPoint(x: cx + r * 0.35, y: cy - r * 1.25 * s.sq), control2: CGPoint(x: cx + r, y: cy - r * 0.7 * s.sq))
            p.addArc(center: .zero, radius: 1, startAngle: 0, endAngle: .pi, clockwise: false, transform: CGAffineTransform(translationX: cx, y: cy).scaledBy(x: r, y: r * s.sq))
            p.addCurve(to: CGPoint(x: cx, y: cy - r * 1.75 * s.sq), control1: CGPoint(x: cx - r, y: cy - r * 0.7 * s.sq), control2: CGPoint(x: cx - r * 0.35, y: cy - r * 1.25 * s.sq))
            c.setFillColor(look.core); c.addPath(p); c.fillPath()
        }
        c.endTransparencyLayer()
        c.restoreGState()
    }
}

// ---------- the reward moments' light particles (StageSparks.java, src/ui/sparksCore.ts)
final class StageSparks {
    final class P { var x: CGFloat = 0, y: CGFloat = 0, vx: CGFloat = 0, vy: CGFloat = 0, life: CGFloat = 0, max: CGFloat = 1, size: CGFloat = 0, tw: CGFloat = 0, g: CGFloat = 0; var spr = 0; var star = false }
    private var ps: [P] = []
    private var sprites: [CGImage] = []
    private let ncol: Int, lite: Bool, cap: Int
    var x: CGFloat = 0, y: CGFloat = 0, w: CGFloat = 0, h: CGFloat = 0 // the box in points (= CSS pixels)
    private var mote = false, off = false
    private var lastMote: Double = 0, last: Double = 0, offAt: Double = 0, offMs: CGFloat = 1
    var bounds: CGRect { CGRect(x: x, y: y, width: w, height: h) }

    init(colors: [CGColor], lite: Bool) {
        self.lite = lite; cap = lite ? 110 : 220
        let cols = colors.isEmpty ? [UIColor.white.cgColor] : colors
        ncol = cols.count
        for c in cols { sprites.append(StageSparks.sprite(c, false)); sprites.append(StageSparks.sprite(c, true)) }
    }

    private static func sprite(_ color: CGColor, _ star: Bool) -> CGImage {
        let px: CGFloat = 64, r = px / 2
        let f = UIGraphicsImageRendererFormat(); f.scale = 1; f.opaque = false
        let img = UIGraphicsImageRenderer(size: CGSize(width: px, height: px), format: f).image { ctx in
            let c = ctx.cgContext
            let clear = color.copy(alpha: 0) ?? UIColor.clear.cgColor
            let cs = CGColorSpaceCreateDeviceRGB()
            if star {
                let path = CGMutablePath()
                for i in 0..<8 {
                    let a = CGFloat(i) * .pi / 4 - .pi / 2, rad = i % 2 == 1 ? r * 0.16 : r
                    let pt = CGPoint(x: r + rad * cos(a), y: r + rad * sin(a))
                    if i == 0 { path.move(to: pt) } else { path.addLine(to: pt) }
                }
                path.closeSubpath()
                c.addPath(path); c.clip()
                if let g = CGGradient(colorsSpace: cs, colors: [UIColor.white.cgColor, color, clear] as CFArray, locations: [0, 0.25, 1]) {
                    c.drawRadialGradient(g, startCenter: CGPoint(x: r, y: r), startRadius: 0, endCenter: CGPoint(x: r, y: r), endRadius: r, options: [])
                }
            } else {
                let mid = color.copy(alpha: 0.35 * color.alpha) ?? color
                if let g = CGGradient(colorsSpace: cs, colors: [UIColor.white.cgColor, color, mid, clear] as CFArray, locations: [0, 0.2, 0.5, 1]) {
                    c.drawRadialGradient(g, startCenter: CGPoint(x: r, y: r), startRadius: 0, endCenter: CGPoint(x: r, y: r), endRadius: r, options: [])
                }
            }
        }
        return img.cgImage!
    }

    private func rand(_ a: CGFloat, _ b: CGFloat) -> CGFloat { a + CGFloat.random(in: 0..<1) * (b - a) }

    /// A burst at (bx, by), CSS pixels inside the box.
    func burst(_ bx: CGFloat, _ by: CGFloat, _ n0: Int, _ power: CGFloat) {
        let n = min(lite ? (n0 + 1) / 2 : n0, max(0, cap - ps.count))
        guard n > 0 else { return }
        for i in 0..<n {
            let a = rand(0, .pi * 2), p = P()
            p.star = i % 4 == 0
            let v = rand(140, 420) * power * (p.star ? 0.8 : 1)
            p.x = bx; p.y = by; p.vx = cos(a) * v; p.vy = sin(a) * v - rand(40, 120) * power
            p.max = rand(1.1, 2.1); p.size = p.star ? rand(16, 28) : rand(6, 14)
            p.spr = Int.random(in: 0..<ncol) * 2; p.tw = rand(0, 6); p.g = rand(120, 220)
            ps.append(p)
        }
    }
    func motes(_ on: Bool) { mote = on }
    func setOff(_ ms: CGFloat, _ now: Double) { off = true; offMs = max(1, ms); offAt = now; mote = false }
    func gone(_ now: Double) -> Bool { off && (CGFloat(now - offAt) >= offMs || ps.isEmpty) }

    /// Draws a frame; true while anything is left to draw.
    func draw(_ c: CGContext, _ now: Double) -> Bool {
        let dt: CGFloat = last != 0 ? min(0.05, CGFloat(now - last) / 1000) : 1 / 60
        last = now
        if mote && now - lastMote > 140 {
            lastMote = now
            let p = P()
            p.x = rand(w * 0.2, w * 0.8); p.y = h * rand(0.45, 0.62); p.vx = rand(-6, 6); p.vy = rand(-26, -14)
            p.max = rand(2.6, 4); p.size = rand(5, 10); p.spr = Int.random(in: 0..<ncol) * 2; p.tw = rand(0, 6); p.g = -2
            ps.append(p)
        }
        if ps.isEmpty { return mote }
        let fadeAll: CGFloat = off ? 1 - StageEase.clamp(CGFloat(now - offAt) / offMs) : 1
        c.saveGState()
        c.clip(to: bounds)
        c.setBlendMode(.plusLighter)
        var i = ps.count - 1
        while i >= 0 {
            let p = ps[i]
            p.life += dt
            if p.life >= p.max { ps.remove(at: i); i -= 1; continue }
            let drag = pow(p.star ? 0.2 : 0.12, dt)
            p.vx *= drag
            p.vy = p.vy * drag + p.g * dt
            p.x += p.vx * dt; p.y += p.vy * dt
            let k = p.life / p.max
            let fade = k < 0.08 ? k / 0.08 : pow(1 - k, 1.4)
            let twinkle: CGFloat = p.star ? 0.65 + 0.35 * sin(p.tw + p.life * 14) : 1
            let sz = p.size * (p.star ? 1 - k * 0.4 : 1 - k * 0.6)
            c.setAlpha(max(0, min(1, fade * twinkle * fadeAll)))
            let cx = x + p.x, cy = y + p.y
            c.draw(sprites[p.spr + (p.star ? 1 : 0)], in: CGRect(x: cx - sz / 2, y: cy - sz / 2, width: sz, height: sz))
            i -= 1
        }
        c.restoreGState()
        return !ps.isEmpty || mote
    }
}

// ---------- the claimed Light flying into the counter (StageFly.java, celebrate.ts flyLight)
final class StageFly {
    private var sx: [CGFloat] = [], sy: [CGFloat] = [], mx: [CGFloat] = [], my: [CGFloat] = [], dur: [CGFloat] = [], size: [CGFloat] = []
    private var done: [Bool] = []
    private let x0, y0, x1, y1, ox, oy: CGFloat
    private let t0: Double
    private let spr: CGImage?
    var bounds: CGRect

    init(_ x0: CGFloat, _ y0: CGFloat, _ x1: CGFloat, _ y1: CGFloat, _ n: Int, core: CGColor, mid: CGColor, edge: CGColor, origin: CGPoint, view: CGRect, now: Double) {
        self.x0 = x0; self.y0 = y0; self.x1 = x1; self.y1 = y1; ox = origin.x; oy = origin.y; t0 = now; bounds = view
        for i in 0..<n {
            let r = CGFloat(18 + (i % 4) * 10), a = CGFloat(i) * 2.4
            let px = x0 + cos(a) * r, py = y0 + sin(a) * r
            sx.append(px); sy.append(py)
            mx.append((px + x1) / 2 + (i % 2 == 1 ? 60 : -60)); my.append(min(py, y1) - 40)
            dur.append(CGFloat(820 + i * 45)); size.append(i == 0 ? 34 : 20); done.append(false)
        }
        let f = UIGraphicsImageRendererFormat(); f.scale = 1; f.opaque = false
        spr = UIGraphicsImageRenderer(size: CGSize(width: 48, height: 48), format: f).image { ctx in
            let cols = [core, mid.copy(alpha: 0.95) ?? mid, edge.copy(alpha: 0.35) ?? edge, edge.copy(alpha: 0) ?? edge] as CFArray
            if let g = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: cols, locations: [0, 0.3, 0.65, 1]) {
                ctx.cgContext.drawRadialGradient(g, startCenter: CGPoint(x: 24, y: 24), startRadius: 0, endCenter: CGPoint(x: 24, y: 24), endRadius: 24, options: [])
            }
        }.cgImage
    }

    private static func ease(_ t: CGFloat) -> CGFloat { t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2 }

    /// Draws a frame; false once every dot has arrived.
    func draw(_ c: CGContext, _ now: Double) -> Bool {
        guard let spr = spr else { return false }
        var left = 0
        c.saveGState()
        for i in 0..<sx.count where !done[i] {
            let p = min(1, CGFloat(now - t0) / dur[i])
            var x: CGFloat, y: CGFloat, s: CGFloat, o: CGFloat
            if p < 0.25 { let k = StageFly.ease(p / 0.25); x = x0 + (sx[i] - x0) * k; y = y0 + (sy[i] - y0) * k; s = 0.3 + 0.9 * k; o = k }
            else {
                let k = StageFly.ease((p - 0.25) / 0.75), u = 1 - k
                x = u * u * sx[i] + 2 * u * k * mx[i] + k * k * x1; y = u * u * sy[i] + 2 * u * k * my[i] + k * k * y1
                s = 1.2 - 0.7 * k; o = 1 - 0.1 * k
            }
            let w = size[i] * s
            c.setAlpha(max(0, min(1, o)))
            c.draw(spr, in: CGRect(x: ox + x - w / 2, y: oy + y - w / 2, width: w, height: w))
            if p >= 1 { done[i] = true } else { left += 1 }
        }
        c.restoreGState()
        return left > 0
    }
}

// ---------- the native tab bar (ShellBar.java, src/native/shellBar.ts): the page's bar from its pictures, pressed,
// hopping and sliding with Core Animation; it takes a touch only on a button, everything else goes to the page.
final class ShellBar: UIView {
    final class Item { var x: CGFloat = 0, y: CGFloat = 0, w: CGFloat = 0, h: CGFloat = 0, hy: CGFloat = 0; var off: CGImage?, on: CGImage?; let layer = CALayer() }
    private var items: [Item] = []
    private let bgLayer = CALayer(), holder = CALayer()
    private var bw: CGFloat = 0, bh: CGFloat = 0, by: CGFloat = 0
    private var reduce = false, down = false, active = -1, pressed = -1
    var onTap: ((Int) -> Void)?

    override init(frame: CGRect) {
        super.init(frame: frame)
        isOpaque = false; backgroundColor = .clear
        isAccessibilityElement = false; accessibilityElementsHidden = true
        layer.addSublayer(holder)
        holder.addSublayer(bgLayer)
    }
    required init?(coder: NSCoder) { fatalError("not from a storyboard") }

    func set(bg: CGImage, items: [Item], w: CGFloat, h: CGFloat, y: CGFloat, reduce: Bool) {
        CATransaction.begin(); CATransaction.setDisableActions(true)
        self.items.forEach { $0.layer.removeFromSuperlayer() }
        self.items = items; bw = w; bh = h; by = y; self.reduce = reduce
        holder.frame = CGRect(x: 0, y: y, width: w, height: h)
        bgLayer.frame = holder.bounds; bgLayer.contents = bg
        for (i, it) in items.enumerated() {
            it.layer.anchorPoint = CGPoint(x: 0.5, y: 1) // about the bottom middle, like the page's transform-origin
            it.layer.frame = CGRect(x: it.x, y: it.y, width: it.w, height: it.h)
            it.layer.contents = i == active ? it.on : it.off
            holder.addSublayer(it.layer)
        }
        holder.transform = CATransform3DMakeTranslation(0, down ? bh + 48 : 0, 0)
        CATransaction.commit()
        isHidden = false
    }

    func state(active: Int, hidden: Bool, hop: Bool) {
        isHidden = false
        CATransaction.begin(); CATransaction.setDisableActions(true)
        for (i, it) in items.enumerated() { it.layer.contents = i == active ? it.on : it.off }
        CATransaction.commit()
        if hidden != down {
            down = hidden
            let a = CABasicAnimation(keyPath: "transform.translation.y")
            a.fromValue = holder.presentation()?.value(forKeyPath: "transform.translation.y") ?? 0
            a.toValue = down ? bh + 48 : 0
            a.duration = 0.2; a.timingFunction = CAMediaTimingFunction(name: .easeOut)
            holder.transform = CATransform3DMakeTranslation(0, down ? bh + 48 : 0, 0)
            holder.add(a, forKey: "slide")
        }
        if hop && active >= 0 && active < items.count && active != self.active && !reduce {
            // styles.css tab-hop (.5 s): squashed tall, up 7 px, wide and low, settle.
            let k = CAKeyframeAnimation(keyPath: "transform")
            k.values = [CATransform3DMakeScale(0.8, 1.15, 1), CATransform3DMakeTranslation(0, -7, 0), CATransform3DMakeScale(1.12, 0.88, 1), CATransform3DIdentity].map { NSValue(caTransform3D: $0) }
            k.keyTimes = [0, 0.35, 0.6, 1]
            k.duration = 0.5
            k.timingFunctions = [CAMediaTimingFunction(name: .easeOut), CAMediaTimingFunction(name: .easeOut), CAMediaTimingFunction(controlPoints: 0.34, 1.56, 0.64, 1)]
            items[active].layer.add(k, forKey: "hop")
        }
        self.active = active
    }

    func off() { isHidden = true; pressed = -1 }

    private func hit(_ p: CGPoint) -> Int {
        if isHidden || down { return -1 }
        for (i, it) in items.enumerated() {
            let r = CGRect(x: it.x, y: by + it.y + it.hy, width: it.w, height: it.h - it.hy)
            if r.contains(p) { return i }
        }
        return -1
    }
    override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? { hit(point) >= 0 ? self : nil }

    private func press(_ i: Int, _ down: Bool) {
        guard i >= 0 && i < items.count else { return }
        let l = items[i].layer
        let from = l.presentation()?.value(forKeyPath: "transform.scale") ?? 1
        let to: CGFloat = down ? 0.88 : 1 // a chunky press (Duolingo-style bar, 2026-12-02)
        let a: CABasicAnimation
        if down { a = CABasicAnimation(keyPath: "transform.scale"); a.duration = 0.1; a.timingFunction = CAMediaTimingFunction(name: .easeOut) }
        else { let s = CASpringAnimation(keyPath: "transform.scale"); s.damping = 9; s.stiffness = 320; s.duration = s.settlingDuration; a = s }
        a.fromValue = from; a.toValue = to
        CATransaction.begin(); CATransaction.setDisableActions(true)
        l.transform = CATransform3DMakeScale(to, to, 1)
        CATransaction.commit()
        l.add(a, forKey: "press")
    }

    override func touchesBegan(_ t: Set<UITouch>, with e: UIEvent?) {
        guard let p = t.first?.location(in: self) else { return }
        pressed = hit(p); press(pressed, true)
    }
    override func touchesMoved(_ t: Set<UITouch>, with e: UIEvent?) {
        guard pressed >= 0, let p = t.first?.location(in: self) else { return }
        let inside = hit(p) == pressed
        if inside != (items[pressed].layer.transform.m11 < 0.99) { press(pressed, inside) }
    }
    override func touchesEnded(_ t: Set<UITouch>, with e: UIEvent?) {
        let i = pressed; pressed = -1
        guard i >= 0 else { return }
        press(i, false)
        if let p = t.first?.location(in: self), hit(p) == i { onTap?(i) }
    }
    override func touchesCancelled(_ t: Set<UITouch>, with e: UIEvent?) { press(pressed, false); pressed = -1 }
}

// ---------- the view: see-through, never touched, drawn only while something is on it
// ---------- the Learn path's people played by the phone (src/native/remoteFolk.ts; Android: StageRemote.java)
/// The page records each person's frames a couple of seconds ahead (src/native/rec.ts); they are replayed here on the
/// phone's clock, easing between two frames of the same kind, at the person's place in the page as the page scrolls
/// right now (read from the web view every frame). src/native/replay.ts does the same, line for line.
/// A living picture of the Learn path (src/ui/livingPics.ts) played by the phone (src/native/livingNative.ts); the same
/// as StageLiving.java, line for line: the page drew each part once, this plays only the loops on the phone's clock.
final class StageLiving {
    struct Track { let prop: Int; let t: [CGFloat]; let v: [CGFloat]; let e: [[CGFloat]?] }
    struct Loop { let d: CGFloat; let delay: CGFloat; let tr: [Track] }
    final class Part {
        var img = 0, parent = -1, depth = 0, kids = false
        var b = CGRect.zero, ox: CGFloat = 100, oy: CGFloat = 100, op: CGFloat = 1
        var round: [CGFloat]? = nil, loops: [Loop] = []
        var val: [CGFloat] = [0, 0, 0, 1, 1, 1], alpha: CGFloat = 1
    }
    static let X = 0, Y = 1, R = 2, SX = 3, SY = 4, OP = 5
    let parts: [Part]
    var born: Double = 0

    init?(_ json: String) {
        guard let d = json.data(using: .utf8), let o = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any],
              let a = o["parts"] as? [[String: Any]] else { return nil }
        func n(_ x: Any?) -> CGFloat { CGFloat((x as? NSNumber)?.doubleValue ?? 0) }
        var ps: [Part] = []
        for po in a {
            let p = Part()
            p.img = (po["i"] as? NSNumber)?.intValue ?? 0
            p.parent = (po["p"] as? NSNumber)?.intValue ?? -1
            if let b = po["b"] as? [Any], b.count == 4 { p.b = CGRect(x: n(b[0]), y: n(b[1]), width: n(b[2]), height: n(b[3])) }
            if let og = po["o"] as? [Any], og.count == 2 { p.ox = n(og[0]); p.oy = n(og[1]) }
            if let op = po["op"] { p.op = n(op) }
            if let rd = po["rd"] as? [Any], rd.count == 3 { p.round = [n(rd[0]), n(rd[1]), n(rd[2])] }
            for lo in (po["a"] as? [[String: Any]]) ?? [] {
                var tr: [Track] = []
                for to in (lo["tr"] as? [[String: Any]]) ?? [] {
                    let ee = (to["e"] as? [Any]) ?? []
                    tr.append(Track(prop: (to["p"] as? NSNumber)?.intValue ?? 0,
                                    t: ((to["t"] as? [Any]) ?? []).map { (x: Any) in n(x) }, v: ((to["v"] as? [Any]) ?? []).map { (x: Any) in n(x) },
                                    e: ee.map { (x: Any) -> [CGFloat]? in (x as? [Any])?.map { (y: Any) in n(y) } }))
                }
                p.loops.append(Loop(d: max(1, n(lo["d"])), delay: n(lo["dl"]), tr: tr))
            }
            if p.parent >= 0 && p.parent < ps.count { p.depth = ps[p.parent].depth + 1; ps[p.parent].kids = true }
            ps.append(p)
        }
        parts = ps
    }

    /// Draws the picture at the phone's `now`, on `c` already set to box units.
    func draw(_ c: CGContext, _ now: Double, _ imgs: [Int: CGImage]) {
        let ms = CGFloat(now - born)
        var depth = 0
        for q in parts {
            while depth > q.depth { c.restoreGState(); depth -= 1 }
            eval(q, ms)
            let up: Part? = q.parent >= 0 ? parts[q.parent] : nil
            var m = CGAffineTransform(translationX: q.ox + q.val[StageLiving.X], y: q.oy + q.val[StageLiving.Y])
            m = m.rotated(by: q.val[StageLiving.R] * .pi / 180).scaledBy(x: q.val[StageLiving.SX], y: q.val[StageLiving.SY]).translatedBy(x: -q.ox, y: -q.oy)
            q.alpha = max(0, min(1, q.val[StageLiving.OP])) * (up?.alpha ?? 1)
            c.saveGState()
            c.concatenate(m)
            if let im = imgs[q.img], q.alpha > 0.002 {
                c.saveGState(); c.setAlpha(q.alpha); stageImage(c, im, q.b); c.restoreGState()
            }
            if q.kids && depth < 16 {
                if let r = q.round { c.addEllipse(in: CGRect(x: r[0] - r[2], y: r[1] - r[2], width: 2 * r[2], height: 2 * r[2])); c.clip() }
                depth += 1
            } else { c.restoreGState() }
        }
        while depth > 0 { c.restoreGState(); depth -= 1 }
    }

    private func eval(_ q: Part, _ ms: CGFloat) {
        q.val = [0, 0, 0, 1, 1, q.op]
        for l in q.loops {
            if ms < l.delay { continue }
            let ph = (ms - l.delay).truncatingRemainder(dividingBy: l.d) / l.d
            for t in l.tr where t.prop >= 0 && t.prop < 6 {
                q.val[t.prop] = StageLiving.at(t, ph, t.prop == StageLiving.SX || t.prop == StageLiving.SY ? 1 : t.prop == StageLiving.OP ? q.op : 0)
            }
        }
    }
    private static func at(_ t: Track, _ ph: CGFloat, _ rest: CGFloat) -> CGFloat {
        let n = t.t.count
        var t0: CGFloat = 0, v0 = rest, e0: [CGFloat]? = nil
        var i = 0
        if n > 0 && t.t[0] <= 0 { v0 = t.v[0]; e0 = t.e.first ?? nil; i = 1 }
        while i < n {
            if ph <= t.t[i] { return seg(v0, t.v[i], (ph - t0) / max(1e-6, t.t[i] - t0), e0) }
            t0 = t.t[i]; v0 = t.v[i]; e0 = i < t.e.count ? t.e[i] : nil
            i += 1
        }
        return t0 >= 1 ? v0 : seg(v0, rest, (ph - t0) / max(1e-6, 1 - t0), e0)
    }
    private static func seg(_ a: CGFloat, _ b: CGFloat, _ q0: CGFloat, _ e: [CGFloat]?) -> CGFloat {
        var q = q0
        if let e = e, e.count == 4 { q = bezier(e[0], e[1], e[2], e[3], q) }
        return a + (b - a) * q
    }
    /// cubic-bezier(x1, y1, x2, y2) at x = q.
    static func bezier(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat, _ q: CGFloat) -> CGFloat {
        if q <= 0 { return 0 }
        if q >= 1 { return 1 }
        func cb(_ a: CGFloat, _ b: CGFloat, _ s: CGFloat) -> CGFloat { ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s }
        func dcb(_ a: CGFloat, _ b: CGFloat, _ s: CGFloat) -> CGFloat { 3 * (1 - 3 * b + 3 * a) * s * s + 2 * (3 * b - 6 * a) * s + 3 * a }
        var s = q
        for _ in 0..<8 {
            let x = cb(x1, x2, s) - q, dx = dcb(x1, x2, s)
            if abs(x) < 1e-5 || abs(dx) < 1e-6 { break }
            s -= x / dx
        }
        if s < 0 || s > 1 || abs(cb(x1, x2, s) - q) > 1e-3 {
            var lo: CGFloat = 0, hi: CGFloat = 1; s = q
            for _ in 0..<24 { if cb(x1, x2, s) < q { lo = s } else { hi = s }; s = (lo + hi) / 2 }
        }
        return cb(y1, y2, s)
    }
}

final class StageRemote {
    struct Frame { let t: Double; let f: [Float]; let sig: Int }
    let w: CGFloat, h: CGFloat
    var frames: [Frame] = []
    var off: Double = -1e12
    var still = false, on = false
    var x: CGFloat = 0, y: CGFloat = 0, cw: CGFloat = 0
    private var mix: [Float] = []
    /// Set for a living picture (StageLiving) instead of recorded frames.
    var living: StageLiving?
    init(w: CGFloat, h: CGFloat) { self.w = max(1, w); self.h = max(1, h) }

    /// remoteFolk.ts `encode` read back: each frame's list and kind.
    static func decode(_ data: Data) -> [(f: [Float], sig: Int)] {
        let len = data.count / 4
        var d = [Float](repeating: 0, count: len)
        _ = d.withUnsafeMutableBytes { data.copyBytes(to: $0, count: len * 4) }  // little-endian, as every iPhone
        var out: [(f: [Float], sig: Int)] = []
        var i = 0
        var prev: [Float]? = nil
        while i + 3 <= len {
            let n = Int(d[i]), sig = Int(d[i + 1]), kind = Int(d[i + 2]); i += 3
            var f: [Float]
            if kind == 1, let p = prev {
                f = p
                let m = Int(d[i]); i += 1
                var j = 0
                while j < m && i + 1 < len { let at = Int(d[i]); if at >= 0 && at < f.count { f[at] = d[i + 1] }; i += 2; j += 1 }
            } else {
                if n < 0 || i + n > len { break }
                f = Array(d[i..<(i + n)]); i += n
            }
            out.append((f, sig)); prev = f
        }
        return out
    }

    func add(_ fs: [(f: [Float], sig: Int)], t0: Double, dt: Double, from: Bool, still: Bool, pnow: Double, now: Double) {
        off = max(off, pnow - now)
        self.still = still
        if from { frames.removeAll { $0.t >= t0 } }
        for (j, x) in fs.enumerated() { frames.append(Frame(t: t0 + Double(j) * dt, f: x.f, sig: x.sig)) }
    }

    /// Draws the frame for `now` with the page's top left (less its scroll) at `o`, in points.
    func draw(_ c: CGContext, _ now: Double, _ o: CGPoint, _ imgs: [Int: CGImage]) {
        guard on else { return }
        if let lv = living {
            let k = cw / w
            c.saveGState(); c.translateBy(x: o.x + x, y: o.y + y); c.scaleBy(x: k, y: k)
            lv.draw(c, now, imgs)
            c.restoreGState()
            return
        }
        guard !frames.isEmpty else { return }
        let t = now + off
        while frames.count > 2 && frames[1].t <= t { frames.removeFirst() }
        let a = frames[0]
        var b: Frame? = frames.count > 1 ? frames[1] : nil
        if still || t <= a.t { b = nil }
        var f = a.f
        if let b = b {
            let q = Float(min(1, (t - a.t) / max(1, b.t - a.t)))
            if b.sig != a.sig || b.f.count != a.f.count { f = q < 0.5 ? a.f : b.f }
            else if q > 0 {
                if mix.count != a.f.count { mix = [Float](repeating: 0, count: a.f.count) }
                for i in 0..<mix.count { mix[i] = a.f[i] + (b.f[i] - a.f[i]) * q }
                f = mix
            }
        }
        let k = cw / w
        c.saveGState()
        c.translateBy(x: o.x + x, y: o.y + y)
        c.scaleBy(x: k, y: k)
        StageRemote.replay(c, f, imgs)
        c.restoreGState()
    }

    private static func col(_ o: [Float], _ at: Int, _ a: Float = 1) -> CGColor {
        CGColor(srgbRed: CGFloat(o[at]), green: CGFloat(o[at + 1]), blue: CGFloat(o[at + 2]), alpha: CGFloat(max(0, min(1, o[at + 3] * a))))
    }
    private static func mat(_ o: [Float], _ i: Int) -> CGAffineTransform {
        CGAffineTransform(a: CGFloat(o[i]), b: CGFloat(o[i + 1]), c: CGFloat(o[i + 2]), d: CGFloat(o[i + 3]), tx: CGFloat(o[i + 4]), ty: CGFloat(o[i + 5]))
    }
    private static func path(_ o: [Float], _ i0: Int) -> (CGMutablePath, Int) {
        var i = i0
        let n = Int(o[i]); i += 1
        let end = min(o.count, i + n)
        let p = CGMutablePath()
        func P(_ j: Int) -> CGPoint { CGPoint(x: CGFloat(o[j]), y: CGFloat(o[j + 1])) }
        while i < end {
            let c = Int(o[i]); i += 1
            switch c {
            case 0: p.move(to: P(i)); i += 2
            case 1: if p.isEmpty { p.move(to: P(i)) } else { p.addLine(to: P(i)) }; i += 2
            case 2: if !p.isEmpty { p.addQuadCurve(to: P(i + 2), control: P(i)) }; i += 4
            case 3: if !p.isEmpty { p.addCurve(to: P(i + 4), control1: P(i), control2: P(i + 2)) }; i += 6
            default: if !p.isEmpty { p.closeSubpath() }
            }
        }
        return (p, end)
    }
    enum Paint { case solid(CGColor); case radial(CGPoint, CGFloat, CGPoint, CGFloat, CGGradient?) }
    private static let space = CGColorSpace(name: CGColorSpace.sRGB) ?? CGColorSpaceCreateDeviceRGB()
    private static func paint(_ o: [Float], _ i0: Int) -> (Paint, Int) {
        var i = i0
        if Int(o[i]) == 0 { i += 1; return (.solid(col(o, i)), i + 4) }
        i += 1
        let p0 = CGPoint(x: CGFloat(o[i]), y: CGFloat(o[i + 1])), r0 = CGFloat(o[i + 2])
        let p1 = CGPoint(x: CGFloat(o[i + 3]), y: CGFloat(o[i + 4])), r1 = CGFloat(o[i + 5])
        i += 6
        let k = Int(o[i]); i += 1
        var cols: [CGColor] = [], locs: [CGFloat] = []
        for _ in 0..<max(0, k) { locs.append(CGFloat(o[i])); cols.append(col(o, i + 1)); i += 5 }
        let g = cols.isEmpty ? nil : CGGradient(colorsSpace: space, colors: cols as CFArray, locations: locs)
        return (.radial(p0, r0, p1, r1, g), i)
    }

    /// replay.ts `replay`: the frame's ops on `c` (its matrix = where the person's canvas sits).
    static func replay(_ c: CGContext, _ o: [Float], _ imgs: [Int: CGImage]) {
        var i = 0
        let n = o.count
        var depth = 0
        while i < n {
            let op = Int(o[i]); i += 1
            switch op {
            case 1:
                let id = Int(o[i]), a = CGFloat(o[i + 1]); i += 2
                let m = mat(o, i); i += 6
                let src = CGRect(x: CGFloat(o[i]), y: CGFloat(o[i + 1]), width: CGFloat(o[i + 2]), height: CGFloat(o[i + 3])); i += 4
                guard let im = imgs[id] else { continue }
                c.saveGState(); c.concatenate(m); c.setAlpha(a); c.clip(to: src)
                // One picture pixel is one unit of the frame (drawImage(im, sx, sy, sw, sh, sx, sy, sw, sh)).
                stageImage(c, im, CGRect(x: 0, y: 0, width: im.width, height: im.height))
                c.restoreGState()
            case 2, 3:
                let a = CGFloat(o[i]); i += 1
                let (pt, j) = paint(o, i); i = j
                var lw: CGFloat = 1, cap = 0
                if op == 3 { lw = CGFloat(o[i]); cap = Int(o[i + 1]); i += 2 }
                let m = mat(o, i); i += 6
                let (pth, e) = StageRemote.path(o, i); i = e
                c.saveGState(); c.concatenate(m); c.setAlpha(a)
                c.addPath(pth)
                if op == 3 {
                    c.setLineWidth(lw); c.setLineCap(cap == 1 ? .round : cap == 2 ? .square : .butt)
                    if case .solid(let col) = pt { c.setStrokeColor(col); c.strokePath() } else { c.replacePathWithStrokedPath(); c.clip() }
                } else if case .solid(let col) = pt { c.setFillColor(col); c.fillPath() } else { c.clip() }
                if case .radial(let p0, let r0, let p1, let r1, let g) = pt, let g = g {
                    c.drawRadialGradient(g, startCenter: p0, startRadius: r0, endCenter: p1, endRadius: r1, options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
                }
                c.restoreGState()
            case 4:
                var m = mat(o, i); i += 6
                let (pth, e) = StageRemote.path(o, i); i = e
                if let q = pth.copy(using: &m) { c.addPath(q); c.clip() }
            case 5: c.saveGState(); depth += 1
            case 6: if depth > 0 { c.restoreGState(); depth -= 1 }
            default: i = n
            }
        }
        while depth > 0 { c.restoreGState(); depth -= 1 }
    }
}

final class StageView: UIView {
    var figures: [Int: StageBendy] = [:]
    var flames: [Int: StageFlame] = [:]
    var sparks: [Int: StageSparks] = [:]
    var flies: [StageFly] = []
    var lib: [String: AnyObject] = [:]
    /// The Learn path's people played here, their pictures by id, and where they may draw (CSS px of the page = points).
    var remotes: [Int: StageRemote] = [:]
    var remoteImgs: [Int: CGImage] = [:]
    var bandTop: CGFloat = 0, bandBottom: CGFloat = 1e6
    weak var web: WKWebView?
    private var link: CADisplayLink?
    private var dirty = CGRect.null
    var frames = 0, slow = 0
    var worst: Double = 0, ms: Double = 0
    private var lastFrame: Double = 0

    override init(frame: CGRect) {
        super.init(frame: frame)
        isOpaque = false
        backgroundColor = .clear
        isUserInteractionEnabled = false
        isAccessibilityElement = false
        layer.drawsAsynchronously = true
        contentMode = .redraw
    }
    required init?(coder: NSCoder) { fatalError("not from a storyboard") }
    override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? { nil }

    static func now() -> Double { CACurrentMediaTime() * 1000 }

    /// Something changed: draw frames while anything moves.
    func kick() {
        if link == nil {
            let l = CADisplayLink(target: self, selector: #selector(tick))
            if #available(iOS 15.0, *) { l.preferredFrameRateRange = CAFrameRateRange(minimum: 30, maximum: 60, preferred: 60) }
            l.add(to: .main, forMode: .common)
            link = l
        }
        link?.isPaused = false
        invalidate()
    }
    private func area() -> CGRect {
        var r = CGRect.null
        let at = pageAt()
        for f in figures.values where f.placed {
            if f.doc {
                var b = f.bounds.offsetBy(dx: at.x, dy: at.y)
                if let v = f.vclip { b = b.intersection(v) }
                r = r.union(b)
            } else { r = r.union(f.bounds) }
        }
        for f in flames.values { r = r.union(f.bounds) }
        for f in sparks.values { r = r.union(f.bounds) }
        for f in flies { r = r.union(f.bounds) }
        if remotes.values.contains(where: { $0.on }) { r = r.union(band()) }
        return r
    }
    private func invalidate() {
        let r = area()
        let all = dirty.union(r)
        dirty = r
        if !all.isNull { setNeedsDisplay(all.insetBy(dx: -4, dy: -4)) }
    }
    @objc private func tick() {
        let now = StageView.now()
        if lastFrame != 0 { let d = now - lastFrame; frames += 1; ms += d; if d > 20 { slow += 1 }; if d > worst { worst = d } }
        lastFrame = now
        invalidate()
    }
    /// The web view's top left in this view, and the band the people may draw in.
    private func webOrigin() -> (CGPoint, UIEdgeInsets) {
        guard let w = web else { return (.zero, .zero) }
        return (w.convert(CGPoint.zero, to: self), w.scrollView.adjustedContentInset)
    }
    /// The page's top left less its scroll right now: where the page's own points are drawn from.
    func pageAt() -> CGPoint {
        guard let w = web else { return .zero }
        let (o, _) = webOrigin()
        let off = w.scrollView.contentOffset
        // A screen the phone scrolls (ScreenPlugin) lies exactly over the page: its scroll, not the page's.
        if let t = ScreenPlugin.current?.pageTop() { return CGPoint(x: o.x - off.x, y: o.y + t) }
        if let t = NativeUiPlugin.current?.pageTop() { return CGPoint(x: o.x - off.x, y: o.y + t) } // a kit screen
        return CGPoint(x: o.x - off.x, y: o.y - off.y)
    }
    private func band() -> CGRect {
        let (o, inset) = webOrigin()
        let top = o.y + inset.top + bandTop, bot = o.y + inset.top + bandBottom
        return CGRect(x: 0, y: top, width: bounds.width, height: max(0, min(bounds.height, bot) - top))
    }
    override func draw(_ rect: CGRect) {
        guard let c = UIGraphicsGetCurrentContext() else { return }
        let now = StageView.now()
        c.interpolationQuality = .high
        var more = false
        if !remotes.isEmpty, web != nil {
            // The page's top left less its scroll right now, so the people move with a fling exactly.
            let at = pageAt()
            c.saveGState()
            c.clip(to: band())
            for r in remotes.values where r.on && (r.living != nil || !r.frames.isEmpty) { r.draw(c, now, at, remoteImgs); more = true }
            c.restoreGState()
        }
        let at = pageAt()
        for (id, f) in figures {
            if f.doc {
                // Pinned to the page: moved by the page's scroll right now, cut to the window between its bars.
                c.saveGState()
                if let v = f.vclip { c.clip(to: v) }
                c.translateBy(x: at.x, y: at.y)
                if f.draw(c, now) { more = true }
                c.restoreGState()
            } else if f.draw(c, now) { more = true }
            if f.gone(now) { figures.removeValue(forKey: id) }
        }
        for (id, f) in flames {
            if f.draw(c, now) { more = true }
            if f.gone(now) { flames.removeValue(forKey: id) }
        }
        for (id, f) in sparks {
            if f.draw(c, now) { more = true }
            if f.gone(now) { sparks.removeValue(forKey: id) }
        }
        flies = flies.filter { f in let on = f.draw(c, now); if on { more = true }; return on }
        if !more { link?.isPaused = true; lastFrame = 0 }
    }
}

// ---------- the plugin (src/native/stage.ts)
@objc(StagePlugin)
public class StagePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StagePlugin"
    public let jsName = "Stage"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "actor", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "parts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "track", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "move", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hide", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "see", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "act", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "flame", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "flameAt", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "flameOff", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "sparks", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "sparksDo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fly", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "bar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "barState", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "barOff", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stat", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveOpening", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remote", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remoteDrop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remoteImg", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remoteFrames", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remoteBand", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remotePlace", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remoteLiving", returnType: CAPPluginReturnPromise),
    ]
    private var stage: StageView?
    private let work = DispatchQueue(label: "stage.decode", qos: .userInitiated)

    /// The stage, laid over the web view the first time it is needed.
    private func view() -> StageView? {
        if let s = stage, s.superview != nil { return s }
        guard let web = bridge?.webView, let parent = web.superview else { return nil }
        let s = StageView(frame: parent.bounds)
        s.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        parent.insertSubview(s, aboveSubview: web)
        s.web = web
        stage = s
        return s
    }
    private func ui(_ call: CAPPluginCall, _ f: @escaping (StageView, Double) -> Void) {
        DispatchQueue.main.async {
            if let s = self.view() { f(s, StageView.now()); s.kick() }
            call.resolve()
        }
    }
    /// The page's CSS pixels are the web view's points: [x, y, w, h] in the stage.
    private func place(_ s: UIView, _ r: [String: Any]) -> CGRect {
        let o = bridge?.webView.map { $0.convert(CGPoint.zero, to: s) } ?? .zero
        let inset = bridge?.webView?.scrollView.adjustedContentInset ?? .zero
        return CGRect(x: num(r["x"]) + o.x + inset.left, y: num(r["y"]) + o.y + inset.top, width: num(r["w"]), height: num(r["h"]))
    }

    /// Where it is and where it may draw: in the page's own points when pinned to the page (stageAuto.ts).
    private func at(_ s: StageView, _ f: StageBendy, _ call: CAPPluginCall, _ r: [String: Any], _ clip: [String: Any]?) -> CGRect {
        let doc = call.getBool("doc") ?? false
        let page = { (q: [String: Any]) in CGRect(x: num(q["x"]), y: num(q["y"]), width: num(q["w"]), height: num(q["h"])) }
        f.doc = doc
        if doc {
            f.clip = clip.map(page)
            f.vclip = call.getObject("vclip").map { self.place(s, $0) }
            return page(r)
        }
        f.clip = clip.map { self.place(s, $0) }
        f.vclip = nil
        return place(s, r)
    }

    @objc func clear(_ call: CAPPluginCall) { ui(call) { s, _ in s.figures.removeAll(); s.flames.removeAll(); s.sparks.removeAll(); s.flies.removeAll(); s.lib.removeAll(); s.remotes.removeAll(); s.remoteImgs.removeAll() } }

    @objc func actor(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, scope = call.getString("scope") ?? "", bold = call.getBool("bold") ?? false
        let hold = call.getString("hold") ?? "none", phase = CGFloat(call.getDouble("phase") ?? 0)
        var feel: [CGFloat] = [0.8, 1.25, 0.75, 0.85, 0.8]
        if let fa = call.getArray("feel") { for i in 0..<min(5, fa.count) { feel[i] = num(fa[i], feel[i]) } }
        guard let r = call.getObject("rig") else { call.resolve(); return }
        let rig = StageRig(r)
        ui(call) { s, _ in s.figures[id] = StageBendy(stage: s, scope: scope, rig: rig, feel: feel, bold: bold, hold: hold, phase: phase) }
    }

    @objc func parts(_ call: CAPPluginCall) {
        let scope = (call.getString("scope") ?? "") + "|"
        let list = call.getArray("list") ?? []
        work.async {
            var got: [(String, AnyObject?)] = []
            for item in list {
                guard let o = item as? [String: Any], let key = o["key"] as? String else { continue }
                got.append((key, StageRead.read(key, o["part"] as? [String: Any])))
            }
            self.ui(call) { s, _ in
                for (k, v) in got { s.lib[scope + k] = v ?? NSNull() }
                for f in s.figures.values { f.changed() }
            }
        }
    }

    @objc func track(_ call: CAPPluginCall) {
        let key = (call.getString("scope") ?? "") + "|t|" + (call.getString("key") ?? "")
        let t = StageTrack()
        t.n = max(1, call.getInt("n") ?? 1)
        t.d = stageTrackData(call.getArray("data") ?? [], t.n)
        t.faces = (call.getArray("faces") ?? []).map { ($0 as? String) ?? "" }
        if t.faces.isEmpty { t.faces = [""] }
        ui(call) { s, _ in s.lib[key] = t }
    }

    @objc func show(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0
        guard let r = call.getObject("rect") else { call.resolve(); return }
        let clip = call.getObject("clip")
        let dx = CGFloat(call.getDouble("dx") ?? 0), delay = CGFloat(call.getDouble("delay") ?? 0), ms = CGFloat(call.getDouble("ms") ?? 0)
        ui(call) { s, now in
            guard let f = s.figures[id] else { return }
            f.pop = call.getBool("pop") ?? false
            let p = self.at(s, f, call, r, clip)
            f.show(p.minX, p.minY, p.width, dx, delay, ms, now)
        }
    }

    @objc func move(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0
        guard let r = call.getObject("rect") else { call.resolve(); return }
        let clip = call.getObject("clip")
        ui(call) { s, now in
            guard let f = s.figures[id] else { return }
            let p = self.at(s, f, call, r, clip)
            let ms = CGFloat(call.getDouble("ms") ?? 0)
            if ms > 0 { f.glide(p.minX, p.minY, p.width, ms, now) } else { f.move(p.minX, p.minY, p.width) }
        }
    }

    /// On or off without forgetting it (stageAuto.ts: scrolling, a sheet over it, off screen).
    @objc func see(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, on = call.getBool("on") ?? true
        ui(call) { s, now in s.figures[id]?.see(on, now) }
    }

    @objc func hide(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, dx = CGFloat(call.getDouble("dx") ?? 0), ms = CGFloat(call.getDouble("ms") ?? 0)
        ui(call) { s, now in
            guard let f = s.figures[id] else { return }
            if ms <= 0 { s.figures.removeValue(forKey: id) } else { f.hide(dx, ms, now) }
        }
    }

    @objc func act(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, a = call.getString("a") ?? ""
        let o = call.options as? [String: Any] ?? [:]
        if a == "fire" { // decoded here, off the main thread
            let front = StagePlugin.png(call.getString("front"))
            ui(call) { s, now in s.figures[id]?.fire(o, front, now) }
            return
        }
        ui(call) { s, now in s.figures[id]?.act(a, o, now) }
    }

    @objc func flame(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0
        guard let r = call.getObject("rect"), let look = call.getObject("look") else { call.resolve(); return }
        let face = call.getBool("face") ?? false
        let col = { (k: String) in stageColor(look[k] as? String, .black) }
        let fire = StageFlame.Look(rim: col("rim"), top: col("top"), bottom: col("bottom"), inTop: col("inTop"), inBottom: col("inBottom"), core: col("core"))
        let gr = stageColor(call.getString("grey"), UIColor(white: 0.79, alpha: 1)), gi = stageColor(call.getString("greyIn"), UIColor(white: 0.91, alpha: 1))
        let grey = StageFlame.Look(rim: gr, top: gi, bottom: gi, inTop: gr, inBottom: gr, core: UIColor.white.cgColor)
        ui(call) { s, now in
            let f = StageFlame(fire: fire, grey: grey, face: face, now: now)
            let p = self.place(s, r)
            f.x = p.minX; f.y = p.minY; f.w = p.width; f.h = p.height
            s.flames[id] = f
        }
    }

    @objc func flameAt(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, t = CGFloat(call.getDouble("t") ?? 0)
        ui(call) { s, now in s.flames[id]?.at(t, now) }
    }

    @objc func flameOff(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, ms = CGFloat(call.getDouble("ms") ?? 0)
        ui(call) { s, now in
            guard let f = s.flames[id] else { return }
            if ms <= 0 { s.flames.removeValue(forKey: id) } else { f.setOff(ms, now) }
        }
    }

    /// The Light flying into the counter (celebrate.ts flyLight): from (x0, y0) to (x1, y1), CSS pixels of the page.
    @objc func fly(_ call: CAPPluginCall) {
        let g = { (k: String) in CGFloat(call.getDouble(k) ?? 0) }
        let x0 = g("x0"), y0 = g("y0"), x1 = g("x1"), y1 = g("y1"), n = max(1, min(40, call.getInt("n") ?? 6))
        let core = stageColor(call.getString("core"), .white), mid = stageColor(call.getString("mid"), .white), edge = stageColor(call.getString("edge"), .white)
        ui(call) { s, now in
            let o = self.place(s, ["x": 0, "y": 0, "w": 0, "h": 0])
            s.flies.append(StageFly(x0, y0, x1, y1, n, core: core, mid: mid, edge: edge, origin: o.origin, view: s.bounds, now: now))
        }
    }

    // ---------- the native tab bar (src/native/shellBar.ts)
    private var bar: ShellBar?
    private func barView() -> ShellBar? {
        if let b = bar, b.superview != nil { return b }
        guard let web = bridge?.webView, let parent = web.superview else { return nil }
        let b = ShellBar(frame: parent.bounds)
        b.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        b.onTap = { [weak self] i in self?.notifyListeners("barTap", data: ["i": i]) }
        // Above the page and the stage (characters never draw over the bar).
        if let s = stage, s.superview === parent { parent.insertSubview(b, aboveSubview: s) } else { parent.insertSubview(b, aboveSubview: web) }
        // Over the mushaf's own page (MushafView, 0) and the Learn page view (1), under kit sheets (2), whichever came first.
        b.layer.zPosition = 1.5
        bar = b
        return b
    }
    private static func png(_ b64: String?) -> CGImage? {
        guard let b = b64, let d = Data(base64Encoded: b, options: .ignoreUnknownCharacters) else { return nil }
        return UIImage(data: d)?.cgImage
    }

    /// The bar's pictures and places (decoded off the main thread).
    @objc func bar(_ call: CAPPluginCall) {
        let w = CGFloat(call.getDouble("w") ?? 0), h = CGFloat(call.getDouble("h") ?? 0), y = CGFloat(call.getDouble("y") ?? 0)
        let reduce = call.getBool("reduce") ?? false
        let bgS = call.getString("bg"), offS = call.getString("off"), onS = call.getString("on"), list = call.getArray("items") ?? []
        let top = CGFloat(call.getDouble("top") ?? 0), d = CGFloat(call.getDouble("dpr") ?? 1)
        work.async {
            guard let bg = StagePlugin.png(bgS) else { call.reject("no picture"); return }
            let offAll = StagePlugin.png(offS), onAll = StagePlugin.png(onS)
            var items: [ShellBar.Item] = []
            for x in list {
                guard let o = x as? [String: Any] else { continue }
                let it = ShellBar.Item()
                it.x = num(o["x"]); it.y = num(o["y"]); it.w = num(o["w"]); it.h = num(o["h"]); it.hy = num(o["hy"])
                // Each button cut out of the bar's two pictures (its place there: x, y + top), in their pixels.
                let r = CGRect(x: it.x * d, y: (it.y + top) * d, width: it.w * d, height: it.h * d).integral
                it.off = offAll?.cropping(to: r); it.on = onAll?.cropping(to: r)
                items.append(it)
            }
            DispatchQueue.main.async {
                guard let b = self.barView() else { call.reject("no page"); return }
                // The page's CSS pixels are the web view's points.
                let o = self.place(b, ["x": 0, "y": y, "w": 0, "h": 0])
                b.set(bg: bg, items: items, w: w, h: h, y: o.minY, reduce: reduce)
                call.resolve()
            }
        }
    }

    @objc func barState(_ call: CAPPluginCall) {
        let active = call.getInt("active") ?? -1, hidden = call.getBool("hidden") ?? false, hop = call.getBool("hop") ?? false
        DispatchQueue.main.async { self.barView()?.state(active: active, hidden: hidden, hop: hop); call.resolve() }
    }

    @objc func barOff(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.bar?.off(); call.resolve() }
    }

    /// The reward moments' particles (src/ui/sparks.ts): their box, colours (#aarrggbb) and whether light.
    @objc func sparks(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, lite = call.getBool("lite") ?? false
        guard let r = call.getObject("rect") else { call.resolve(); return }
        let cols = (call.getArray("colors") ?? []).map { stageColor($0 as? String, .white) }
        ui(call) { s, _ in
            let f = StageSparks(colors: cols, lite: lite)
            let p = self.place(s, r)
            f.x = p.minX; f.y = p.minY; f.w = p.width; f.h = p.height
            s.sparks[id] = f
        }
    }

    /// A burst, motes on / off, or off (fading over `ms`).
    @objc func sparksDo(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, a = call.getString("a") ?? ""
        let x = CGFloat(call.getDouble("x") ?? 0), y = CGFloat(call.getDouble("y") ?? 0)
        let power = CGFloat(call.getDouble("power") ?? 1), ms = CGFloat(call.getDouble("ms") ?? 0)
        let n = call.getInt("n") ?? 0, on = call.getBool("on") ?? false
        ui(call) { s, now in
            guard let f = s.sparks[id] else { return }
            if a == "burst" { f.burst(x, y, n, power) }
            else if a == "motes" { f.motes(on) }
            else if a == "off" { if ms <= 0 { s.sparks.removeValue(forKey: id) } else { f.setOff(ms, now) } }
        }
    }

    /// The live opening's pack (src/native/openingPack.ts): kept in a file, played by StageOpening from the next start.
    @objc func saveOpening(_ call: CAPPluginCall) {
        let pack = call.getString("pack") ?? ""
        work.async {
            do { try StageOpening.save(pack); call.resolve() } catch { call.reject(String(describing: error)) }
        }
    }

    // ---------- the Learn path's people (src/native/remoteFolk.ts, StageRemote)
    @objc func remote(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0
        let w = CGFloat(call.getDouble("w") ?? 1), h = CGFloat(call.getDouble("h") ?? 1)
        ui(call) { s, _ in if s.remotes[id] == nil { s.remotes[id] = StageRemote(w: w, h: h) } }
    }
    @objc func remoteDrop(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0
        ui(call) { s, _ in s.remotes.removeValue(forKey: id) }
    }
    /// A picture the frames use, by id (decoded off the main thread).
    @objc func remoteImg(_ call: CAPPluginCall) {
        let i = call.getInt("i") ?? 0, d = call.getString("d") ?? ""
        work.async {
            guard let im = StageRead.image(d) else { call.resolve(); return }
            self.ui(call) { s, _ in s.remoteImgs[i] = im }
        }
    }
    @objc func remoteFrames(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0
        let t0 = call.getDouble("t0") ?? 0, dt = call.getDouble("dt") ?? 50, pnow = call.getDouble("pnow") ?? 0
        let from = call.getBool("from") ?? false, still = call.getBool("still") ?? false
        let b64 = call.getString("data") ?? ""
        work.async {
            guard let data = Data(base64Encoded: b64) else { call.reject("bad frames"); return }
            let fs = StageRemote.decode(data)
            self.ui(call) { s, now in s.remotes[id]?.add(fs, t0: t0, dt: dt, from: from, still: still, pnow: pnow, now: now) }
        }
    }
    /// Where the people may draw: under the page's top bar, above its Continue button and the tab bar (CSS px).
    @objc func remoteBand(_ call: CAPPluginCall) {
        let top = CGFloat(call.getDouble("top") ?? 0), bottom = CGFloat(call.getDouble("bottom") ?? 1e6)
        ui(call) { s, _ in s.bandTop = top; s.bandBottom = bottom }
    }
    /// A living picture (src/native/livingNative.ts, StageLiving): its parts, their pictures' ids and loops, as JSON.
    @objc func remoteLiving(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, data = call.getString("data") ?? ""
        work.async {
            guard let lv = StageLiving(data) else { call.reject("bad picture"); return }
            self.ui(call) { s, now in
                let r = s.remotes[id] ?? StageRemote(w: 200, h: 200)
                s.remotes[id] = r
                lv.born = now
                r.living = lv
            }
        }
    }
    /// A person's place in the page (CSS px from its top left, scroll included), or off (something lies over them).
    @objc func remotePlace(_ call: CAPPluginCall) {
        let id = call.getInt("id") ?? 0, on = call.getBool("on") ?? false
        let x = CGFloat(call.getDouble("x") ?? 0), y = CGFloat(call.getDouble("y") ?? 0), w = CGFloat(call.getDouble("w") ?? 0)
        ui(call) { s, _ in
            guard let r = s.remotes[id] else { return }
            r.on = on
            if on { r.x = x; r.y = y; r.cw = w }
        }
    }

    @objc func stat(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let s = self.stage
            call.resolve(["frames": s?.frames ?? 0, "slow": s?.slow ?? 0, "worst": s?.worst ?? 0, "ms": s?.ms ?? 0])
            s?.frames = 0; s?.slow = 0; s?.worst = 0; s?.ms = 0
        }
    }
}

// ---------- the live opening (owner 2026-12-02, "OKAY MAKE IT LIVE NATIVE"; Android: StageOpening.java)
/// The launch screen played by the native character player with the user's own character, instead of opening.webp.
/// The page hands over a pack once (src/native/openingPack.ts: rig, pictures at the opening's size, the greeting as
/// numbers, the wordmark), kept in Application Support/opening/pack.json; from the next start it is read and decoded
/// off the main thread and played here (bench/launch.ts's choreography): he pops up out of his place, gives the salam,
/// looks up happy and holds, breathing and blinking, while "monaya" rises in under him, until the app is ready.
final class StageOpening {
    static let version = 1
    static let greetAt = 0.24
    var lib: [String: AnyObject] = [:]
    var scope = "", hold = "none", rig: StageRig!, feel: [CGFloat] = [0.8, 1.25, 0.75, 0.85, 0.8]
    var vb: [CGFloat] = [-160, -64, 520, 435]
    var word: StagePart?

    static func file() -> URL? {
        guard let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first else { return nil }
        return dir.appendingPathComponent("opening", isDirectory: true).appendingPathComponent("pack.json")
    }
    static func exists() -> Bool { file().map { FileManager.default.fileExists(atPath: $0.path) } ?? false }

    static func save(_ pack: String) throws {
        guard let data = pack.data(using: .utf8),
              let o = try JSONSerialization.jsonObject(with: data) as? [String: Any], (o["v"] as? Int) == version,
              let f = file() else { throw NSError(domain: "opening", code: 1) }
        try FileManager.default.createDirectory(at: f.deletingLastPathComponent(), withIntermediateDirectories: true)
        try data.write(to: f, options: .atomic)
    }

    /// The kept pack, decoded (call off the main thread), or nil.
    static func load() -> StageOpening? {
        guard let f = file(), let data = try? Data(contentsOf: f),
              let o = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any], (o["v"] as? Int) == version,
              let r = o["rig"] as? [String: Any] else { return nil }
        let p = StageOpening()
        p.scope = (o["scope"] as? String) ?? ""
        p.hold = (o["hold"] as? String) ?? "none"
        p.rig = StageRig(r)
        if let fe = o["feel"] as? [Any] { for i in 0..<min(5, fe.count) { p.feel[i] = num(fe[i], p.feel[i]) } }
        if let v = o["vb"] as? [Any], v.count == 4 { p.vb = v.map { num($0) } }
        let pre = p.scope + "|"
        for item in (o["parts"] as? [Any]) ?? [] {
            guard let x = item as? [String: Any], let key = x["key"] as? String else { continue }
            p.lib[pre + key] = StageRead.read(key, x["part"] as? [String: Any]) ?? NSNull()
        }
        for (k, v) in (o["tracks"] as? [String: Any]) ?? [:] {
            guard let x = v as? [String: Any] else { continue }
            let t = StageTrack()
            t.n = max(1, (x["n"] as? Int) ?? 1)
            t.d = stageTrackData((x["data"] as? [Any]) ?? [], t.n)
            t.faces = ((x["faces"] as? [Any]) ?? []).map { ($0 as? String) ?? "" }
            if t.faces.isEmpty { t.faces = [""] }
            p.lib[pre + "t|" + k] = t
        }
        p.word = StageRead.part(o["word"] as? [String: Any])
        guard p.lib[pre + "b|"] is StagePart, p.lib[pre + "h|"] is StagePart else { return nil }
        return p
    }

    /// Plays it on `layer` (the splash-coloured cover), the frame where opening.webp sat: centred, a little high.
    func play(on layer: UIView) {
        let b = layer.bounds
        let ratio = vb[3] / vb[2]
        let fw = min(b.width * 0.94, b.height * 0.66 / ratio), s = fw / vb[2]
        let left = (b.width - fw) / 2, top = (b.height - vb[3] * s) / 2 - 0.05 * b.height
        let ox = left - vb[0] * s, oy = top - vb[1] * s

        let view = StageView(frame: b)
        view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.lib = lib
        layer.addSubview(view)
        let now = StageView.now()
        let f = StageBendy(stage: view, scope: scope, rig: rig, feel: feel, bold: false, hold: hold, phase: 0)
        f.show(ox, oy, 200 * s, 0, 0, 0, now)
        f.act("face", ["key": "happy", "ms": 1e9], now)
        view.figures[1] = f

        // The pop: up out of his place with a little overshoot, from his feet.
        let px = ox + 100 * s, py = oy + 250 * s
        let about = { (k: CGFloat) in CGAffineTransform(translationX: px, y: py).scaledBy(x: k, y: k).translatedBy(x: -px, y: -py) }
        view.transform = about(0.01)
        view.kick()
        UIView.animate(withDuration: 0.3, delay: 0.02, usingSpringWithDamping: 0.6, initialSpringVelocity: 0, options: [], animations: {
            view.transform = .identity
        })
        // The salam, then happy again with the hand still on the heart until the app is ready.
        DispatchQueue.main.asyncAfter(deadline: .now() + StageOpening.greetAt) { [weak view, weak f] in
            let t = StageView.now()
            f?.act("play", ["key": "greet"], t)
            f?.act("face", ["key": "happy", "ms": 1e9], t)
            view?.kick()
        }
        // "monaya" rises in under him.
        if let w = word {
            let iv = UIImageView(image: UIImage(cgImage: w.bm))
            iv.frame = CGRect(x: ox + w.x * s, y: oy + w.y * s, width: w.w * s, height: w.h * s)
            iv.alpha = 0
            iv.transform = CGAffineTransform(translationX: 0, y: 10 * s).scaledBy(x: 0.9, y: 0.9)
            layer.addSubview(iv)
            UIView.animate(withDuration: 0.32, delay: 0.2, usingSpringWithDamping: 0.62, initialSpringVelocity: 0, options: [], animations: {
                iv.alpha = 1; iv.transform = .identity
            })
        }
    }

    /// How long it plays before it may leave (the greeting played out).
    static let minSeconds = greetAt + 1.15
}
