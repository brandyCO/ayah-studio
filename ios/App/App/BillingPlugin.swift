import UIKit
import Capacitor
import StoreKit

/// Devoted in StoreKit 2 (src/cloud/billing.ts). The App Store only takes the payment: each signed transaction goes to the
/// page, which sends it to our server (supabase/functions/billing) to check and keep, then calls finish. Prices are
/// Apple's own, in the user's currency. Transactions finished elsewhere (Ask to Buy, renewals) arrive as `bought` events.
@objc(BillingPlugin)
public class BillingPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BillingPlugin"
    public let jsName = "Billing"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "ready", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "offers", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "owned", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "finish", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "manage", returnType: CAPPluginReturnPromise),
    ]
    private var products: [String: Product] = [:]
    private var waiting: [String: Transaction] = [:] // jws → transaction, finished once the server has it
    private var updates: Task<Void, Never>?

    override public func load() {
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                guard let self, case .verified(let t) = result else { continue }
                self.waiting[result.jwsRepresentation] = t
                self.notifyListeners("bought", data: ["product": t.productID, "jws": result.jwsRepresentation])
            }
        }
    }
    deinit { updates?.cancel() }

    @objc func ready(_ call: CAPPluginCall) { call.resolve(["ok": AppStore.canMakePayments]) }

    @objc func offers(_ call: CAPPluginCall) {
        let ids = (call.getArray("products") as? [String]) ?? []
        Task {
            do {
                let ps = try await Product.products(for: ids)
                var items: [[String: Any]] = []
                for p in ps {
                    products[p.id] = p
                    if p.type == .consumable { // Support Monaya: a one-time amount, bought again whenever the user likes
                        items.append(["plan": "support", "price": p.displayPrice, "micros": NSDecimalNumber(decimal: p.price * 1_000_000).int64Value,
                                      "currency": p.priceFormatStyle.currencyCode, "trialDays": 0, "basePlan": "support", "token": p.id, "product": p.id])
                        continue
                    }
                    guard let sub = p.subscription else { continue }
                    var trial = 0
                    if let intro = sub.introductoryOffer, intro.paymentMode == .freeTrial, await sub.isEligibleForIntroOffer {
                        let u = intro.period.unit, v = intro.period.value
                        trial = u == .day ? v : u == .week ? v * 7 : u == .month ? v * 30 : v * 365
                    }
                    let plan = p.id.hasPrefix("class.") ? "class" : p.id.contains("family") ? "family" : p.id == "devoted.month" ? "month" : "year"
                    items.append(["plan": plan, "price": p.displayPrice, "micros": NSDecimalNumber(decimal: p.price * 1_000_000).int64Value,
                                  "currency": p.priceFormatStyle.currencyCode, "trialDays": trial, "ramadan": p.id == "devoted.year.ramadan", "winback": p.id == "devoted.year.winback",
                                  "basePlan": plan, "token": p.id, "product": p.id])
                }
                call.resolve(["items": items])
            } catch { call.reject("offers: \(error.localizedDescription)") }
        }
    }

    @objc func buy(_ call: CAPPluginCall) {
        guard let p = products[call.getString("product") ?? ""] else { call.reject("offers not loaded"); return }
        var opts: Set<Product.PurchaseOption> = []
        if let acc = UUID(uuidString: call.getString("account") ?? "") { opts.insert(.appAccountToken(acc)) }
        Task {
            do {
                switch try await p.purchase(options: opts) {
                case .success(let result):
                    guard case .verified(let t) = result else { call.reject("unverified"); return }
                    waiting[result.jwsRepresentation] = t
                    call.resolve(["product": t.productID, "jws": result.jwsRepresentation])
                case .pending: call.resolve(["pending": true])
                case .userCancelled: call.resolve(["cancelled": true])
                @unknown default: call.resolve(["cancelled": true])
                }
            } catch { call.reject("purchase: \(error.localizedDescription)") }
        }
    }

    @objc func owned(_ call: CAPPluginCall) {
        Task {
            try? await AppStore.sync() // Restore purchases: asks the App Store for this Apple ID's transactions
            var items: [[String: Any]] = []
            for await result in Transaction.currentEntitlements {
                guard case .verified(let t) = result else { continue }
                waiting[result.jwsRepresentation] = t
                items.append(["product": t.productID, "jws": result.jwsRepresentation])
            }
            call.resolve(["items": items])
        }
    }

    @objc func finish(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        Task {
            if let t = waiting.removeValue(forKey: id) { await t.finish() }
            call.resolve()
        }
    }

    @objc func manage(_ call: CAPPluginCall) {
        Task { @MainActor in
            if let scene = UIApplication.shared.connectedScenes.first(where: { $0.activationState == .foregroundActive }) as? UIWindowScene {
                try? await AppStore.showManageSubscriptions(in: scene)
            }
            call.resolve()
        }
    }
}
