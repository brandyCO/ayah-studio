import UIKit
import StoreKit
import Capacitor

/// The App Store's rating card (src/ui/review.ts decides when: after a good moment, rarely). The system shows it at most
/// three times a year and never says whether it showed or whether the person rated.
@objc(ReviewPlugin)
public class ReviewPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ReviewPlugin"
    public let jsName = "Review"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "ask", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "notifSettings", returnType: CAPPluginReturnPromise),
    ]

    @objc func ask(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let scene = UIApplication.shared.connectedScenes
                .first { $0.activationState == .foregroundActive } as? UIWindowScene
            guard let scene else { call.reject("no active scene"); return }
            AppStore.requestReview(in: scene)
            call.resolve(["shown": true])
        }
    }

    /// The app's own notification settings (src/ui/nudges.ts), once the system no longer shows its prompt.
    @objc func notifSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let url = URL(string: UIApplication.openNotificationSettingsURLString) else { call.reject("no url"); return }
            UIApplication.shared.open(url) { ok in ok ? call.resolve() : call.reject("not opened") }
        }
    }
}
