import Capacitor
import UIKit
import WebKit

/// The app's frame moved natively (src/native/shellMove.ts, ShellPlugin.java; going native, phase 3): screens sliding in
/// and out, sheets rising. `freeze` lays a picture of the screen as it is over the page; the page changes underneath,
/// unseen; `play` moves the picture and the web view itself with Core Animation, which runs outside the app's own
/// threads, so a busy page never stutters the move. Whatever goes wrong, the picture goes and the page shows as it is.
@objc(ShellPlugin)
public class ShellPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ShellPlugin"
    public let jsName = "Shell"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "freeze", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "play", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "thaw", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stat", returnType: CAPPluginReturnPromise),
    ]
    private var pic: UIView?       // the frozen picture
    private var shade: UIView?     // darkening over what is left behind / the sheet's dim
    private var band: UIView?      // the sheet's rise: the picture cut off at the sheet's moving top
    private var hiddenStage: UIView?
    private var generation = 0     // a newer freeze or end makes older completions do nothing
    private var safety: DispatchWorkItem?
    // The smoothness meter (`stat`): the last move's frames, slow ones (> 20 ms apart), the worst gap, its length.
    private var link: CADisplayLink?
    private var statLast: CFTimeInterval = 0, statStart: CFTimeInterval = 0, statFrames = 0, statSlow = 0, statWorst: Double = 0

    @objc private func frame(_ l: CADisplayLink) {
        let t = l.timestamp
        if statLast == 0 { statStart = t } else {
            let g = (t - statLast) * 1000
            statFrames += 1; if g > 20 { statSlow += 1 }; statWorst = max(statWorst, g)
        }
        statLast = t
    }
    private func meter(_ on: Bool) {
        link?.invalidate(); link = nil
        if on {
            statFrames = 0; statSlow = 0; statWorst = 0; statLast = 0
            let l = CADisplayLink(target: self, selector: #selector(frame(_:)))
            l.add(to: .main, forMode: .common)
            link = l
        }
    }

    @objc func stat(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            call.resolve(["frames": self.statFrames, "slow": self.statSlow, "worst": Int(self.statWorst.rounded()),
                          "ms": self.statLast == 0 ? 0 : Int(((self.statLast - self.statStart) * 1000).rounded())])
        }
    }

    private func arm(_ after: Double) {
        safety?.cancel()
        let g = generation
        let w = DispatchWorkItem { [weak self] in if self?.generation == g { self?.end() } }
        safety = w
        DispatchQueue.main.asyncAfter(deadline: .now() + after, execute: w)
    }

    /// Everything back as the page is: picture gone, page in place, the native stage drawn again.
    private func end() {
        generation += 1
        meter(false)
        safety?.cancel(); safety = nil
        if let w = bridge?.webView {
            w.layer.removeAllAnimations()
            w.transform = .identity
        }
        hiddenStage?.alpha = 1; hiddenStage = nil
        for v in [band, pic, shade] { v?.layer.removeAllAnimations(); v?.removeFromSuperview() }
        band = nil; pic = nil; shade = nil
    }

    @objc func freeze(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.end()
            guard let w = self.bridge?.webView, let host = w.superview, w.bounds.width > 0 else { call.reject("no page"); return }
            // The screen as shown: the page with the native tab bar and characters over it.
            guard let snap = host.resizableSnapshotView(from: w.frame, afterScreenUpdates: false, withCapInsets: .zero) else { call.reject("no picture"); return }
            snap.frame = w.frame
            snap.isUserInteractionEnabled = true // taps wait until the move is over
            snap.accessibilityElementsHidden = true
            host.insertSubview(snap, aboveSubview: w)
            ScreenPlugin.current?.dropNow() // a screen the phone scrolls is in the picture: its own view goes
            self.pic = snap
            self.arm(1.5)
            call.resolve()
        }
    }

    @objc func thaw(_ call: CAPPluginCall) { DispatchQueue.main.async { self.end(); call.resolve() } }

    /// kind: push (the new screen slides in over the old), pop (the old slides away), up (a sheet rises from the
    /// bottom; `top`: its top, CSS px = points; `dim`: its backdrop #aarrggbb), down (a sheet closing, `top` as up), fade.
    @objc func play(_ call: CAPPluginCall) {
        let kind = call.getString("kind") ?? "fade"
        let rtl = call.getBool("rtl") ?? false
        let top = CGFloat(call.getDouble("top") ?? 0)
        let ms = max(60, min(800, call.getDouble("ms") ?? 300))
        let dim = UIColor(cgColor: stageColor(call.getString("dim"), UIColor(white: 0, alpha: 0.45)))
        DispatchQueue.main.async {
            guard let p = self.pic, let w = self.bridge?.webView, let host = w.superview else { self.end(); call.resolve(); return }
            self.arm(ms / 1000 + 0.9)
            let g = self.generation
            self.hiddenStage = host.subviews.first { $0 is StageView }
            self.hiddenStage?.alpha = 0 // characters come back where the page puts them
            let W = w.bounds.width, H = w.bounds.height, dir: CGFloat = rtl ? -1 : 1
            let wf = CGRect(x: w.center.x - W / 2, y: w.center.y - H / 2, width: W, height: H) // its place, whatever its transform
            let inset = w.scrollView.adjustedContentInset.top
            let sh = UIView(frame: wf)
            sh.isUserInteractionEnabled = false
            self.shade = sh
            var dur = ms / 1000
            var change: () -> Void = {}
            var after: () -> Void = { self.end() }
            switch kind {
            case "push":
                // The picture goes under the page; the page slides in from the side over it.
                host.insertSubview(p, belowSubview: w)
                sh.backgroundColor = .black; sh.alpha = 0
                host.insertSubview(sh, aboveSubview: p)
                w.transform = CGAffineTransform(translationX: dir * W, y: 0)
                change = { w.transform = .identity; p.transform = CGAffineTransform(translationX: -dir * W * 0.28, y: 0); sh.alpha = 0.14 }
            case "pop":
                sh.backgroundColor = .black; sh.alpha = 0.14
                host.insertSubview(sh, belowSubview: p) // over the page, under the picture
                w.transform = CGAffineTransform(translationX: -dir * W * 0.28, y: 0)
                change = { w.transform = .identity; p.transform = CGAffineTransform(translationX: dir * W, y: 0); sh.alpha = 0 }
            case "up":
                let sheetTop = top + inset
                let rise = max(1, H - sheetTop)
                // The picture (and the dim over it) only above the sheet's moving top; the page, with the sheet open
                // in it, rises from below.
                let b = UIView(frame: wf)
                b.clipsToBounds = true
                b.isUserInteractionEnabled = true
                host.insertSubview(b, aboveSubview: w)
                p.removeFromSuperview()
                p.frame = CGRect(x: 0, y: 0, width: W, height: H)
                b.addSubview(p)
                sh.frame = p.frame
                sh.backgroundColor = dim; sh.alpha = 0
                b.addSubview(sh)
                self.band = b
                w.transform = CGAffineTransform(translationX: 0, y: rise)
                change = {
                    w.transform = .identity
                    b.frame = CGRect(x: wf.minX, y: wf.minY, width: W, height: max(0, sheetTop))
                    sh.alpha = 1
                }
                after = {
                    // Hand over to the page's own backdrop (same colour): a short fade, never a jump.
                    UIView.animate(withDuration: 0.11, animations: { b.alpha = 0 }, completion: { _ in if self.generation == g { self.end() } })
                }
            case "down":
                // A sheet closing: the page (sheet closed) is already underneath. The dim fades off it; the sheet's
                // part of the picture slides down off the screen.
                let sheetTop = top + inset
                sh.backgroundColor = dim; sh.alpha = 1
                host.insertSubview(sh, aboveSubview: w)
                let low = UIView(frame: CGRect(x: wf.minX, y: wf.minY + sheetTop, width: W, height: max(1, H - sheetTop)))
                low.clipsToBounds = true
                low.isUserInteractionEnabled = true
                host.insertSubview(low, aboveSubview: sh)
                p.removeFromSuperview()
                p.frame = CGRect(x: 0, y: -sheetTop, width: W, height: H)
                low.addSubview(p)
                self.band = low
                dur = min(dur, 0.26)
                change = { sh.alpha = 0; low.transform = CGAffineTransform(translationX: 0, y: H - sheetTop) }
            default:
                dur = min(dur, 0.22)
                change = { p.alpha = 0 }
            }
            // iOS-like ease out: fast start, long soft landing.
            let a = UIViewPropertyAnimator(duration: dur, controlPoint1: CGPoint(x: 0.2, y: 0.85), controlPoint2: CGPoint(x: 0.25, y: 1), animations: change)
            a.addCompletion { _ in if self.generation == g { after() } }
            // Starts with the next frame, once the page's new frame is on the glass.
            DispatchQueue.main.async { if self.generation == g { self.meter(true); a.startAnimation() } }
            call.resolve()
        }
    }
}
