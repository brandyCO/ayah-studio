import Capacitor
import UIKit
import WebKit

/// Whole screens scrolled by the phone (src/native/screenNative.ts, ScreenPlugin.java; going native, phase 4). The page
/// hands over pictures of its own blocks; they are stacked in a native UIScrollView over the page (the system's fling
/// and bounce), the sticky top bar pinned above, so nothing on the screen can lag behind its scrolling. A tap is told
/// back (the element's number) and the page answers it itself, after `release` has let touches through to it again.
/// Off with VoiceOver (the page's own labels are what it reads). CSS px = points here.
@objc(ScreenPlugin)
public class ScreenPlugin: CAPPlugin, CAPBridgedPlugin, UIScrollViewDelegate {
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
    private var press: UIView?
    private var views: [Int: UIImageView] = [:]
    private var pics: [Int: UIImage] = [:]
    private var taps: [(i: Int, r: CGRect, rad: CGFloat, pin: Bool)] = []
    private var lastSent: CFTimeInterval = 0
    private let decoder = DispatchQueue(label: "screen.decode", qos: .userInitiated)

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
                    let into = pin ? bar : content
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
                    v!.frame = CGRect(x: num(p["x"]), y: num(p["y"]), width: num(p["w"]), height: num(p["h"]))
                }
                done()
            }
        }
    }

    private func setTaps(_ a: [JSObject]?) {
        guard let a = a else { return }
        taps = a.map { t in (i: t["i"] as? Int ?? 0, r: CGRect(x: num(t["x"]), y: num(t["y"]), width: num(t["w"]), height: num(t["h"])), rad: num(t["r"]), pin: t["pin"] as? Bool ?? false) }
    }
    private func hit(_ p: CGPoint, pin: Bool) -> (i: Int, r: CGRect, rad: CGFloat, pin: Bool)? {
        taps.filter { $0.pin == pin && $0.r.contains(p) }.min { $0.r.width * $0.r.height < $1.r.width * $1.r.height }
    }
    private func showPress(_ t: (i: Int, r: CGRect, rad: CGFloat, pin: Bool), in v: UIView) {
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

    @objc private func tapped(_ g: UITapGestureRecognizer) {
        guard let v = g.view else { return }
        let pin = v === bar
        guard let t = hit(g.location(in: v), pin: pin) else { return }
        showPress(t, in: v)
        notifyListeners("tap", data: ["i": t.i])
    }

    private func sendScroll(_ now: Bool) {
        let t = CACurrentMediaTime()
        if !now && t - lastSent < 0.1 { return }
        lastSent = t
        notifyListeners("scroll", data: ["y": Double((scroll?.contentOffset.y ?? 0) + (scroll?.adjustedContentInset.top ?? 0))])
    }
    public func scrollViewDidScroll(_ s: UIScrollView) { sendScroll(false) }
    public func scrollViewDidEndDecelerating(_ s: UIScrollView) { sendScroll(true) }
    public func scrollViewDidEndDragging(_ s: UIScrollView, willDecelerate d: Bool) { if !d { sendScroll(true) } }

    @objc func show(_ call: CAPPluginCall) {
        if UIAccessibility.isVoiceOverRunning { call.reject("screen reader"); return }
        let h = CGFloat(call.getDouble("h") ?? 0), y = CGFloat(call.getDouble("y") ?? 0), top = CGFloat(call.getDouble("top") ?? 0)
        let bg = UIColor(cgColor: stageColor(call.getString("bg"), UIColor.black))
        let grad = call.getObject("grad")
        let parts = call.getArray("parts", JSObject.self) ?? []
        let tp = call.getArray("taps", JSObject.self)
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
            root.addSubview(s); root.addSubview(b)
            for v in [c, b] { v.addGestureRecognizer(UITapGestureRecognizer(target: self, action: #selector(self.tapped(_:)))) }
            self.root = root; self.scroll = s; self.content = c; self.bar = b
            self.views = [:]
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
        DispatchQueue.main.async {
            guard let c = self.content, let s = self.scroll, let b = self.bar else { call.reject("not shown"); return }
            for id in gone { self.views.removeValue(forKey: id)?.removeFromSuperview(); self.pics.removeValue(forKey: id) }
            if let h = h { c.frame.size.height = CGFloat(h); s.contentSize = CGSize(width: s.bounds.width, height: CGFloat(h) + c.frame.minY) }
            if let top = top { b.frame.size.height = CGFloat(top) }
            self.setTaps(tp)
            self.place(parts) { call.resolve() }
        }
    }

    @objc func release(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.press?.removeFromSuperview()
            self.root?.isUserInteractionEnabled = false
            if let s = self.scroll { s.setContentOffset(s.contentOffset, animated: false) } // a fling still running stops
            call.resolve(["y": Double((self.scroll?.contentOffset.y ?? 0))])
        }
    }

    @objc func gone(_ call: CAPPluginCall) {
        let forget = call.getBool("forget") ?? false
        DispatchQueue.main.async {
            self.root?.removeFromSuperview()
            self.root = nil; self.scroll = nil; self.content = nil; self.bar = nil; self.press = nil
            self.views = [:]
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
