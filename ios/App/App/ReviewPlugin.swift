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
}
