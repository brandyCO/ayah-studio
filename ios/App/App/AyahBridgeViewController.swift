import UIKit
import ImageIO
import Capacitor

/// The app's web view (Capacitor), with Monaya's own small iPhone plugins registered — the counterparts of the
/// Android Java plugins with the same names, so the web code calls them the same way (src/native.ts, src/ui/theme.ts,
/// src/ui/follow.ts). Plugins the iPhone has no counterpart for (the streak / tasbih / prayer widgets, the Play font pack, the Android
/// media service) are simply not registered: `Capacitor.isPluginAvailable()` is false and the app hides or skips them.
class AyahBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(AppIconPlugin())
        bridge?.registerPluginInstance(MediaScanPlugin())
        bridge?.registerPluginInstance(ExportServicePlugin())
        bridge?.registerPluginInstance(SpeechPlugin())
        bridge?.registerPluginInstance(HapticPlugin())
        bridge?.registerPluginInstance(BillingPlugin())
        bridge?.registerPluginInstance(StagePlugin())
        bridge?.registerPluginInstance(MushafPlugin())
        bridge?.registerPluginInstance(ShellPlugin())
        bridge?.registerPluginInstance(MomentPlugin())
        bridge?.registerPluginInstance(ScreenPlugin())
        bridge?.registerPluginInstance(NativeUiPlugin())
        bridge?.registerPluginInstance(ReviewPlugin())
        bridge?.registerPluginInstance(DailyPlugin())
        bridge?.registerPluginInstance(BgDownloadPlugin())
        bridge?.registerPluginInstance(shake)
        let launch = LaunchPlugin()
        launch.host = self
        bridge?.registerPluginInstance(launch)
    }

    // The opening (as on Android, AppActivity.java): opening.webp, the rigged character pre-rendered at 60 fps, plays
    // on a layer in the splash colour over the web view. ImageIO decodes its frames off the main thread and times them
    // from the file, so the page starting underneath cannot make it stutter. He holds his last pose until the page says
    // its first screen is drawn (Launch.ready()), then the layer fades out (at most 7 s).
    private var cover: UIView?
    private var played = false, pageUp = false
    private let started = Date()

    private func playOpening() {
        let splash = UIColor(red: 0x5b / 255, green: 0x3f / 255, blue: 0xbf / 255, alpha: 1)
        let layer = UIView(frame: view.bounds)
        layer.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        layer.backgroundColor = splash
        view.addSubview(layer)
        cover = layer
        // The live opening with the user's own character (StageOpening, owner 2026-12-02 "make it live native"), when
        // the page has handed one over; read and decoded off the main thread while the splash colour shows.
        if StageOpening.exists() {
            DispatchQueue.global(qos: .userInteractive).async { [weak self] in
                let p = StageOpening.load()
                DispatchQueue.main.async {
                    guard let self = self, let layer = self.cover else { return }
                    guard let p = p else { self.playVideo(layer); return }
                    p.play(on: layer)
                    DispatchQueue.main.asyncAfter(deadline: .now() + StageOpening.minSeconds) { [weak self] in
                        self?.played = true
                        self?.finishSoon()
                    }
                }
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 7) { [weak self] in self?.dropCover() }
            return
        }
        playVideo(layer)
    }

    private func playVideo(_ layer: UIView) {
        guard let url = Bundle.main.url(forResource: "opening", withExtension: "webp"),
              let src = CGImageSourceCreateWithURL(url as CFURL, nil),
              let first = CGImageSourceCreateImageAtIndex(src, 0, nil) else {
            played = true
            finishSoon()
            return
        }
        let count = CGImageSourceGetCount(src)
        let pic = UIImageView(image: UIImage(cgImage: first))
        pic.contentMode = .scaleAspectFit
        picRatio = CGFloat(first.height) / CGFloat(max(1, first.width))
        layer.addSubview(pic)
        self.pic = pic
        placePicture()
        CGAnimateImageAtURLWithBlock(url as CFURL, nil) { [weak self, weak pic] index, image, stop in
            pic?.image = UIImage(cgImage: image)
            if index >= count - 1 {
                stop.pointee = true // once, then he holds the last frame
                self?.played = true
                self?.finishSoon()
            }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 7) { [weak self] in self?.dropCover() }
    }

    private weak var pic: UIImageView?
    private var picRatio: CGFloat = 1

    /** Centred a little above the middle, as wide as fits (the same place as on Android). */
    private func placePicture() {
        guard let pic = pic else { return }
        let b = view.bounds
        let w = min(b.width * 0.94, b.height * 0.66 / picRatio)
        pic.frame = CGRect(x: (b.width - w) / 2, y: (b.height - w * picRatio) / 2 - b.height * 0.05, width: w, height: w * picRatio)
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        placePicture()
    }

    /// The page's first screen is drawn; `gone` runs once the opening has left the screen (owner 2026-11-30, "laggy
    /// opening"): the page holds its start-up work (sync, sign-in, tabs built ahead) until then, so the two never
    /// compete while the character plays.
    func firstScreenUp(_ gone: @escaping () -> Void = {}) {
        if openingGone { gone() } else { whenGone.append(gone) }
        pageUp = true
        finishSoon()
    }
    private var openingGone = false
    private var whenGone: [() -> Void] = []
    private func openingDone() {
        openingGone = true
        let run = whenGone
        whenGone = []
        run.forEach { $0() }
    }

    private func finishSoon() {
        if played && pageUp { dropCover() }
    }

    private func dropCover() {
        guard let layer = cover else { return }
        cover = nil
        UIView.animate(withDuration: 0.25, delay: 0, options: [.curveEaseOut], animations: { layer.alpha = 0 }) { [weak self] _ in
            layer.removeFromSuperview()
            self?.openingDone()
        }
    }

    // Shake to report a problem (as ShakePlugin.java). Apple's own shake gesture: the system already tells a shake from
    // walking, running or a bus, and it is the gesture iPhone people know (shake to undo). Not in the first 2.5 s after
    // the app comes up, then at most one every 4 s; nothing reaches the page while it is switched off.
    let shake = ShakePlugin()
    override var canBecomeFirstResponder: Bool { true }
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        if presentedViewController == nil { becomeFirstResponder() }
    }
    override func motionEnded(_ motion: UIEvent.EventSubtype, with event: UIEvent?) {
        if motion == .motionShake { shake.shaken() }
        super.motionEnded(motion, with: event)
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        // The splash colour behind the page while it loads and when it bounces (no white flash).
        let night = UIColor(red: 0x5b / 255, green: 0x3f / 255, blue: 0xbf / 255, alpha: 1)
        view.backgroundColor = night
        webView?.isOpaque = false
        webView?.backgroundColor = night
        webView?.scrollView.backgroundColor = night
        // The page scrolls inside itself; the web view never rubber-bands as a whole.
        webView?.scrollView.bounces = false
        webView?.allowsLinkPreview = false
        playOpening()
    }
}

/// Shake (src/ui/shakeReport.ts): `watch({on})`, the `shake` event, and `snap()` = the screen as it is now as base64 JPEG
/// (`b64`, `w`, `h`, ≤ 1600 px), native screens over the web view included.
@objc(ShakePlugin)
public class ShakePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ShakePlugin"
    public let jsName = "Shake"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "watch", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "snap", returnType: CAPPluginReturnPromise),
    ]
    private var on = false
    private var quietUntil = Date().addingTimeInterval(2.5)

    override public func load() {
        NotificationCenter.default.addObserver(self, selector: #selector(woke), name: UIApplication.didBecomeActiveNotification, object: nil)
    }
    @objc private func woke() { quietUntil = Date().addingTimeInterval(2.5) }

    @objc func watch(_ call: CAPPluginCall) {
        on = call.getBool("on") ?? false
        call.resolve()
    }

    func shaken() {
        let now = Date()
        guard on, now >= quietUntil, UIApplication.shared.applicationState == .active else { return }
        quietUntil = now.addingTimeInterval(4)
        notifyListeners("shake", data: [:])
    }

    @objc func snap(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let win = self.bridge?.viewController?.view.window else { call.reject("no window"); return }
            let b = win.bounds
            let k = min(1, 1600 / (max(b.width, b.height) * win.screen.scale))
            let f = UIGraphicsImageRendererFormat()
            f.scale = win.screen.scale * k
            f.opaque = true
            let img = UIGraphicsImageRenderer(bounds: b, format: f).image { _ in
                _ = win.drawHierarchy(in: b, afterScreenUpdates: false)
            }
            DispatchQueue.global(qos: .userInitiated).async {
                guard let data = img.jpegData(compressionQuality: 0.8) else { call.reject("encode"); return }
                call.resolve(["b64": data.base64EncodedString(), "w": Int(img.size.width * img.scale), "h": Int(img.size.height * img.scale)])
            }
        }
    }
}
