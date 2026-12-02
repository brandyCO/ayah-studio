import Capacitor
import UIKit
import WebKit

/// Whole screens scrolled by the phone (src/native/screenNative.ts, ScreenPlugin.java; going native, phase 4). The page
/// hands over pictures of its own blocks; they are stacked in a native UIScrollView over the page (the system's fling
/// and bounce), the sticky top bar pinned above, so nothing on the screen can lag behind its scrolling. A tap is told
/// back (the element's number) and the page answers it itself, after `release` has let touches through to it again.
/// Off with VoiceOver (the page's own labels are what it reads). CSS px = points here.
@objc(ScreenPlugin)
public class ScreenPlugin: CAPPlugin, CAPBridgedPlugin, UIScrollViewDelegate, UIGestureRecognizerDelegate {
    public let identifier = "ScreenPlugin"
    public let jsName = "Screen"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "release", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "gone", returnType: CAPPluginReturnPromise),
    ]
    static weak var current: ScreenPlugin?
    private var root: UIView?
    private var scroll: UIScrollView?
    private var content: UIView?
    private var bar: UIView?
    private var fixd: UIView?
    private var press: UIView?
    private var views: [Int: UIImageView] = [:]
    private var pics: [Int: UIImage] = [:]
    private var sticks: [Int: [CGFloat]] = [:] // sticky inside the screen: top, bottom, box top, box bottom, y, h
    // Rows that scroll sideways (Notifications' tabs): the whole row's picture in a sideways scroll of its own;
    // `off0` = where the page had it, so taps are moved by how far it has been scrolled since.
    private var strips: [Int: (sv: UIScrollView, r: CGRect, off0: CGFloat, pin: Bool)] = [:]
    private var taps: [(i: Int, r: CGRect, rad: CGFloat, layer: Int, hold: Bool)] = []
    private var lastSent: CFTimeInterval = 0
    private let decoder = DispatchQueue(label: "screen.decode", qos: .userInitiated)
    // Side by side panes (Ranks' League · Friends · Global): a sideways drag moves this one and the picture of the one
    // beside it with the finger; let go past its point it slides on and the page is told (`page`), else springs back.
    private var side: [UIImageView?] = [nil, nil] // [0] the pane on the left, [1] on the right
    private var pager = false, paging = false
    private var paneTop: CGFloat = 0, paneBar: CGFloat = 0

    public override func load() { ScreenPlugin.current = self }

    /// Where the page's top lies in the screen this shows (points from its top), or nil while the page scrolls itself.
    /// StageView moves the characters, people and pictures pinned to the page by it, so they ride the native scroll
    /// exactly. Kept until the view is taken away (`gone`), by when the page stands at the same place. Main thread.
    func pageTop() -> CGFloat? {
        guard let r = root, r.superview != nil, let s = scroll, let c = content else { return nil }
        return c.frame.minY - s.contentOffset.y
    }

    /// Taken away at once (a native slide's picture already holds it; ShellPlugin.freeze).
    func dropNow() { root?.removeFromSuperview(); root?.isUserInteractionEnabled = false }

    private func place(_ parts: [JSObject], _ done: @escaping () -> Void) {
        decoder.async {
            var fresh: [Int: UIImage] = [:]
            for p in parts {
                if let s = p["img"] as? String, !s.isEmpty, let d = Data(base64Encoded: s), let im = UIImage(data: d, scale: 1) {
                    // Decoded here, not on the first frame it shows in.
                    fresh[p["id"] as? Int ?? 0] = im.preparingForDisplay() ?? im
                }
            }
            DispatchQueue.main.async {
                guard let content = self.content, let bar = self.bar else { done(); return }
                for p in parts {
                    let id = p["id"] as? Int ?? 0
                    guard let im = fresh[id] ?? self.pics[id] else { continue }
                    self.pics[id] = im
                    let pin = p["pin"] as? Bool ?? false, live = p["live"] as? Bool ?? false
                    let into = pin ? bar : (p["fix"] as? Bool ?? false) ? (self.fixd ?? content) : content
                    let fr = CGRect(x: num(p["x"]), y: num(p["y"]), width: num(p["w"]), height: num(p["h"]))
                    if let hx = p["hx"] as? [Any], hx.count == 2 {
                        self.views[id]?.removeFromSuperview(); self.views.removeValue(forKey: id)
                        let full = num(hx[0]), off0 = num(hx[1])
                        var st = self.strips[id]
                        if st == nil || st!.sv.superview !== into {
                            st?.sv.removeFromSuperview()
                            let sv = UIScrollView()
                            sv.showsHorizontalScrollIndicator = false; sv.showsVerticalScrollIndicator = false
                            sv.alwaysBounceVertical = false; sv.isDirectionalLockEnabled = true
                            sv.contentInsetAdjustmentBehavior = .never
                            let iv = UIImageView(); iv.accessibilityElementsHidden = true; iv.tag = 7
                            sv.addSubview(iv); into.addSubview(sv)
                            st = (sv: sv, r: fr, off0: off0, pin: pin)
                            sv.frame = fr; sv.contentOffset = CGPoint(x: off0, y: 0)
                        }
                        let sv = st!.sv
                        sv.frame = fr
                        sv.layer.zPosition = p["z"] == nil ? 1 : num(p["z"])
                        sv.contentSize = CGSize(width: full, height: fr.height)
                        (sv.viewWithTag(7) as? UIImageView)?.image = im
                        sv.viewWithTag(7)?.frame = CGRect(x: 0, y: 0, width: full, height: fr.height)
                        self.strips[id] = (sv: sv, r: fr, off0: st!.off0, pin: pin)
                        if let k = p["st"] as? [Any], k.count == 4 { self.sticks[id] = k.map { num($0) } + [fr.minY, fr.height] } else { self.sticks.removeValue(forKey: id) }
                        continue
                    }
                    var v = self.views[id]
                    if v == nil || v?.superview !== into {
                        v?.removeFromSuperview()
                        v = UIImageView()
                        v!.accessibilityElementsHidden = true
                        self.views[id] = v
                        into.addSubview(v!)
                    }
                    v!.image = im
                    v!.layer.zPosition = live ? 100 : (p["z"] == nil ? 1 : num(p["z"]))
                    v!.transform = .identity
                    v!.frame = fr
                    if let st = p["st"] as? [Any], st.count == 4 { self.sticks[id] = st.map { num($0) } + [num(p["y"]), num(p["h"])] } else { self.sticks.removeValue(forKey: id) }
                }
                self.applySticks()
                done()
            }
        }
    }

    /** Sticky blocks kept where CSS keeps them: within their box, under `top` / above `bottom` of the screen. */
    private func applySticks() {
        guard let s = scroll, let c = content else { return }
        let sy = s.contentOffset.y, vh = s.bounds.height - c.frame.minY
        for (id, k) in sticks {
            guard let v: UIView = views[id] ?? strips[id]?.sv else { continue }
            var y = k[4]
            let h = k[5]
            if k[0] >= 0 { y = max(y, min(sy + k[0], k[3] - h)) }
            if k[1] >= 0 { y = min(y, max(sy + vh - k[1] - h, k[2])) }
            v.transform = CGAffineTransform(translationX: 0, y: y - k[4])
        }
    }

    private func setTaps(_ a: [JSObject]?) {
        guard let a = a else { return }
        taps = a.map { t in (i: t["i"] as? Int ?? 0, r: CGRect(x: num(t["x"]), y: num(t["y"]), width: num(t["w"]), height: num(t["h"])), rad: num(t["r"]), layer: (t["pin"] as? Bool ?? false) ? 1 : (t["fix"] as? Bool ?? false) ? 2 : 0, hold: t["hold"] as? Bool ?? false) }
    }
    /// How far the sideways row under the point has been scrolled since the page drew it (0 elsewhere).
    private func moved(_ p: CGPoint, layer: Int) -> CGFloat {
        for (_, s) in strips where (s.pin ? 1 : 0) == layer && s.r.contains(p) { return s.sv.contentOffset.x - s.off0 }
        return 0
    }
    /// A point on a block that shows stuck: where that spot stands unstuck (taps are kept there).
    private func unstuck(_ p: CGPoint) -> CGPoint {
        var best = p, z: CGFloat = -1
        for (id, k) in sticks {
            guard let v: UIView = views[id] ?? strips[id]?.sv else { continue }
            let t = v.transform.ty
            if t != 0 && p.y >= k[4] + t && p.y <= k[4] + t + k[5] && v.layer.zPosition >= z { z = v.layer.zPosition; best = CGPoint(x: p.x, y: p.y - t) }
        }
        return best
    }
    fileprivate func hit(_ p0: CGPoint, layer: Int) -> (i: Int, r: CGRect, rad: CGFloat, layer: Int, hold: Bool)? {
        let p = layer == 0 ? unstuck(p0) : p0
        let d = moved(p, layer: layer), q = CGPoint(x: p.x + d, y: p.y)
        guard var t = taps.filter({ $0.layer == layer && $0.r.contains(q) }).min(by: { $0.r.width * $0.r.height < $1.r.width * $1.r.height }) else { return nil }
        t.r = t.r.offsetBy(dx: -d, dy: p0.y - p.y) // where it shows now (the press)
        return t
    }
    private func showPress(_ t: (i: Int, r: CGRect, rad: CGFloat, layer: Int, hold: Bool), in v: UIView) {
        press?.removeFromSuperview()
        let p = UIView(frame: t.r)
        p.backgroundColor = UIColor(white: 0, alpha: 0.08)
        p.layer.cornerRadius = t.rad
        p.layer.zPosition = 200
        p.isUserInteractionEnabled = false
        v.addSubview(p)
        press = p
        UIView.animate(withDuration: 0.16, delay: 0.12, options: [.allowUserInteraction]) { p.alpha = 0 } completion: { _ in p.removeFromSuperview() }
    }

    /// A long press on a row that answers one (Notifications: start selecting).
    @objc private func held(_ g: UILongPressGestureRecognizer) {
        guard g.state == .began, !paging, let v = g.view else { return }
        guard let t = hit(g.location(in: v), layer: v === bar ? 1 : v === fixd ? 2 : 0), t.hold else { return }
        notifyListeners("hold", data: ["i": t.i])
    }

    @objc private func tapped(_ g: UITapGestureRecognizer) {
        guard !paging, let v = g.view else { return }
        let layer = v === bar ? 1 : v === fixd ? 2 : 0
        guard let t = hit(g.location(in: v), layer: layer) else { return }
        showPress(t, in: v)
        notifyListeners("tap", data: ["i": t.i])
    }

    private func sendScroll(_ now: Bool) {
        let t = CACurrentMediaTime()
        if !now && t - lastSent < 0.1 { return }
        lastSent = t
        notifyListeners("scroll", data: ["y": Double((scroll?.contentOffset.y ?? 0) + (scroll?.adjustedContentInset.top ?? 0))])
    }
    public func scrollViewDidScroll(_ s: UIScrollView) { applySticks(); sendScroll(false) }
    public func scrollViewDidEndDecelerating(_ s: UIScrollView) { sendScroll(true) }
    public func scrollViewDidEndDragging(_ s: UIScrollView, willDecelerate d: Bool) { if !d { sendScroll(true) } }

    /** The panes beside this one (`sides`: s -1 left, 1 right, img or null when there is none) and where they stand. */
    private func setSides(_ pg: JSObject?, _ sides: [JSObject]?) {
        guard let pg = pg else { return }
        pager = pg["on"] as? Bool ?? false
        paneTop = num(pg["top"]); paneBar = num(pg["bar"])
        guard let sides = sides else { return }
        decoder.async {
            var got: [Int: UIImage?] = [:]
            for o in sides {
                guard o.keys.contains("img") else { continue }
                let k = num(o["s"]) < 0 ? 0 : 1
                if let str = o["img"] as? String, !str.isEmpty, let d = Data(base64Encoded: str), let im = UIImage(data: d, scale: 1) { got[k] = .some(im.preparingForDisplay() ?? im) } else { got[k] = .some(nil) }
            }
            DispatchQueue.main.async {
                guard let root = self.root else { return }
                for (k, im) in got {
                    if self.side[k] == nil {
                        let v = UIImageView(frame: root.bounds)
                        v.contentMode = .scaleToFill
                        v.clipsToBounds = true
                        v.accessibilityElementsHidden = true
                        v.layer.zPosition = 1
                        v.isUserInteractionEnabled = false
                        v.transform = CGAffineTransform(translationX: k == 0 ? -root.bounds.width - 1e4 : root.bounds.width + 1e4, y: 0)
                        root.addSubview(v)
                        self.side[k] = v
                    }
                    self.side[k]?.image = im
                }
            }
        }
    }

    public func gestureRecognizerShouldBegin(_ g: UIGestureRecognizer) -> Bool {
        guard pager, !paging, let p = g as? UIPanGestureRecognizer, let v = g.view else { return false }
        // A drag that starts on a sideways row scrolls the row, not the panes.
        for (_, s) in strips where s.sv.bounds.contains(p.location(in: s.sv)) { return false }
        let t = p.velocity(in: v)
        return abs(t.x) > abs(t.y) * 1.2
    }
    private var panT0: CFTimeInterval = 0, sideY: CGFloat = 0
    private func moveBy(_ d: CGFloat) {
        let w = root?.bounds.width ?? 0
        scroll?.transform = CGAffineTransform(translationX: d, y: 0)
        side[0]?.transform = CGAffineTransform(translationX: d - w, y: sideY)
        side[1]?.transform = CGAffineTransform(translationX: d + w, y: sideY)
    }
    @objc private func panned(_ g: UIPanGestureRecognizer) {
        guard let root = root else { return }
        let w = root.bounds.width, dx = g.translation(in: root).x
        let to = dx < 0 ? side[1] : side[0]
        switch g.state {
        case .began:
            press?.removeFromSuperview()
            panT0 = CACurrentMediaTime()
            sideY = max(paneTop - (scroll?.contentOffset.y ?? 0), paneBar)
            moveBy(0)
        case .changed:
            moveBy(to?.image == nil ? dx / 4 : dx)
        case .ended, .cancelled, .failed:
            let ms = (CACurrentMediaTime() - panT0) * 1000
            let fling = abs(dx) / CGFloat(max(1, ms)) > 0.45
            let go = g.state == .ended && to?.image != nil && (abs(dx) > w * 0.22 || (fling && abs(dx) > 30))
            if go { paging = true }
            let end: CGFloat = go ? (dx < 0 ? -w : w) : 0
            let dur = go ? max(0.15, 0.3 * Double(1 - abs(dx) / w)) : 0.24
            UIView.animate(withDuration: dur, delay: 0, options: [.curveEaseOut, .beginFromCurrentState]) { self.moveBy(end) } completion: { _ in
                if go { self.notifyListeners("page", data: ["s": dx < 0 ? 1 : -1]) }
            }
        default: break
        }
    }

    @objc func show(_ call: CAPPluginCall) {
        if UIAccessibility.isVoiceOverRunning { call.reject("screen reader"); return }
        let h = CGFloat(call.getDouble("h") ?? 0), y = CGFloat(call.getDouble("y") ?? 0), top = CGFloat(call.getDouble("top") ?? 0)
        let bg = UIColor(cgColor: stageColor(call.getString("bg"), UIColor.black))
        let grad = call.getObject("grad")
        let parts = call.getArray("parts", JSObject.self) ?? []
        let tp = call.getArray("taps", JSObject.self)
        let pg = call.getObject("pager"), sides = call.getArray("sides", JSObject.self)
        DispatchQueue.main.async {
            guard let w = self.bridge?.webView, let host = w.superview else { call.reject("no page"); return }
            self.root?.removeFromSuperview()
            let root = UIView(frame: w.frame)
            root.backgroundColor = bg
            let inset = w.scrollView.adjustedContentInset.top
            let s = UIScrollView(frame: root.bounds)
            s.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            s.contentInsetAdjustmentBehavior = .never
            s.showsVerticalScrollIndicator = false
            s.alwaysBounceVertical = true
            s.delegate = self
            let c = UIView(frame: CGRect(x: 0, y: inset, width: root.bounds.width, height: h))
            if let g = grad, let st = g["stops"] as? JSArray, st.count >= 2 {
                // The screen's own top-to-bottom gradient behind the blocks (Learn's sky); first / last colour outside it.
                let y0 = CGFloat((g["y0"] as? Double) ?? 0), y1 = CGFloat((g["y1"] as? Double) ?? Double(h))
                var cols: [CGColor] = [], locs: [NSNumber] = []
                for e in st { if let a = e as? JSArray, a.count == 2, let f = a[0] as? Double, let col = a[1] as? String { locs.append(NSNumber(value: f)); cols.append(stageColor(col, UIColor.black)) } }
                if cols.count >= 2 {
                    let gl = CAGradientLayer()
                    gl.colors = cols; gl.locations = locs
                    gl.frame = CGRect(x: 0, y: y0, width: root.bounds.width, height: max(1, y1 - y0))
                    c.layer.insertSublayer(gl, at: 0)
                    c.backgroundColor = UIColor(cgColor: cols[cols.count - 1])
                    root.backgroundColor = UIColor(cgColor: cols[0])
                }
            }
            s.addSubview(c)
            s.contentSize = CGSize(width: root.bounds.width, height: h + inset)
            let b = UIView(frame: CGRect(x: 0, y: inset, width: root.bounds.width, height: top))
            b.layer.zPosition = 4
            // What stays put on the screen (a dock above the tab bar): over everything, touches passing through it
            // wherever it has nothing to tap.
            let f = ScreenFixedView(frame: CGRect(x: 0, y: inset, width: root.bounds.width, height: root.bounds.height - inset))
            f.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            f.plugin = self
            f.layer.zPosition = 5
            root.addSubview(s); root.addSubview(b); root.addSubview(f)
            for v in [c, b, f] {
                let tap = UITapGestureRecognizer(target: self, action: #selector(self.tapped(_:)))
                let hold = UILongPressGestureRecognizer(target: self, action: #selector(self.held(_:)))
                hold.minimumPressDuration = 0.45
                tap.require(toFail: hold)
                v.addGestureRecognizer(tap); v.addGestureRecognizer(hold)
            }
            let pan = UIPanGestureRecognizer(target: self, action: #selector(self.panned(_:)))
            pan.delegate = self
            root.addGestureRecognizer(pan)
            s.panGestureRecognizer.require(toFail: pan)
            self.root = root; self.scroll = s; self.content = c; self.bar = b; self.fixd = f
            self.side = [nil, nil]; self.paging = false; self.pager = false
            self.setSides(pg, sides)
            self.views = [:]; self.sticks = [:]; self.strips = [:]
            self.setTaps(tp)
            self.place(parts) {
                guard self.root === root else { call.reject("gone"); return }
                host.insertSubview(root, aboveSubview: w)
                s.contentOffset = CGPoint(x: 0, y: max(0, min(y, h + inset - s.bounds.height)))
                call.resolve()
            }
        }
    }

    @objc func update(_ call: CAPPluginCall) {
        let parts = call.getArray("parts", JSObject.self) ?? []
        let gone = call.getArray("gone", Int.self) ?? []
        let tp = call.getArray("taps", JSObject.self)
        let h = call.getDouble("h"), top = call.getDouble("top")
        let pg = call.getObject("pager"), sides = call.getArray("sides", JSObject.self)
        DispatchQueue.main.async {
            guard let c = self.content, let s = self.scroll, let b = self.bar else { call.reject("not shown"); return }
            for id in gone { self.views.removeValue(forKey: id)?.removeFromSuperview(); self.pics.removeValue(forKey: id); self.sticks.removeValue(forKey: id) }
            if let h = h { c.frame.size.height = CGFloat(h); s.contentSize = CGSize(width: s.bounds.width, height: CGFloat(h) + c.frame.minY) }
            if let top = top { b.frame.size.height = CGFloat(top) }
            self.setTaps(tp)
            self.setSides(pg, sides)
            self.place(parts) { call.resolve() }
        }
    }

    @objc func release(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.press?.removeFromSuperview()
            self.root?.isUserInteractionEnabled = false
            if let s = self.scroll { s.setContentOffset(s.contentOffset, animated: false) } // a fling still running stops
            var hx: [String: Double] = [:]
            for (id, s) in self.strips { hx[String(id)] = Double(s.sv.contentOffset.x) }
            call.resolve(["y": Double((self.scroll?.contentOffset.y ?? 0)), "hx": hx])
        }
    }

    @objc func gone(_ call: CAPPluginCall) {
        let forget = call.getBool("forget") ?? false
        DispatchQueue.main.async {
            self.root?.removeFromSuperview()
            self.root = nil; self.scroll = nil; self.content = nil; self.bar = nil; self.fixd = nil; self.press = nil
            self.side = [nil, nil]; self.paging = false; self.pager = false
            self.views = [:]; self.sticks = [:]; self.strips = [:]
            if forget { self.pics = [:] }
            call.resolve()
        }
    }
}

private func num(_ v: Any?) -> CGFloat {
    if let d = v as? Double { return CGFloat(d) }
    if let i = v as? Int { return CGFloat(i) }
    if let n = v as? NSNumber { return CGFloat(truncating: n) }
    return 0
}

/// The layer of what stays put on a screen: takes a touch only where it has something to tap.
final class ScreenFixedView: UIView {
    weak var plugin: ScreenPlugin?
    override func point(inside p: CGPoint, with e: UIEvent?) -> Bool { plugin?.hit(p, layer: 2) != nil }
}
