import UIKit
import Capacitor

/// The page's "first screen is up" (src/ui/opening.ts → Launch.ready()), the counterpart of Android's LaunchPlugin:
/// the opening layer (AyahBridgeViewController) fades out once the character has played and the page is drawn.
@objc(LaunchPlugin)
public class LaunchPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "LaunchPlugin"
    public let jsName = "Launch"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "ready", returnType: CAPPluginReturnPromise),
    ]
    weak var host: AyahBridgeViewController?

    private static var told = false
    /// Milliseconds since the system started this process (sysctl kinfo_proc), for the start-up speed budget.
    private static func sinceStart() -> Double? {
        var info = kinfo_proc(), size = MemoryLayout<kinfo_proc>.stride
        var mib: [Int32] = [CTL_KERN, KERN_PROC, KERN_PROC_PID, getpid()]
        guard sysctl(&mib, 4, &info, &size, nil, 0) == 0 else { return nil }
        let t = info.kp_proc.p_un.__p_starttime
        let started = Double(t.tv_sec) + Double(t.tv_usec) / 1_000_000
        return (Date().timeIntervalSince1970 - started) * 1000
    }

    @objc func ready(_ call: CAPPluginCall) {
        // How long this start took (first time in the process only; perf.ts perfBudget('start')).
        var r: [String: Any] = [:]
        if !LaunchPlugin.told, let ms = LaunchPlugin.sinceStart() { LaunchPlugin.told = true; r["startMs"] = ms }
        // Answered once the opening has left the screen (the page's start-up work waits for it).
        DispatchQueue.main.async {
            guard let host = self.host else { call.resolve(r); return }
            host.firstScreenUp { call.resolve(r) }
        }
    }
}
