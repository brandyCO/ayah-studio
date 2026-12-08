import UIKit
import Capacitor

// Native mushaf page turning on the iPhone (src/native/mushafNative.ts; the Android twin is MushafView.java and
// MushafPlugin.java, bench/nmushaf.ts plays the same in a browser). A pan recogniser on the web view watches the finger
// beside the page; once a swipe is clearly sideways (UIKit's own start distance, before a long press would select) it
// takes it over — the page's touch is cancelled, as when a finger slides off — and the sheets move as layers on the
// phone's own compositor, whatever the page is busy with. Released past 22 % of the width or flung (0.35 pt/ms) they
// land on the next page in 140–300 ms carrying the finger's speed (cubic-bezier(.22,.8,.24,1), as the page's slide) and
// the page is told (`turn`); otherwise they spring back in 220 ms. The view stays over the page until the page says it
// shows the page landed on, then hides. A finger landing meanwhile is its own (chained flips).
//
// The sheets are the page's pictures of its own pages: the paper (with the sheet's shadow), the selection and the
// recited ayah's tint from each word's place, the ink, and the recited word in the accent colour (its own ink as a
// mask). A page with no picture yet shows the page's placeholder (15 soft lines). The page's CSS pixels are points.

private func mushafNum(_ v: Any?, _ def: CGFloat = 0) -> CGFloat {
    if let n = v as? NSNumber { return CGFloat(truncating: n) }
    if let d = v as? Double { return CGFloat(d) }
    return def
}

/// "#aarrggbb" / "#rrggbb" → a colour.
private func mushafColor(_ s: String?, _ def: UIColor) -> CGColor {
    guard let s = s, s.hasPrefix("#") else { return def.cgColor }
    let h = String(s.dropFirst())
    guard let v = UInt64(h, radix: 16) else { return def.cgColor }
    var a: CGFloat = 1
    if h.count == 8 { a = CGFloat((v >> 24) & 255) / 255 } else if h.count != 6 { return def.cgColor }
    let r = CGFloat((v >> 16) & 255) / 255, g = CGFloat((v >> 8) & 255) / 255, b = CGFloat(v & 255) / 255
    return UIColor(red: r, green: g, blue: b, alpha: a).cgColor
}

/// A PNG decoded now (off the main thread), so its first frame on screen never waits for it.
private func mushafPicture(_ b64: String?) -> CGImage? {
    guard let b64 = b64, let data = Data(base64Encoded: b64), let ui = UIImage(data: data) else { return nil }
    if #available(iOS 15.0, *), let ready = ui.preparingForDisplay(), let cg = ready.cgImage { return cg }
    return ui.cgImage
}

/// The paper with the grain tile repeated over the sheet inside its shadow margin (pixels; noise, so which way up the
/// tiles start does not show).
private func mushafGrained(_ paper: CGImage, _ tile: CGImage, m: CGFloat, w: CGFloat, h: CGFloat) -> CGImage? {
    let pw = paper.width, ph = paper.height
    guard pw > 0, ph > 0, let cx = CGContext(data: nil, width: pw, height: ph, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return nil }
    let d = CGFloat(pw) / max(1, w + 2 * m), at = (m * d).rounded()
    cx.draw(paper, in: CGRect(x: 0, y: 0, width: pw, height: ph))
    let page = CGRect(x: at, y: CGFloat(ph) - at - (h * d).rounded(), width: (w * d).rounded(), height: (h * d).rounded())
    cx.clip(to: page)
    cx.draw(tile, in: CGRect(x: page.minX, y: page.minY, width: CGFloat(tile.width), height: CGFloat(tile.height)), byTiling: true)
    return cx.makeImage()
}

private let mushafSlide: (CGFloat) -> CGFloat = { x in
    // cubic-bezier(.22,.8,.24,1)
    let x1: CGFloat = 0.22, y1: CGFloat = 0.8, x2: CGFloat = 0.24, y2: CGFloat = 1
    if x <= 0 { return 0 }
    if x >= 1 { return 1 }
    let cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
    let cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
    var t = x
    for _ in 0..<8 {
        let X = ((ax * t + bx) * t + cx) * t - x
        let d = (3 * ax * t + 2 * bx) * t + cx
        if abs(d) < 1e-6 { break }
        t -= X / d
    }
    t = max(0, min(1, t))
    return ((ay * t + by) * t + cy) * t
}

final class MushafPic { var ink: CGImage; var words: [CGFloat] = []; var bas: [CGFloat] = []; var w: CGFloat = 0, h: CGFloat = 0
    init(ink: CGImage) { self.ink = ink } }

/// One sheet on the screen: paper, highlights, ink, the recited word.
private final class MushafSheet {
    let box = CALayer(), paper = CALayer(), sel = CAShapeLayer(), play = CAShapeLayer(), ink = CALayer(), inkMask = CAShapeLayer()
    let word = CALayer(), wordMask = CALayer(), skel = CAShapeLayer()
    var page = 0
    init() {
        for l in [box, paper, ink, word, wordMask] as [CALayer] { l.actions = ["position": NSNull(), "bounds": NSNull(), "contents": NSNull(), "hidden": NSNull(), "frame": NSNull(), "path": NSNull(), "backgroundColor": NSNull(), "mask": NSNull()] }
        for l in [sel, play, inkMask, skel] { l.actions = ["path": NSNull(), "fillColor": NSNull(), "hidden": NSNull(), "position": NSNull(), "bounds": NSNull(), "frame": NSNull()] }
        paper.contentsGravity = .resize; ink.contentsGravity = .resize; wordMask.contentsGravity = .resize
        inkMask.fillRule = .evenOdd
        word.masksToBounds = true
        word.mask = wordMask
        box.addSublayer(paper); box.addSublayer(skel); box.addSublayer(sel); box.addSublayer(play); box.addSublayer(ink); box.addSublayer(word)
    }
}

final class MushafView: UIView, UIGestureRecognizerDelegate {
    // From the page (Mushaf.arm), in points of this view.
    var on = false, ready = false, reduce = false
    var page = 1, count = 604, jsTurn = 0
    var rect = CGRect.zero, gap: CGFloat = 16
    var playSAW: [Int]? = nil, selSLH: [Int]? = nil
    var cPlay = UIColor.clear.cgColor, cWord = UIColor.black.cgColor, cSel = UIColor.clear.cgColor, cBack = UIColor.black.cgColor, cSkel = UIColor.clear.cgColor
    var paper: CGImage?; var pm: CGFloat = 0, pw: CGFloat = 0, ph: CGFloat = 0
    var pics: [Int: MushafPic] = [:]
    // The reader at rest (step 3): the page says nothing moves on it, so the phone draws it; the page's own overlays
    // over the pages (pills, hints, toasts) are left out of the drawing so they show (points of this view).
    var rest = false, holes: [CGRect] = []
    private let holeMask = CAShapeLayer()
    var onTurn: ((Int, Int) -> Void)?, onMoving: ((Bool) -> Void)?

    private enum Mode { case idle, drag, settle, hold }
    private var mode = Mode.idle
    private var cur = 1, turn = 0
    private var off: CGFloat = 0
    private var animT: CFTimeInterval = 0, holdT: CFTimeInterval = 0, animFrom: CGFloat = 0, animTo: CGFloat = 0, animMs: CGFloat = 220
    private var animTarget = 1
    private var link: CADisplayLink?
    private var downAt: CFTimeInterval = 0
    // A finger of our own (chained flips): its start and speed, as the page measures it (selection.ts).
    private var ownX: CGFloat = 0, trackX: CGFloat = 0, trackV: CGFloat = 0, trackT: CFTimeInterval = 0
    private let back = CALayer()
    private var sheets: [MushafSheet] = [MushafSheet(), MushafSheet(), MushafSheet()]
    // The smoothness meter (Mushaf.stat).
    var frames = 0, slow = 0; var worst: CGFloat = 0, ms: CGFloat = 0
    private var lastF: CFTimeInterval = 0
    let pan = UIPanGestureRecognizer()

    override init(frame: CGRect) {
        super.init(frame: frame)
        isOpaque = false; backgroundColor = .clear
        isAccessibilityElement = false; accessibilityElementsHidden = true
        isHidden = true; isUserInteractionEnabled = false
        back.actions = ["frame": NSNull(), "backgroundColor": NSNull(), "position": NSNull(), "bounds": NSNull()]
        back.masksToBounds = true
        layer.addSublayer(back)
        for s in sheets { back.addSublayer(s.box) }
        pan.delegate = self
        pan.maximumNumberOfTouches = 1
        pan.cancelsTouchesInView = true
        pan.delaysTouchesBegan = false
        pan.delaysTouchesEnded = false
        pan.addTarget(self, action: #selector(panned(_:)))
    }
    required init?(coder: NSCoder) { fatalError("not from a storyboard") }

    private func valid(_ p: Int) -> Bool { p >= 1 && p <= count }
    private static func now() -> CFTimeInterval { CACurrentMediaTime() }

    // ---------- from the page

    func armed() {
        if jsTurn >= turn {
            if mode == .hold && page == cur && ready { hide() }
            else if mode == .idle { cur = page }
        }
        for k in pics.keys where abs(k - cur) > 3 && abs(k - page) > 2 { pics.removeValue(forKey: k) }
        if mode != .idle { compose() } else { atRest() }
    }
    func changed() { if mode != .idle { compose() } else { atRest() } }

    private func restOk() -> Bool { on && rest && ready && paper != nil && pics[page] != nil && cur == page && jsTurn >= turn }
    /** At rest: up and drawing the page (touches go on to the page under it), or out of the way. */
    private func atRest() {
        guard mode == .idle else { return }
        if !restOk() { isHidden = true; return }
        isHidden = false; isUserInteractionEnabled = false
        compose()
        let m = CGMutablePath()
        m.addRect(CGRect(origin: .zero, size: rect.size))
        for h in holes { m.addRect(h.offsetBy(dx: -rect.minX, dy: -rect.minY)) }
        CATransaction.begin(); CATransaction.setDisableActions(true)
        holeMask.fillRule = .evenOdd; holeMask.path = m; holeMask.frame = CGRect(origin: .zero, size: rect.size)
        back.mask = holes.isEmpty ? nil : holeMask
        CATransaction.commit()
    }

    func clearAll() {
        on = false
        hide()
        pics.removeAll(); paper = nil
        for s in sheets { s.ink.contents = nil; s.paper.contents = nil; s.wordMask.contents = nil; s.page = 0 }
    }

    private func show() {
        isHidden = false; isUserInteractionEnabled = true
        back.mask = nil
        compose()
        if link == nil {
            let l = CADisplayLink(target: self, selector: #selector(tick(_:)))
            if #available(iOS 15.0, *) { l.preferredFrameRateRange = CAFrameRateRange(minimum: 60, maximum: 120, preferred: 120) }
            l.add(to: .main, forMode: .common)
            link = l
        }
    }

    private func hide() {
        let was = mode != .idle
        mode = .idle; off = 0
        link?.invalidate(); link = nil
        isHidden = true; isUserInteractionEnabled = false
        lastF = 0
        if was { onMoving?(false) }
        atRest()
    }

    // ---------- the finger beside the page (the web view's pan recogniser)

    func gestureRecognizer(_ g: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
        downAt = touch.timestamp
        return true
    }
    func gestureRecognizer(_ g: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool { true }
    override func gestureRecognizerShouldBegin(_ g: UIGestureRecognizer) -> Bool {
        guard g === pan else { return super.gestureRecognizerShouldBegin(g) }
        guard on, mode == .idle, paper != nil, pics[cur] != nil else { return false }
        let v = pan.velocity(in: self), t = pan.translation(in: self)
        let start = CGPoint(x: pan.location(in: self).x - t.x, y: pan.location(in: self).y - t.y)
        guard rect.contains(start), !holes.contains(where: { $0.contains(start) }) else { return false }
        if Self.now() - downAt > 0.4 { return false } // a long press: the page's selection
        let dx = abs(t.x) > 0.5 || abs(t.y) > 0.5 ? abs(t.x) : abs(v.x), dy = abs(t.x) > 0.5 || abs(t.y) > 0.5 ? abs(t.y) : abs(v.y)
        return dx > dy
    }

    @objc private func panned(_ g: UIPanGestureRecognizer) {
        switch g.state {
        case .began:
            mode = .drag
            onMoving?(true)
            follow(g.translation(in: self).x)
            show()
        case .changed:
            follow(g.translation(in: self).x)
        case .ended, .cancelled, .failed:
            if mode == .drag { release(g.translation(in: self).x, g.velocity(in: self).x / 1000, cancelled: g.state != .ended) }
        default: break
        }
    }

    private func follow(_ dx: CGFloat) { off = valid(cur + (dx > 0 ? 1 : -1)) ? dx : dx * 0.25 }

    // While a sheet lands (or the page has not caught up), a finger on the pages is ours: no page under it to touch.
    override func point(inside p: CGPoint, with e: UIEvent?) -> Bool { mode != .idle && rect.contains(p) }
    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let t = touches.first, mode == .settle || mode == .hold else { return }
        if mode == .settle { land() }
        let wasIdle = mode == .idle
        let x = t.location(in: self).x
        ownX = x; trackX = x; trackT = t.timestamp; trackV = 0
        off = 0; mode = .drag
        show()
        if wasIdle { onMoving?(true) }
    }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let t = touches.first, mode == .drag, pan.state == .possible || pan.state == .failed else { return }
        let x = t.location(in: self).x, dt = CGFloat((t.timestamp - trackT) * 1000)
        if dt > 0 { trackV = 0.7 * ((x - trackX) / dt) + 0.3 * trackV; trackX = x; trackT = t.timestamp }
        follow(x - ownX)
    }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) { ownUp(touches, cancelled: false) }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) { ownUp(touches, cancelled: true) }
    private func ownUp(_ touches: Set<UITouch>, cancelled: Bool) {
        guard let t = touches.first, mode == .drag, pan.state == .possible || pan.state == .failed else { return }
        let v = (t.timestamp - trackT) * 1000 > 80 ? 0 : trackV
        release(t.location(in: self).x - ownX, v, cancelled: cancelled)
    }

    private func release(_ dx: CGFloat, _ v: CGFloat, cancelled: Bool) {
        let dir: Int = dx > 0 ? 1 : -1, target = cur + dir, W = rect.width + gap
        let fling = abs(v) > 0.35 && (v > 0 ? 1 : -1) == dir
        mode = .settle; animT = Self.now(); animFrom = off
        if !cancelled && valid(target) && (abs(dx) > W * 0.22 || fling) {
            let rest = max(0, W - abs(dx)), sp = abs(v)
            animMs = reduce ? 1 : min(300, max(140, sp > 0.3 ? (rest / sp) * 1.6 : 160 + 140 * (rest / W))).rounded()
            animTo = CGFloat(dir) * W; animTarget = target
            turn += 1
            onTurn?(target, turn)
        } else { animMs = reduce ? 1 : 220; animTo = 0; animTarget = cur }
    }

    private func land() {
        off = 0
        if animTarget != cur {
            cur = animTarget; mode = .hold; holdT = Self.now()
            if jsTurn >= turn && page == cur && ready { hide() } else { compose() }
        } else { hide() }
    }

    @objc private func tick(_ l: CADisplayLink) {
        let t = l.timestamp
        if lastF != 0 { let d = CGFloat((t - lastF) * 1000); frames += 1; ms += d; if d > 20 { slow += 1 }; if d > worst { worst = d } }
        lastF = t
        if mode == .settle {
            let p = min(1, CGFloat((Self.now() - animT) * 1000) / max(1, animMs))
            off = animFrom + (animTo - animFrom) * mushafSlide(p)
            if p >= 1 { land() }
            if mode == .idle { return }
        }
        if mode == .hold && Self.now() - holdT > 2.5 { hide(); return } // the page never answered: its own page shows
        place()
    }

    // ---------- the sheets

    /** Which page each sheet shows, and what is drawn on it (only when that changes). */
    private func compose() {
        CATransaction.begin(); CATransaction.setDisableActions(true)
        back.frame = rect
        back.backgroundColor = cBack
        let want = [cur - 1, cur, cur + 1]
        // Keep a sheet already showing a page it still shows (no change of contents mid-swipe).
        var free = sheets.filter { !want.contains($0.page) }
        for q in want {
            var sheet: MushafSheet? = sheets.first(where: { $0.page == q })
            if sheet == nil, !free.isEmpty { sheet = free.removeFirst() }
            guard let s = sheet else { continue }
            s.page = q
            fill(s, q)
        }
        CATransaction.commit()
        place()
    }

    private func fill(_ s: MushafSheet, _ q: Int) {
        let w = rect.width, h = rect.height
        s.box.isHidden = !valid(q)
        s.box.bounds = CGRect(x: 0, y: 0, width: w, height: h)
        s.box.anchorPoint = .zero
        s.paper.contents = paper
        s.paper.frame = CGRect(x: -pm, y: -pm, width: pw + 2 * pm, height: ph + 2 * pm)
        guard let p = pics[q] else {
            // The page's own placeholder: 15 soft lines.
            let path = CGMutablePath(), lh = (h - 36) / 15, hh = max(10, (h / 15) * 0.32)
            for i in 0..<15 {
                let lw = (w - 44) * (i == 14 ? 0.58 : 1)
                path.addRoundedRect(in: CGRect(x: (w - lw) / 2, y: 18 + lh * (CGFloat(i) + 0.5) - hh / 2, width: lw, height: hh), cornerWidth: hh / 2, cornerHeight: hh / 2)
            }
            s.skel.path = path; s.skel.fillColor = cSkel; s.skel.isHidden = false
            s.ink.contents = nil; s.word.isHidden = true; s.sel.isHidden = true; s.play.isHidden = true
            return
        }
        s.skel.isHidden = true
        let wd = p.words
        // The selection (styles.css .w.sel: its background and a 2 px ring, 4 px corners).
        if let sl = selSLH, sl.count == 3 {
            let path = CGMutablePath()
            var i = 0
            while i + 8 < wd.count {
                let a = Int(wd[i + 1])
                if Int(wd[i]) == sl[0] && a >= sl[1] && a <= sl[2] { path.addRoundedRect(in: CGRect(x: wd[i + 3] - 2, y: wd[i + 4] - 2, width: wd[i + 5] + 4, height: wd[i + 6] + 4), cornerWidth: 6, cornerHeight: 6) }
                i += 9
            }
            s.sel.path = path; s.sel.fillColor = cSel; s.sel.isHidden = false
        } else { s.sel.isHidden = true }
        // The recited ayah's tint, and the recited word's place.
        var wordRect: CGRect? = nil
        if let pl = playSAW, pl.count == 3 {
            let path = CGMutablePath()
            if pl[1] == 0 {
                var i = 0
                while i + 4 < p.bas.count { if Int(p.bas[i]) == pl[0] { path.addRect(CGRect(x: p.bas[i + 1], y: p.bas[i + 2], width: p.bas[i + 3], height: p.bas[i + 4])) }; i += 5 }
            } else {
                var i = 0
                while i + 8 < wd.count {
                    if Int(wd[i]) == pl[0] && Int(wd[i + 1]) == pl[1] {
                        path.addRect(CGRect(x: wd[i + 3], y: wd[i + 4], width: wd[i + 5], height: wd[i + 6]))
                        if pl[2] > 0 && Int(wd[i + 2]) == pl[2] { wordRect = CGRect(x: wd[i + 3], y: wd[i + 7], width: wd[i + 5], height: wd[i + 8]) }
                    }
                    i += 9
                }
            }
            s.play.path = path; s.play.fillColor = cPlay; s.play.isHidden = false
        } else { s.play.isHidden = true }
        s.ink.contents = p.ink
        s.ink.frame = CGRect(x: 0, y: 0, width: p.w, height: p.h)
        // A picture made for another page size (its new one is on its way): scaled to the page as it is now, never left
        // smaller than its paper, which read as a squashed page.
        if pw > 0, ph > 0, abs(p.w - pw) > 1 || abs(p.h - ph) > 1 {
            let k = min(pw / p.w, ph / p.h)
            s.ink.frame = CGRect(x: (pw - p.w * k) / 2, y: 0, width: p.w * k, height: p.h * k)
            s.ink.mask = nil; s.word.isHidden = true; s.sel.isHidden = true; s.play.isHidden = true
            return
        }
        if let wr = wordRect {
            // The ink without the word, then the word's own ink in the accent colour.
            let m = CGMutablePath()
            m.addRect(CGRect(x: -1, y: -1, width: p.w + 2, height: p.h + 2)); m.addRect(wr)
            s.inkMask.path = m; s.inkMask.frame = s.ink.bounds
            s.ink.mask = s.inkMask
            s.word.frame = wr; s.word.backgroundColor = cWord; s.word.isHidden = false
            s.wordMask.contents = p.ink
            s.wordMask.frame = CGRect(x: -wr.minX, y: -wr.minY, width: p.w, height: p.h)
        } else {
            s.ink.mask = nil
            s.word.isHidden = true
        }
    }

    /** Where each sheet is now (the only thing that changes while a sheet moves). */
    private func place() {
        CATransaction.begin(); CATransaction.setDisableActions(true)
        let W = rect.width + gap
        for s in sheets where s.page != 0 {
            s.box.position = CGPoint(x: CGFloat(cur - s.page) * W + off, y: 0)
        }
        CATransaction.commit()
    }
}

public class MushafPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MushafPlugin"
    public let jsName = "Mushaf"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "arm", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "paper", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "page", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "off", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stat", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "font", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fonts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "draw", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "view", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "viewOff", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "words", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "lines", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "scrollTo", returnType: CAPPluginReturnPromise),
    ]
    private var view: MushafView?
    private let work = DispatchQueue(label: "mushaf.decode", qos: .userInitiated)

    /// Right above the web view (the characters' stage and the native tab bar stay above it); its pan recogniser on
    /// the web view, so it sees the finger beside the page.
    private func mushafView() -> MushafView? {
        if let v = view, v.superview != nil { return v }
        guard let web = bridge?.webView, let parent = web.superview else { return nil }
        let v = MushafView(frame: parent.bounds)
        v.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        parent.insertSubview(v, aboveSubview: web)
        web.addGestureRecognizer(v.pan)
        v.onTurn = { [weak self] p, t in self?.notifyListeners("turn", data: ["page": p, "turn": t]) }
        v.onMoving = { [weak self] on in self?.notifyListeners("moving", data: ["on": on]) }
        view = v
        return v
    }

    @objc func arm(_ call: CAPPluginCall) {
        let o = call.options ?? [:]
        DispatchQueue.main.async {
            guard let v = self.mushafView() else { call.resolve(); return }
            let origin = self.bridge?.webView.map { $0.convert(CGPoint.zero, to: v) } ?? .zero
            let inset = self.bridge?.webView?.scrollView.adjustedContentInset ?? .zero
            v.rect = CGRect(x: mushafNum(o["x"]) + origin.x + inset.left, y: mushafNum(o["y"]) + origin.y + inset.top, width: mushafNum(o["w"]), height: mushafNum(o["h"]))
            v.gap = mushafNum(o["gap"], 16)
            v.on = (o["on"] as? Bool) ?? false
            v.ready = (o["ready"] as? Bool) ?? false
            v.reduce = (o["reduce"] as? Bool) ?? false
            v.page = Int(mushafNum(o["page"], 1)); v.count = Int(mushafNum(o["count"], 604)); v.jsTurn = Int(mushafNum(o["turn"]))
            v.playSAW = (o["play"] as? [Any])?.map { Int(mushafNum($0)) }
            v.selSLH = (o["sel"] as? [Any])?.map { Int(mushafNum($0)) }
            v.rest = (o["rest"] as? Bool) ?? false
            let hs = (o["holes"] as? [Any])?.map { mushafNum($0) } ?? []
            v.holes = stride(from: 0, to: hs.count - 3, by: 4).map { CGRect(x: hs[$0] + origin.x + inset.left, y: hs[$0 + 1] + origin.y + inset.top, width: hs[$0 + 2], height: hs[$0 + 3]) }
            if let c = o["colors"] as? [String: Any] {
                v.cPlay = mushafColor(c["play"] as? String, .clear); v.cWord = mushafColor(c["word"] as? String, .black)
                v.cSel = mushafColor(c["sel"] as? String, .clear); v.cBack = mushafColor(c["back"] as? String, .black)
                v.cSkel = mushafColor(c["skel"] as? String, .clear)
            }
            v.armed()
            call.resolve()
        }
    }

    // Light mode's fine paper grain: a tile at the screen's scale (`gsig` names it, "" none), sent once and tiled here
    // over each paper the page sends, so a sheet is one picture in light mode as in dark (baked in by the page it made
    // 3.4 MB of noise, encoded again at every send). Touched only on `work`.
    private var grainTile: CGImage?, grainSig = ""

    @objc func paper(_ call: CAPPluginCall) {
        let png = call.getString("png"), m = CGFloat(call.getDouble("m") ?? 0), w = CGFloat(call.getDouble("w") ?? 0), h = CGFloat(call.getDouble("h") ?? 0)
        let back = call.getString("back"), gsig = call.getString("gsig"), gdata = call.getString("grain")
        work.async {
            if let g = mushafPicture(gdata) { self.grainTile = g; self.grainSig = gsig ?? "" }
            else if gsig == "" { self.grainTile = nil; self.grainSig = "" }
            let wants = !(gsig ?? "").isEmpty, need = wants && (self.grainTile == nil || gsig != self.grainSig)
            guard var im = mushafPicture(png) else { call.reject("no picture"); return }
            if wants && !need, let tile = self.grainTile, let both = mushafGrained(im, tile, m: m, w: w, h: h) { im = both }
            DispatchQueue.main.async {
                guard let v = self.mushafView() else { call.resolve(["need": need]); return }
                v.paper = im; v.pm = m; v.pw = w; v.ph = h; v.cBack = mushafColor(back, .black)
                v.changed()
                call.resolve(["need": need])
            }
        }
    }

    @objc func page(_ call: CAPPluginCall) {
        let png = call.getString("png"), n = call.getInt("page") ?? 0
        let w = CGFloat(call.getDouble("w") ?? 0), h = CGFloat(call.getDouble("h") ?? 0)
        let words = (call.getArray("words") ?? []).map { mushafNum($0) }, bas = (call.getArray("bas") ?? []).map { mushafNum($0) }
        work.async {
            guard let im = mushafPicture(png) else { call.reject("no picture"); return }
            let p = MushafPic(ink: im)
            p.words = words; p.bas = bas; p.w = w; p.h = h
            DispatchQueue.main.async {
                guard let v = self.mushafView() else { call.resolve(); return }
                v.pics[n] = p
                v.changed()
                call.resolve()
            }
        }
    }

    @objc func off(_ call: CAPPluginCall) {
        DispatchQueue.main.async { self.view?.clearAll(); call.resolve() }
    }

    @objc func stat(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let v = self.view
            call.resolve(["frames": v?.frames ?? 0, "slow": v?.slow ?? 0, "worst": Double(v?.worst ?? 0), "ms": Double(v?.ms ?? 0)])
            v?.frames = 0; v?.slow = 0; v?.worst = 0; v?.ms = 0
        }
    }

    // --- page fonts for the native reader (MushafFonts; src/native/qcfTtf.ts) ---

    @objc func font(_ call: CAPPluginCall) {
        let page = call.getInt("page") ?? 0
        let keep = call.getInt("keep") ?? 60
        guard let b64 = call.getString("ttf"), let data = Data(base64Encoded: b64, options: .ignoreUnknownCharacters) else {
            call.reject("no font"); return
        }
        DispatchQueue.global(qos: .utility).async {
            do { try MushafFonts.put(page: page, ttf: data, keep: keep); call.resolve() }
            catch { call.reject(String(describing: error)) }
        }
    }

    @objc func fonts(_ call: CAPPluginCall) {
        DispatchQueue.global(qos: .utility).async { call.resolve(["pages": MushafFonts.pages()]) }
    }

    /// A page laid out and drawn by the phone itself (MushafPage) from the bundled page file and its TTF page font, in
    /// place of the page's picture of it. Rejects "no font" when the TTF is not on the phone yet (the page then sends
    /// its picture).
    @objc func draw(_ call: CAPPluginCall) {
        let n = call.getInt("page") ?? 0
        let w = CGFloat(call.getDouble("w") ?? 0), h = CGFloat(call.getDouble("h") ?? 0)
        let dpr = CGFloat(call.getDouble("dpr") ?? 1), lh = CGFloat(call.getDouble("lh") ?? 0)
        let c = call.getObject("colors") ?? [:]
        work.async {
            guard let face = MushafFonts.face(n) else { call.reject("no font"); return }
            do {
                let ink = MushafPage.Ink(ink: mushafColor(c["ink"] as? String, .black), frameLine: mushafColor(c["frameLine"] as? String, .black),
                                         frameOutline: mushafColor(c["frameOutline"] as? String, .black), frameFill: mushafColor(c["frameFill"] as? String, .clear))
                let L = try MushafPage.layout(n, try MushafPage.data(n), face, w, h, lh)
                let im = try MushafPage.draw(L, face, ink, w, h, dpr)
                let p = MushafPic(ink: im)
                (p.words, p.bas) = MushafPage.flat(L)
                p.w = w; p.h = h
                DispatchQueue.main.async {
                    guard let v = self.mushafView() else { call.resolve(); return }
                    v.pics[n] = p
                    v.changed()
                    call.resolve(["f": Double(L.f), "lh": Double(L.lh), "words": L.words.count])
                }
            } catch { call.reject(String(describing: error)) } // the page sends its picture instead
        }
    }
}

/// The QCF V2 page fonts for the native mushaf reader, as TTF (src/native/qcfTtf.ts unpacks the woff2 already on the
/// phone). Kept in Caches/qcf-ttf/p{page}.ttf, the oldest let go beyond `keep`; fonts of the pages in use stay loaded.
enum MushafFonts {
    private static let lock = NSLock()
    private static var faces: [Int: CGFont] = [:]
    private static var order: [Int] = []

    static var dir: URL {
        let d = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("qcf-ttf", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }
    private static func file(_ page: Int) -> URL { dir.appendingPathComponent("p\(page).ttf") }

    static func put(page: Int, ttf: Data, keep: Int) throws {
        guard page >= 1, page <= 604, ttf.count >= 12 else { throw NSError(domain: "Mushaf", code: 1, userInfo: [NSLocalizedDescriptionKey: "page font \(page)"]) }
        lock.lock(); defer { lock.unlock() }
        try ttf.write(to: file(page), options: .atomic)
        faces[page] = nil; metrics[page] = nil
        trim(max(4, keep))
    }

    private static func trim(_ keep: Int) {
        let fm = FileManager.default
        guard let all = try? fm.contentsOfDirectory(at: dir, includingPropertiesForKeys: [.contentModificationDateKey]) else { return }
        let ttfs = all.filter { $0.pathExtension == "ttf" }
        guard ttfs.count > keep else { return }
        let date = { (u: URL) -> Date in (try? u.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate) ?? .distantPast }
        for u in ttfs.sorted(by: { date($0) < date($1) }).prefix(ttfs.count - keep) {
            try? fm.removeItem(at: u)
            if let p = Int(u.deletingPathExtension().lastPathComponent.dropFirst()) { faces[p] = nil }
        }
    }

    static func pages() -> [Int] {
        lock.lock(); defer { lock.unlock() }
        let all = (try? FileManager.default.contentsOfDirectory(atPath: dir.path)) ?? []
        return all.compactMap { $0.hasSuffix(".ttf") ? Int($0.dropFirst().dropLast(4)) : nil }
    }

    private static var metrics: [Int: (CGFloat, CGFloat, CGFloat)] = [:]

    /// A page's font with its units per em and hhea ascent / descent (read from the file's tables), or nil.
    static func face(_ page: Int) -> MushafPage.Face? {
        guard let f = font(page) else { return nil }
        lock.lock(); defer { lock.unlock() }
        if let m = metrics[page] { return MushafPage.Face(font: f, upm: m.0, asc: m.1, desc: m.2) }
        guard let d = try? Data(contentsOf: file(page)), d.count > 12 else { return nil }
        let b = [UInt8](d)
        func u16(_ o: Int) -> Int { o + 1 < b.count ? Int(b[o]) << 8 | Int(b[o + 1]) : 0 }
        func i16(_ o: Int) -> Int { let v = u16(o); return v >= 0x8000 ? v - 0x10000 : v }
        func u32(_ o: Int) -> Int { u16(o) << 16 | u16(o + 2) }
        var head = -1, hhea = -1
        for i in 0..<u16(4) {
            let o = 12 + 16 * i
            guard o + 16 <= b.count else { break }
            let tag = String(bytes: b[o..<o + 4], encoding: .ascii)
            if tag == "head" { head = u32(o + 8) }
            if tag == "hhea" { hhea = u32(o + 8) }
        }
        guard head >= 0, hhea >= 0 else { return nil }
        let m = (CGFloat(u16(head + 18)), CGFloat(i16(hhea + 4)), CGFloat(-i16(hhea + 6)))
        metrics[page] = m
        return MushafPage.Face(font: f, upm: m.0, asc: m.1, desc: m.2)
    }

    /// A page's font, or nil when its TTF is not kept (the reader asks the page for it).
    static func font(_ page: Int) -> CGFont? {
        lock.lock(); defer { lock.unlock() }
        if let f = faces[page] { return f }
        let u = file(page)
        guard let provider = CGDataProvider(url: u as CFURL), let f = CGFont(provider) else { return nil }
        try? FileManager.default.setAttributes([.modificationDate: Date()], ofItemAtPath: u.path)
        faces[page] = f
        order.removeAll { $0 == page }; order.append(page)
        if order.count > 12 { faces[order.removeFirst()] = nil }
        return f
    }
}

// MARK: - A mushaf page laid out and drawn by the phone

/// A mushaf page laid out and drawn by the phone (going native, owner 2026-12-02), line for line as
/// src/native/mushafLayout.ts, the spec checked against the web reader (scripts/mushaf-layout-check.mjs: every word's
/// box within 0.1 CSS px; Android: MushafPage.java). The text is the page's own glyph codes from the bundled page file
/// (public/data/mushaf/p{N}.json) in its own QCF V2 page font (MushafFonts); surah names and the Bismillah are the
/// outlines of public/data/shapes/. Nothing is re-typed: a word is drawn whole, as one run of its codes. Points = CSS px.
enum MushafPage {
    struct Word { var s = 0, a = 0, p = 0; var text = ""; var x: CGFloat = 0, y: CGFloat = 0, w: CGFloat = 0, h: CGFloat = 0, base: CGFloat = 0, lineTop: CGFloat = 0, lineH: CGFloat = 0; var line = 0 }
    struct Frame { var s = 0; var x: CGFloat = 0, y: CGFloat = 0, w: CGFloat = 0, h: CGFloat = 0, r: CGFloat = 0, nameX: CGFloat = 0, nameBase: CGFloat = 0, namePx: CGFloat = 0 }
    struct Bas { var s = 0; var lineX: CGFloat = 0, lineY: CGFloat = 0, lineW: CGFloat = 0, lineH: CGFloat = 0, x: CGFloat = 0, y: CGFloat = 0, w: CGFloat = 0, h: CGFloat = 0 }
    final class Layout { var f: CGFloat = 0, lh: CGFloat = 0, height: CGFloat = 0, rowH: CGFloat = 0; var rows: [CGFloat] = []; var words: [Word] = []; var frames: [Frame] = []; var bas: [Bas] = [] }
    /// Path ops: 0 move x y, 1 line x y, 2 quad x1 y1 x y, 3 cubic x1 y1 x2 y2 x y, 4 close.
    struct Shape { var d: [CGFloat] = []; var upm: CGFloat = 1, asc: CGFloat = 0, desc: CGFloat = 0, adv: CGFloat = 0, w: CGFloat = 1, h: CGFloat = 1, mx: CGFloat? = nil, my: CGFloat? = nil } // mx / my: the ink's middle (font units, y up)
    enum Line { case header(Int), basmala(Int), text([(s: Int, a: Int, glyphs: String)]) }
    struct PageData { var lines: [Line] = []; var st: [Int] = [] }
    struct Face { let font: CGFont; let upm: CGFloat, asc: CGFloat, desc: CGFloat }
    struct Ink { var ink: CGColor, frameLine: CGColor, frameOutline: CGColor, frameFill: CGColor }

    private static let padY: CGFloat = 5, padX: CGFloat = 8, base: CGFloat = 30
    private static let lock = NSLock()
    private static var pages: [Int: PageData] = [:]
    private static var names: [Int: Shape] = [:]
    private static var basmalaShape: Shape?

    private static func asset(_ path: String) throws -> Any {
        guard let root = Bundle.main.resourceURL else { throw NSError(domain: "Mushaf", code: 2) }
        let data = try Data(contentsOf: root.appendingPathComponent("public/" + path))
        return try JSONSerialization.jsonObject(with: data)
    }

    static func data(_ page: Int) throws -> PageData {
        lock.lock(); defer { lock.unlock() }
        if let d = pages[page] { return d }
        guard let o = try asset("data/mushaf/p\(page).json") as? [String: Any], let ls = o["lines"] as? [[Any]] else { throw NSError(domain: "Mushaf", code: 3) }
        var d = PageData()
        for l in ls {
            if let k = l.first as? String {
                let n = Int(mushafNum(l.count > 1 ? l[1] : nil))
                d.lines.append(k == "h" ? .header(n) : .basmala(n))
                continue
            }
            var segs: [(s: Int, a: Int, glyphs: String)] = []
            for g in l { if let g = g as? [Any], g.count >= 3 { segs.append((Int(mushafNum(g[0])), Int(mushafNum(g[1])), (g[2] as? String) ?? "")) } }
            d.lines.append(.text(segs))
        }
        d.st = ((o["st"] as? [Any]) ?? []).map { Int(mushafNum($0)) }
        if pages.count > 12 { pages.removeAll() }
        pages[page] = d
        return d
    }

    private static func shape(_ o: [String: Any]) -> Shape {
        var s = Shape()
        s.d = ((o["d"] as? [Any]) ?? []).map { mushafNum($0) }
        s.upm = mushafNum(o["upm"], 1); s.asc = mushafNum(o["asc"]); s.desc = mushafNum(o["desc"]); s.adv = mushafNum(o["adv"]); if o["mx"] != nil, o["my"] != nil { s.mx = mushafNum(o["mx"]); s.my = mushafNum(o["my"]) }
        s.w = mushafNum(o["w"], 1); s.h = mushafNum(o["h"], 1)
        return s
    }

    static func name(_ surah: Int) -> Shape? {
        lock.lock(); defer { lock.unlock() }
        if let s = names[surah] { return s }
        guard let o = try? asset(String(format: "data/shapes/s%03d.json", surah)) as? [String: Any] else { return nil }
        let s = shape(o)
        if names.count > 16 { names.removeAll() }
        names[surah] = s
        return s
    }

    static func basmala() throws -> Shape {
        lock.lock(); defer { lock.unlock() }
        if let s = basmalaShape { return s }
        guard let o = try asset("data/shapes/bismillah.json") as? [String: Any] else { throw NSError(domain: "Mushaf", code: 4) }
        let s = shape(o)
        basmalaShape = s
        return s
    }

    // ---------- layout (mushafLayout.ts layoutPage)

    static func baselineIn(_ box: CGFloat, _ px: CGFloat, _ upm: CGFloat, _ asc: CGFloat, _ desc: CGFloat) -> CGFloat {
        let A = asc * px / upm, D = desc * px / upm
        return (box - px) / 2 + (px - (A + D)) / 2 + A
    }

    private static func ctLine(_ t: String, _ font: CTFont, _ color: CGColor? = nil) -> CTLine {
        var attrs: [NSAttributedString.Key: Any] = [NSAttributedString.Key(kCTFontAttributeName as String): font]
        if let c = color { attrs[NSAttributedString.Key(kCTForegroundColorAttributeName as String)] = c }
        return CTLineCreateWithAttributedString(NSAttributedString(string: t, attributes: attrs))
    }
    private static func measure(_ face: Face, _ t: String, _ px: CGFloat) -> CGFloat {
        CGFloat(CTLineGetTypographicBounds(ctLine(t, CTFontCreateWithGraphicsFont(face.font, px, nil, nil)), nil, nil, nil))
    }

    /// `lhGiven` > 0: the web reader's line height (the page fitted at another height); else from the page's height.
    static func layout(_ page: Int, _ d: PageData, _ face: Face, _ boxW: CGFloat, _ boxH: CGFloat, _ lhGiven: CGFloat) throws -> Layout {
        let opening = page <= 2
        let lh = lhGiven > 0 ? lhGiven : floor((boxH - 2 * padY) / 15)
        let inner = boxW - 2 * padX
        // Each text line's words in order (right to left on the page), with their ayah and word position.
        var lines: [[(s: Int, a: Int, p: Int, text: String)]] = []
        var k = 0
        for l in d.lines {
            guard case .text(let segs) = l else { continue }
            var ws: [(s: Int, a: Int, p: Int, text: String)] = []
            for sg in segs {
                var pos = k < d.st.count ? d.st[k] : 1
                k += 1
                for g in sg.glyphs.split(separator: " ", omittingEmptySubsequences: false) { ws.append((sg.s, sg.a, pos, String(g))); pos += 1 }
            }
            lines.append(ws)
        }
        let at30 = CTFontCreateWithGraphicsFont(face.font, base, nil, nil)
        var widest: CGFloat = 1
        for l in lines {
            var w: CGFloat = 0
            for x in l { w += CGFloat(CTLineGetTypographicBounds(ctLine(x.text, at30), nil, nil, nil)) }
            if opening { w += 0.25 * base * CGFloat(l.count - 1) }
            widest = max(widest, w.rounded()) // the reader measures with scrollWidth, a whole number
        }
        let width = inner * (opening ? 0.8 : 1)
        let L = Layout()
        let f = floor(min(base * width / widest, lh * 0.72) * 4) / 4
        L.f = f; L.lh = lh; L.height = boxH
        let n = CGFloat(d.lines.count)
        let room = boxH - 2 * padY
        let LH = n * lh > room ? room / n : lh // more lines than fit share the height (flex-shrink), fewer are centred
        L.rowH = LH
        var top = padY + (room - n * LH) / 2
        let left = padX, right = boxW - padX
        let wordBase = baselineIn(f, f, face.upm, face.asc, face.desc)
        let atF = CTFontCreateWithGraphicsFont(face.font, f, nil, nil)
        let bs = try basmala()
        var ti = 0, lineSurah = 0
        for l in d.lines {
            L.rows.append(top)
            switch l {
            case .header(let sn):
                lineSurah = sn
                let fw = inner - 12, fh = lh * 0.8, fx = left + 6, fy = top + (LH - fh) / 2, px = lh * 0.62
                let nm = name(sn)
                var fr = Frame(s: sn, x: fx, y: fy, w: fw, h: fh, r: fh / 2, nameX: fx + fw / 2,
                               nameBase: fy + (nm.map { baselineIn(fh, px, $0.upm, $0.asc, $0.desc) } ?? fh / 2), namePx: px)
                if let nm = nm, let mx = nm.mx, let my = nm.my { let k = px / nm.upm; fr.nameX += (nm.adv / 2 - mx) * k; fr.nameBase = fy + fh / 2 + my * k } // the ink centred
                L.frames.append(fr)
            case .basmala(let sn):
                let bh = lh * 0.8, bw = bh * bs.w / bs.h
                L.bas.append(Bas(s: lineSurah != 0 ? lineSurah : sn, lineX: left, lineY: top, lineW: inner, lineH: LH,
                                 x: left + (inner - bw) / 2, y: top + (LH - bh) / 2, w: bw, h: bh))
            case .text:
                let ws = lines[ti]; ti += 1
                let wd = ws.map { CGFloat(CTLineGetTypographicBounds(ctLine($0.text, atF), nil, nil, nil)) }
                let sum = wd.reduce(0, +)
                var gap: CGFloat = 0, x = right // x: the right edge of the next word (right to left)
                if opening { gap = 0.25 * f; let total = sum + gap * CGFloat(ws.count - 1); x = right - (inner - total) / 2 }
                else if ws.count > 1 && sum < inner { gap = (inner - sum) / CGFloat(ws.count - 1) }
                let y = top + (LH - f) / 2
                for (i, w) in ws.enumerated() {
                    x -= wd[i]
                    L.words.append(Word(s: w.s, a: w.a, p: w.p, text: w.text, x: x, y: y, w: wd[i], h: f, base: y + wordBase, lineTop: top, lineH: LH, line: L.rows.count - 1))
                    x -= gap
                }
            }
            top += LH
        }
        return L
    }

    // ---------- drawing (mushafLayout.ts drawPage): the ink layer MushafView turns

    static func trace(_ d: [CGFloat], _ ox: CGFloat, _ oy: CGFloat, _ sx: CGFloat, _ sy: CGFloat) -> CGPath {
        let p = CGMutablePath()
        var i = 0
        func pt(_ j: Int) -> CGPoint { CGPoint(x: ox + d[j] * sx, y: oy + d[j + 1] * sy) }
        while i < d.count {
            let op = Int(d[i]); i += 1
            switch op {
            case 0: p.move(to: pt(i)); i += 2
            case 1: p.addLine(to: pt(i)); i += 2
            case 2: p.addQuadCurve(to: pt(i + 2), control: pt(i)); i += 4
            case 3: p.addCurve(to: pt(i + 4), control1: pt(i), control2: pt(i + 2)); i += 6
            default: p.closeSubpath()
            }
        }
        return p
    }

    static func snap(_ v: CGFloat, _ dpr: CGFloat) -> CGFloat { (v * dpr).rounded() / dpr }

    /// The page's ink, at `dpr` pixels per point, on a clear picture (the paper is MushafView's).
    static func draw(_ L: Layout, _ face: Face, _ ink: Ink, _ boxW: CGFloat, _ boxH: CGFloat, _ dpr: CGFloat) throws -> CGImage {
        let W = max(1, Int((boxW * dpr).rounded())), H = max(1, Int((boxH * dpr).rounded()))
        guard let cx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(),
                                 bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { throw NSError(domain: "Mushaf", code: 5) }
        // CSS px with y down, like the web page.
        cx.translateBy(x: 0, y: CGFloat(H)); cx.scaleBy(x: dpr, y: -dpr)
        try drawInk(cx, L, face, ink, dpr, words: true)
        guard let im = cx.makeImage() else { throw NSError(domain: "Mushaf", code: 6) }
        return im
    }

    /// Frames, names and the Bismillah, then (with `words`) every word in the ink colour, onto a context in CSS px, y down.
    static func drawInk(_ cx: CGContext, _ L: Layout, _ face: Face, _ ink: Ink, _ dpr: CGFloat, words: Bool) throws {
        cx.setShouldAntialias(true)
        for fr in L.frames {
            // outline 1px, 2.5px outside; fill; border 1.5px inside the box (styles.css .surah-frame).
            let e: CGFloat = 3
            let ro = CGRect(x: fr.x - e, y: fr.y - e, width: fr.w + 2 * e, height: fr.h + 2 * e)
            let re = min(fr.r + e, ro.height / 2)
            cx.setStrokeColor(ink.frameOutline); cx.setLineWidth(1)
            cx.addPath(CGPath(roundedRect: ro, cornerWidth: re, cornerHeight: re, transform: nil)); cx.strokePath()
            cx.setFillColor(ink.frameFill)
            cx.addPath(CGPath(roundedRect: CGRect(x: fr.x, y: fr.y, width: fr.w, height: fr.h), cornerWidth: fr.r, cornerHeight: fr.r, transform: nil)); cx.fillPath()
            cx.setStrokeColor(ink.frameLine); cx.setLineWidth(1.5)
            let ri = CGRect(x: fr.x + 0.75, y: fr.y + 0.75, width: fr.w - 1.5, height: fr.h - 1.5), rr = max(0, min(fr.r - 0.75, ri.height / 2))
            cx.addPath(CGPath(roundedRect: ri, cornerWidth: rr, cornerHeight: rr, transform: nil)); cx.strokePath()
            if let nm = name(fr.s) {
                let k = fr.namePx / nm.upm
                cx.setFillColor(ink.ink)
                cx.addPath(trace(nm.d, fr.nameX - nm.adv * k / 2, snap(fr.nameBase, dpr), k, -k)); cx.fillPath(using: .winding)
            }
        }
        let bs = try basmala()
        for b in L.bas {
            cx.setFillColor(ink.ink)
            cx.addPath(trace(bs.d, b.x, b.y, b.w / bs.w, b.h / bs.h)); cx.fillPath(using: .winding)
        }
        guard words else { return }
        let font = CTFontCreateWithGraphicsFont(face.font, L.f, nil, nil)
        for w in L.words {
            cx.saveGState()
            cx.translateBy(x: w.x, y: snap(w.base, dpr))
            cx.scaleBy(x: 1, y: -1) // CoreText draws y up
            cx.textPosition = .zero
            CTLineDraw(ctLine(w.text, font, ink.ink), cx)
            cx.restoreGState()
        }
    }

    static func word(_ cx: CGContext, _ w: Word, _ font: CTFont, _ color: CGColor, _ dpr: CGFloat) {
        cx.saveGState()
        cx.translateBy(x: w.x, y: snap(w.base, dpr))
        cx.scaleBy(x: 1, y: -1) // CoreText draws y up
        cx.textPosition = .zero
        CTLineDraw(ctLine(w.text, font, color), cx)
        cx.restoreGState()
    }

    /// The words as MushafView takes them: [s, a, p, x, y, w, h, lineTop, lineHeight]…; Bismillah lines [s, x, y, w, h]….
    static func flat(_ L: Layout) -> (words: [CGFloat], bas: [CGFloat]) {
        var w: [CGFloat] = [], b: [CGFloat] = []
        for x in L.words { w += [CGFloat(x.s), CGFloat(x.a), CGFloat(x.p), x.x, x.y, x.w, x.h, x.lineTop, x.lineH] }
        for x in L.bas { b += [CGFloat(x.s), x.lineX, x.lineY, x.lineW, x.lineH] }
        return (w, b)
    }
}

// MARK: - Page views for Learn (src/native/mushafPageView.ts, whose drawView() is the spec; Android MushafPageView.java)

/// One or more pages laid out by MushafPage, stacked top to bottom in a rectangle over the web view and scrolled by
/// UIKit. Each word and line may carry a named state, drawn with the style the page sent; a tap reports the word's key
/// "s:a:p" (or none) with the page and line. Points = CSS px.
final class MushafPagesView: UIScrollView, UIScrollViewDelegate {
    struct Style { var bg, ring, ink, bar, underColor: CGColor?; var alpha: CGFloat = 1, underW: CGFloat = 1.5; var under: String? }
    final class Pg { let page: Int; let L: MushafPage.Layout; let face: MushafPage.Face; let top: CGFloat
        init(page: Int, L: MushafPage.Layout, face: MushafPage.Face, top: CGFloat) { self.page = page; self.L = L; self.face = face; self.top = top } }

    let id: String
    var dpr: CGFloat = 1, pageH: CGFloat = 0
    var paper: CGColor = UIColor.white.cgColor, ink = MushafPage.Ink(ink: UIColor.black.cgColor, frameLine: UIColor.black.cgColor, frameOutline: UIColor.black.cgColor, frameFill: UIColor.clear.cgColor)
    var styles: [String: Style] = [:]
    var words: [String: String] = [:], lines: [String: String] = [:]
    var onTap: ((String?, Int, Int) -> Void)?
    var onScroll: ((CGFloat) -> Void)?
    private var sheets: [MushafPageSheet] = []

    init(id: String) {
        self.id = id
        super.init(frame: .zero)
        delegate = self
        showsHorizontalScrollIndicator = false
        alwaysBounceVertical = false
        contentInsetAdjustmentBehavior = .never
        addGestureRecognizer(UITapGestureRecognizer(target: self, action: #selector(tapped(_:))))
    }
    required init?(coder: NSCoder) { fatalError("not used") }

    func set(pages: [Pg]) {
        sheets.forEach { $0.removeFromSuperview() }
        sheets = pages.map { pg in
            let s = MushafPageSheet(pg: pg, owner: self)
            s.frame = CGRect(x: 0, y: pg.top, width: bounds.width, height: pg.L.height)
            s.contentScaleFactor = dpr
            addSubview(s)
            return s
        }
        contentSize = CGSize(width: bounds.width, height: CGFloat(pages.count) * pageH)
    }

    /// States changed: the sheets whose words or lines are concerned draw again (all of them, simply: at most a few).
    func redraw() { sheets.forEach { $0.setNeedsDisplay() } }

    @objc private func tapped(_ g: UITapGestureRecognizer) {
        let p = g.location(in: self)
        for s in sheets where p.y >= s.pg.top && p.y < s.pg.top + s.pg.L.height {
            let py = p.y - s.pg.top, L = s.pg.L
            guard let li = L.rows.firstIndex(where: { py >= $0 && py < $0 + L.rowH }) else { onTap?(nil, s.pg.page, 0); return }
            let w = L.words.first { $0.line == li && p.x >= $0.x - 2 && p.x <= $0.x + $0.w + 2 }
            onTap?(w.map { "\($0.s):\($0.a):\($0.p)" }, s.pg.page, li + 1)
            return
        }
    }

    func scrollViewDidEndDragging(_ v: UIScrollView, willDecelerate d: Bool) { if !d { onScroll?(contentOffset.y) } }
    func scrollViewDidEndDecelerating(_ v: UIScrollView) { onScroll?(contentOffset.y) }
}

/// One page of a MushafPagesView, drawn by UIKit (y down) whenever its states change.
final class MushafPageSheet: UIView {
    let pg: MushafPagesView.Pg
    weak var owner: MushafPagesView?
    init(pg: MushafPagesView.Pg, owner: MushafPagesView) { self.pg = pg; self.owner = owner; super.init(frame: .zero); isOpaque = true; isUserInteractionEnabled = false }
    required init?(coder: NSCoder) { fatalError("not used") }

    override func draw(_ rect: CGRect) {
        guard let o = owner, let cx = UIGraphicsGetCurrentContext() else { return }
        let L = pg.L, w = bounds.width
        cx.setFillColor(o.paper); cx.fill(bounds)
        // line states: the line's box (8 pt corners, the page's inner width)
        for (i, top) in L.rows.enumerated() {
            guard let k = o.lines["\(pg.page):\(i + 1)"], let st = o.styles[k] else { continue }
            let box = CGRect(x: 8, y: top, width: w - 16, height: L.rowH)
            if let c = st.ring {
                cx.setFillColor(c); cx.addPath(CGPath(roundedRect: box.insetBy(dx: -2, dy: -2), cornerWidth: 10, cornerHeight: 10, transform: nil)); cx.fillPath()
                cx.setFillColor(o.paper); cx.addPath(CGPath(roundedRect: box, cornerWidth: 8, cornerHeight: 8, transform: nil)); cx.fillPath()
            }
            if let c = st.bg { cx.setFillColor(c); cx.addPath(CGPath(roundedRect: box, cornerWidth: 8, cornerHeight: 8, transform: nil)); cx.fillPath() }
        }
        try? MushafPage.drawInk(cx, L, pg.face, o.ink, o.dpr, words: false)
        let font = CTFontCreateWithGraphicsFont(pg.face.font, L.f, nil, nil)
        for wd in L.words {
            let st = o.words["\(wd.s):\(wd.a):\(wd.p)"].flatMap { o.styles[$0] }
            let ls = o.lines["\(pg.page):\(wd.line + 1)"].flatMap { o.styles[$0] }
            let alpha = (st?.alpha ?? 1) * (ls?.alpha ?? 1)
            cx.saveGState()
            if alpha < 1 { cx.setAlpha(alpha); cx.beginTransparencyLayer(auxiliaryInfo: nil) }
            let box = CGRect(x: wd.x, y: wd.y, width: wd.w, height: wd.h)
            if let c = st?.ring { cx.setFillColor(c); cx.addPath(CGPath(roundedRect: box.insetBy(dx: -2, dy: -2), cornerWidth: 6, cornerHeight: 6, transform: nil)); cx.fillPath() }
            if let c = st?.bg { cx.setFillColor(c); cx.addPath(CGPath(roundedRect: box, cornerWidth: 4, cornerHeight: 4, transform: nil)); cx.fillPath() }
            if let c = st?.bar {
                cx.saveGState()
                cx.addPath(CGPath(roundedRect: box, cornerWidth: 4, cornerHeight: 4, transform: nil)); cx.clip()
                cx.setFillColor(c); cx.fill(CGRect(x: wd.x, y: wd.y + wd.h - 3, width: wd.w, height: 3))
                cx.restoreGState()
            }
            let inkC = st?.ink ?? o.ink.ink
            if inkC.alpha > 0 { MushafPage.word(cx, wd, font, inkC, o.dpr) }
            if let st = st, let kind = st.under {
                let y = wd.base + 0.1 * L.f + 6, x0 = wd.x, x1 = wd.x + wd.w, t = st.underW
                let col = st.underColor ?? inkC
                if kind == "wavy" {
                    let p = CGMutablePath(); p.move(to: CGPoint(x: x0, y: y))
                    var a = x0, up = true
                    while a < x1 { p.addQuadCurve(to: CGPoint(x: min(x1, a + 3), y: y), control: CGPoint(x: a + 1.5, y: y + (up ? -3 : 3))); a += 3; up.toggle() }
                    cx.setStrokeColor(col); cx.setLineWidth(t); cx.addPath(p); cx.strokePath()
                } else {
                    cx.setFillColor(col)
                    var a = x0 + t / 2
                    while a <= x1 - t / 2 { cx.fillEllipse(in: CGRect(x: a - t / 2, y: y - t / 2, width: t, height: t)); a += 2 * t }
                }
            }
            if alpha < 1 { cx.endTransparencyLayer() }
            cx.restoreGState()
        }
    }
}

extension MushafPlugin {
    private static var pageViews: [String: MushafPagesView] = [:]

    private func styleOf(_ v: [String: Any]) -> MushafPagesView.Style {
        func c(_ k: String) -> CGColor? { (v[k] as? String).flatMap { $0.isEmpty ? nil : mushafColor($0, .clear) } }
        return MushafPagesView.Style(bg: c("bg"), ring: c("ring"), ink: c("ink"), bar: c("bar"), underColor: c("underColor"),
                                     alpha: mushafNum(v["alpha"], 1), underW: mushafNum(v["underWidth"], 1.5), under: v["under"] as? String)
    }

    @objc func view(_ call: CAPPluginCall) {
        let o = call.options ?? [:]
        guard let id = o["id"] as? String, let ps = o["pages"] as? [Any], !ps.isEmpty else { call.reject("bad view"); return }
        let w = mushafNum(o["w"]), h = mushafNum(o["h"]), pageH = mushafNum(o["pageH"], mushafNum(o["h"]))
        let pages = ps.map { Int(mushafNum($0)) }
        DispatchQueue.global(qos: .userInitiated).async {
            var built: [MushafPagesView.Pg] = []
            do {
                for (i, n) in pages.enumerated() {
                    guard let face = MushafFonts.face(n) else { call.reject("no font"); return }
                    built.append(MushafPagesView.Pg(page: n, L: try MushafPage.layout(n, try MushafPage.data(n), face, w, pageH, 0), face: face, top: CGFloat(i) * pageH))
                }
            } catch { call.reject(String(describing: error)); return }
            DispatchQueue.main.async {
                guard let web = self.bridge?.webView, let parent = web.superview else { call.reject("no web view"); return }
                let v = MushafPlugin.pageViews[id] ?? {
                    let v = MushafPagesView(id: id)
                    v.onTap = { [weak self] key, page, line in self?.notifyListeners("viewTap", data: ["id": id, "key": key ?? NSNull(), "page": page, "line": line]) }
                    v.onScroll = { [weak self] y in self?.notifyListeners("viewScroll", data: ["id": id, "y": Double(y)]) }
                    MushafPlugin.pageViews[id] = v
                    return v
                }()
                if v.superview == nil { parent.insertSubview(v, aboveSubview: web); v.layer.zPosition = 1 }
                let origin = web.convert(CGPoint.zero, to: parent)
                let inset = web.scrollView.adjustedContentInset
                v.frame = CGRect(x: mushafNum(o["x"]) + origin.x + inset.left, y: mushafNum(o["y"]) + origin.y + inset.top, width: w, height: h)
                v.dpr = CGFloat(mushafNum(o["dpr"], UIScreen.main.scale)); v.pageH = pageH
                if let c = o["colors"] as? [String: Any] {
                    v.paper = mushafColor(c["paper"] as? String, .white)
                    v.ink = MushafPage.Ink(ink: mushafColor(c["ink"] as? String, .black), frameLine: mushafColor(c["frameLine"] as? String, .black),
                                           frameOutline: mushafColor(c["frameOutline"] as? String, .black), frameFill: mushafColor(c["frameFill"] as? String, .clear))
                }
                v.styles = ((o["styles"] as? [String: Any]) ?? [:]).compactMapValues { ($0 as? [String: Any]).map { self.styleOf($0) } }
                let keep = v.contentOffset.y
                v.set(pages: built)
                v.isHidden = (o["hidden"] as? Bool) ?? false
                let maxY = max(0, v.contentSize.height - h)
                v.contentOffset = CGPoint(x: 0, y: min(maxY, max(0, o["scroll"] != nil ? mushafNum(o["scroll"]) : keep)))
                call.resolve(["pageH": Double(pageH), "height": Double(v.contentSize.height)])
            }
        }
    }

    private func states(_ into: inout [String: String], _ set: [String: Any], _ clear: Bool) {
        if clear { into.removeAll() }
        for (k, v) in set { let s = (v as? String) ?? ""; if s.isEmpty || s == "normal" { into[k] = nil } else { into[k] = s } }
    }

    @objc func words(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? "", set = call.getObject("set") ?? [:], clear = call.getBool("clear") ?? false
        DispatchQueue.main.async {
            if let v = MushafPlugin.pageViews[id] { self.states(&v.words, set, clear); v.redraw() }
            call.resolve()
        }
    }

    @objc func lines(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? "", set = call.getObject("set") ?? [:], clear = call.getBool("clear") ?? false
        DispatchQueue.main.async {
            if let v = MushafPlugin.pageViews[id] { self.states(&v.lines, set, clear); v.redraw() }
            call.resolve()
        }
    }

    @objc func scrollTo(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? "", y = CGFloat(call.getDouble("y") ?? 0), smooth = call.getBool("smooth") ?? false
        DispatchQueue.main.async {
            if let v = MushafPlugin.pageViews[id] {
                let maxY = max(0, v.contentSize.height - v.bounds.height)
                v.setContentOffset(CGPoint(x: 0, y: min(maxY, max(0, y))), animated: smooth)
            }
            call.resolve()
        }
    }

    @objc func viewOff(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        DispatchQueue.main.async {
            MushafPlugin.pageViews.removeValue(forKey: id)?.removeFromSuperview()
            call.resolve()
        }
    }
}
