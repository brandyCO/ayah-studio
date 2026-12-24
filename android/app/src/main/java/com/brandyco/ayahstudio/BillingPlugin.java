package com.brandyco.ayahstudio;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import android.content.Intent;
import android.net.Uri;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Devoted in Google Play Billing (src/cloud/billing.ts). The store only takes the payment: each purchase goes to the page,
 * which sends its token to our server (supabase/functions/billing) to check and keep, then calls finish. The server also
 * acknowledges, so a purchase is never refunded for want of it. Prices are Play's own, in the user's currency.
 */
@CapacitorPlugin(name = "Billing")
public class BillingPlugin extends Plugin {
    private BillingClient client;
    private final Map<String, ProductDetails> details = new HashMap<>();
    private PluginCall buying;

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener(this::onPurchases)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .build();
    }

    private interface Then { void run(); }
    private void connected(PluginCall call, Then then) {
        if (client.isReady()) { then.run(); return; }
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) then.run();
                else call.reject("billing unavailable: " + r.getResponseCode());
            }
            @Override public void onBillingServiceDisconnected() { /* connected again on the next call */ }
        });
    }

    @PluginMethod
    public void ready(PluginCall call) {
        connected(call, () -> { JSObject o = new JSObject(); o.put("ok", true); call.resolve(o); });
    }

    /** Every offer of the subscriptions asked for, as billing.ts `Offer`. */
    @PluginMethod
    public void offers(PluginCall call) {
        JSArray subs = call.getArray("subs", new JSArray());
        // one-time products (Support Monaya) are asked for on their own: Play queries one product type at a time
        JSArray once = call.getArray("products", new JSArray());
        boolean inapp = subs.length() == 0 && once.length() > 0;
        List<QueryProductDetailsParams.Product> ps = new ArrayList<>();
        try {
            JSArray ids = inapp ? once : subs;
            for (int i = 0; i < ids.length(); i++)
                ps.add(QueryProductDetailsParams.Product.newBuilder().setProductId(ids.getString(i)).setProductType(inapp ? BillingClient.ProductType.INAPP : BillingClient.ProductType.SUBS).build());
        } catch (Exception e) { call.reject("bad ids"); return; }
        if (ps.isEmpty()) { JSObject o = new JSObject(); o.put("items", new JSArray()); call.resolve(o); return; }
        connected(call, () -> client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(ps).build(), (r, res) -> {
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { call.reject("offers: " + r.getResponseCode()); return; }
            JSArray items = new JSArray();
            for (ProductDetails d : res.getProductDetailsList()) {
                details.put(d.getProductId(), d);
                ProductDetails.OneTimePurchaseOfferDetails one = d.getOneTimePurchaseOfferDetails();
                if (inapp) {
                    if (one == null) continue;
                    JSObject o = new JSObject();
                    o.put("plan", "support");
                    o.put("price", one.getFormattedPrice());
                    o.put("micros", one.getPriceAmountMicros());
                    o.put("currency", one.getPriceCurrencyCode());
                    o.put("trialDays", 0);
                    o.put("basePlan", "");
                    o.put("token", "");
                    o.put("product", d.getProductId());
                    items.put(o);
                    continue;
                }
                List<ProductDetails.SubscriptionOfferDetails> offers = d.getSubscriptionOfferDetails();
                if (offers == null) continue;
                for (ProductDetails.SubscriptionOfferDetails od : offers) {
                    List<ProductDetails.PricingPhase> ph = od.getPricingPhases().getPricingPhaseList();
                    if (ph.isEmpty()) continue;
                    ProductDetails.PricingPhase recur = ph.get(ph.size() - 1), first = ph.get(0);
                    boolean ramadan = "ramadan".equals(od.getOfferId()), winback = "winback".equals(od.getOfferId());
                    JSObject o = new JSObject();
                    o.put("plan", "devoted_family".equals(d.getProductId()) ? "family" : "class".equals(d.getProductId()) ? "class" : od.getBasePlanId());
                    // The Ramadan and win-back years show their own first-year price; every other offer its recurring price.
                    ProductDetails.PricingPhase shown = ramadan || winback ? first : recur;
                    o.put("price", shown.getFormattedPrice());
                    o.put("micros", shown.getPriceAmountMicros());
                    o.put("currency", shown.getPriceCurrencyCode());
                    o.put("trialDays", first.getPriceAmountMicros() == 0 && ph.size() > 1 ? days(first.getBillingPeriod()) : 0);
                    o.put("ramadan", ramadan);
                    o.put("winback", winback);
                    o.put("basePlan", od.getBasePlanId());
                    o.put("token", od.getOfferToken());
                    o.put("product", d.getProductId());
                    items.put(o);
                }
            }
            JSObject out = new JSObject(); out.put("items", items); call.resolve(out);
        }));
    }

    private static int days(String iso) {
        Matcher m = Pattern.compile("P(?:(\\d+)W)?(?:(\\d+)D)?").matcher(iso == null ? "" : iso);
        if (!m.matches()) return 0;
        return (m.group(1) != null ? Integer.parseInt(m.group(1)) * 7 : 0) + (m.group(2) != null ? Integer.parseInt(m.group(2)) : 0);
    }

    @PluginMethod
    public void buy(PluginCall call) {
        ProductDetails d = details.get(call.getString("product", ""));
        String token = call.getString("token", "");
        boolean once = d != null && BillingClient.ProductType.INAPP.equals(d.getProductType());
        if (d == null || (!once && token.isEmpty())) { call.reject("offers not loaded"); return; }
        if (buying != null) { call.reject("busy"); return; }
        BillingFlowParams.ProductDetailsParams.Builder pb = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d);
        if (!once) pb.setOfferToken(token);
        BillingFlowParams.Builder f = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(java.util.Collections.singletonList(pb.build()))
            .setObfuscatedAccountId(call.getString("account", ""));
        // `replace`: from one base plan of a subscription to a larger one (Monaya Class, 30 to 60 students). Play wants the
        // purchase it takes over from; without it the store only answers "already owned".
        if (!Boolean.TRUE.equals(call.getBoolean("replace", false))) { launch(call, f); return; }
        connected(call, () -> client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(), (r, list) -> {
            for (Purchase p : list) if (p.getProducts().contains(d.getProductId()) && p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                f.setSubscriptionUpdateParams(BillingFlowParams.SubscriptionUpdateParams.newBuilder().setOldPurchaseToken(p.getPurchaseToken())
                    .setSubscriptionReplacementMode(BillingFlowParams.SubscriptionUpdateParams.ReplacementMode.CHARGE_PRORATED_PRICE).build());
                break;
            }
            launch(call, f);
        }));
    }
    private void launch(PluginCall call, BillingFlowParams.Builder f) {
        connected(call, () -> getActivity().runOnUiThread(() -> {
            if (buying != null) { call.reject("busy"); return; }
            buying = call;
            call.setKeepAlive(true);
            BillingResult r = client.launchBillingFlow(getActivity(), f.build());
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { buying = null; call.setKeepAlive(false); call.reject("launch: " + r.getResponseCode()); }
        }));
    }

    private static JSObject of(Purchase p) {
        JSObject o = new JSObject();
        o.put("product", p.getProducts().isEmpty() ? "" : p.getProducts().get(0));
        o.put("token", p.getPurchaseToken());
        return o;
    }

    private void onPurchases(BillingResult r, List<Purchase> list) {
        PluginCall c = buying;
        buying = null;
        int code = r.getResponseCode();
        Purchase done = null;
        boolean pending = false;
        if (code == BillingClient.BillingResponseCode.OK && list != null) {
            for (Purchase p : list) {
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { if (done == null) done = p; else notifyListeners("bought", of(p)); }
                else if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) pending = true;
            }
        }
        if (c == null) { if (done != null) notifyListeners("bought", of(done)); return; } // finished outside the sheet
        c.setKeepAlive(false);
        if (done != null) { c.resolve(of(done)); return; }
        JSObject o = new JSObject();
        if (code == BillingClient.BillingResponseCode.USER_CANCELED) { o.put("cancelled", true); c.resolve(o); }
        else if (pending) { o.put("pending", true); c.resolve(o); }
        else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) { o.put("cancelled", true); c.resolve(o); owned(null); }
        else c.reject("purchase: " + code);
    }

    /** What the store holds for this phone's Google account (Restore purchases); with no call, sent as events. */
    @PluginMethod
    public void owned(PluginCall call) {
        // subscriptions, then one-time purchases not consumed yet (a Support Monaya the server has not kept: kept now)
        Then q = () -> client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(), (r, list) -> {
            JSArray items = new JSArray();
            for (Purchase p : list) if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { items.put(of(p)); if (call == null) notifyListeners("bought", of(p)); }
            client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r2, list2) -> {
                for (Purchase p : list2) if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { items.put(of(p)); if (call == null) notifyListeners("bought", of(p)); }
                if (call != null) { JSObject o = new JSObject(); o.put("items", items); call.resolve(o); }
            });
        });
        if (call == null) { if (client.isReady()) q.run(); return; }
        connected(call, q);
    }

    /** The server has it: acknowledged here too (harmless when the server already did). */
    @PluginMethod
    public void finish(PluginCall call) {
        String token = call.getString("token", "");
        if (token.isEmpty()) { call.resolve(); return; }
        connected(call, () -> client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(token).build(), r -> call.resolve()));
    }

    /** Play's own subscription page (change plan, cancel, payment method). */
    @PluginMethod
    public void manage(PluginCall call) {
        String url = "https://play.google.com/store/account/subscriptions?package=" + getContext().getPackageName() + "&sku=" + call.getString("product", "devoted");
        getActivity().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        call.resolve();
    }
}
