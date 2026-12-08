import UIKit
import Capacitor

/// The phone's own haptics only (owner rule 2026-12-08): UIFeedbackGenerator, which follows the phone's System Haptics
/// setting and Low Power Mode. Nothing when the in-app switch (Me → ⚙ → App → Vibration, src/haptics.ts) is off;
/// never two within 70 ms. Used by the page (feel), the kit's taps (NativeUiPlugin) and the moments (MomentPlugin).
enum Haptics {
    static var on: Bool = UserDefaults.standard.object(forKey: "haptics") as? Bool ?? true
    private static var last: CFTimeInterval = 0
    private static let sel = UISelectionFeedbackGenerator()
    private static let light = UIImpactFeedbackGenerator(style: .light)
    private static let medium = UIImpactFeedbackGenerator(style: .medium)
    private static let note = UINotificationFeedbackGenerator()

    /// tick: a selection or a snap · tap: a light tap · confirm / reject: an answer · thud: a landing · press: a long press
    static func feel(_ k: String) {
        guard on else { return }
        let now = CACurrentMediaTime()
        if now - last < 0.07 { return }
        last = now
        switch k {
        case "tick": sel.selectionChanged()
        case "confirm": note.notificationOccurred(.success)
        case "reject": note.notificationOccurred(.error)
        case "thud", "press": medium.impactOccurred(intensity: 0.7)
        default: light.impactOccurred()
        }
    }

    /// A vibrate() pattern (buzz, pause, buzz…) as feels: ≤ 10 ms a tick, ≤ 24 a tap, longer a thud; pauses kept.
    static func pattern(_ p: [Double]) {
        var at = 0.0
        for (i, ms) in p.enumerated() {
            if i % 2 == 0 && ms > 0 {
                let k = ms <= 10 ? "tick" : ms <= 24 ? "tap" : "thud"
                DispatchQueue.main.asyncAfter(deadline: .now() + at / 1000) { feel(k) }
            }
            at += max(0, ms)
        }
    }
}

@objc(HapticPlugin)
public class HapticPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "HapticPlugin"
    public let jsName = "Haptic"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "feel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "impact", returnType: CAPPluginReturnNone),
    ]

    @objc func feel(_ call: CAPPluginCall) {
        let k = call.getString("k") ?? "tap"
        DispatchQueue.main.async { Haptics.feel(k) }
        call.resolve()
    }

    /// The in-app switch: the kit's tap ticks and the moments follow it too.
    @objc func set(_ call: CAPPluginCall) {
        let v = call.getBool("on") ?? true
        UserDefaults.standard.set(v, forKey: "haptics")
        DispatchQueue.main.async { Haptics.on = v }
        call.resolve()
    }

    /// Older pages: impact(style) as a feel.
    @objc func impact(_ call: CAPPluginCall) {
        let style = call.getString("style") ?? "light"
        DispatchQueue.main.async { Haptics.feel(style == "light" ? "tap" : "thud") }
    }
}
