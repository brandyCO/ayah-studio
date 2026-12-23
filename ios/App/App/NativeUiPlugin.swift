import UIKit
import QuartzCore
import CoreText
import WebKit
import Capacitor
import PhotosUI

// The one native screen kit on the iPhone (owner 2026-12-02: "we are heading in the Duolingo direction", "even scrolling
// screens, any screen"): the same as Android's NativeUi.java / NativeUiPlugin.java, line for line where it lays out.
// A screen is a tree of boxes in rows and columns, text, art and character slots (src/native/nativeUi.ts, the spec);
// `uiLay()` is nativeUi.ts's lay(). Each node is drawn by its own Core Animation layers, so scrolling a long screen
// costs the GPU only. Text is set with Core Text in the app's own fonts (Nunito, Noto Sans Arabic, KFGQPC as TTF).

// ---------- the tree (nativeUi.ts `N`)
final class UiN {
    /// Kit text follows the phone's text size and Easy mode (1–1.3×, nativeUi.ts textScale(), set by appearance {ts}):
    /// applied to text nodes as they are parsed.
    static var ts: CGFloat = 1
    var t: Character = "b", k: String?, d: Character = "c", gap: CGFloat = 0, p: [CGFloat] = [0, 0, 0, 0]
    var al: Character? = nil, jc: Character = "s", selfAl: Character? = nil
    var w: CGFloat?, h: CGFloat?, pw: CGFloat?, minH: CGFloat = 0, grow: CGFloat = 0, dx: CGFloat = 0
    var fit = false, wrap = false, hs = false, hx = false, rtl: Bool?
    /// a column at most this tall whose children scroll inside it (0: none)
    var vs: CGFloat = 0
    var abs: [CGFloat?]?
    var bg: CGColor?, gp: [CGFloat] = [], gc: [CGColor] = [], ga: CGFloat = 180
    var r: [CGFloat] = [0, 0, 0, 0], bdw: CGFloat = 0, bdc: CGColor?, edgeH: CGFloat = 0, edgeC: CGColor?
    var shY: CGFloat = 0, shB: CGFloat = 0, shC: CGColor?
    var op: CGFloat = 1, clip = false, kids: [UiN] = [], tap: String?, hold: String?, label: String?, id: String?, anim: String?
    var s: String?, z: CGFloat = 15, lh: CGFloat = 0, wt = 700, c: CGColor = stageColor("#ff1f2a37", .black), f: Character = "u", ta: Character = "s"
    var ln = 0, ls: CGFloat = 0, img: String?, code: String?
    /// A living picture (src/native/livingKit.ts): its parts as StageLiving reads them, part `i` drawn from art `lvi[i]`.
    var lv: String?, lvi: [String] = []
    /// a pad written on with a finger (its id): strokes drawn in ink (`c`, `z` thick) and sent back (`trace`)
    var tr: String?
    /// seconds before a once-per-key anim (or a ring's sweep) starts
    var ad: CGFloat = 0
    /// a progress ring in the box (nativeUi.ts `ring`): share, stroke, share it sweeps from (nil: none); its colours
    var ring: [CGFloat]?, ringFrom: CGFloat?, ringTrack: CGColor?, ringArc: CGColor?
    // set by layout
    var lines: [CTLine] = [], textRtl = false

    func copy() -> UiN {
        let n = UiN()
        n.t = t; n.k = k; n.d = d; n.gap = gap; n.p = p; n.al = al; n.jc = jc; n.selfAl = selfAl; n.w = w; n.h = h; n.pw = pw
        n.minH = minH; n.grow = grow; n.dx = dx; n.fit = fit; n.wrap = wrap; n.hs = hs; n.hx = hx; n.vs = vs; n.rtl = rtl; n.abs = abs
        n.bg = bg; n.gp = gp; n.gc = gc; n.ga = ga; n.r = r; n.bdw = bdw; n.bdc = bdc; n.edgeH = edgeH; n.edgeC = edgeC
        n.shY = shY; n.shB = shB; n.shC = shC; n.op = op; n.clip = clip; n.kids = kids; n.tap = tap; n.hold = hold
        n.label = label; n.id = id; n.anim = anim; n.s = s; n.z = z; n.lh = lh; n.wt = wt; n.c = c; n.f = f; n.ta = ta
        n.ln = ln; n.ls = ls; n.img = img; n.code = code; n.lv = lv; n.lvi = lvi; n.tr = tr
        n.ad = ad; n.ring = ring; n.ringFrom = ringFrom; n.ringTrack = ringTrack; n.ringArc = ringArc
        return n
    }

    private static func ch(_ o: [String: Any], _ k: String) -> Character? {
        guard let s = o[k] as? String, let c = s.first else { return nil }
        return c
    }
    private static func fl(_ o: [String: Any], _ k: String) -> CGFloat? {
        guard let v = o[k], !(v is NSNull) else { return nil }
        if let n = v as? NSNumber { return CGFloat(truncating: n) }
        return nil
    }
    private static func col(_ v: Any?) -> CGColor? { (v as? String).map { stageColor($0, .clear) } }

    static func parse(_ o: [String: Any]) -> UiN {
        let n = UiN()
        n.t = ch(o, "t") ?? "b"; n.k = o["k"] as? String; n.d = ch(o, "d") ?? "c"; n.gap = fl(o, "gap") ?? 0
        if let p = o["p"] as? [Any] { for i in 0..<min(4, p.count) { n.p[i] = num(p[i]) } }
        n.al = ch(o, "al"); n.jc = ch(o, "jc") ?? "s"; n.selfAl = ch(o, "self")
        n.w = fl(o, "w"); n.h = fl(o, "h"); n.pw = fl(o, "pw"); n.minH = fl(o, "minH") ?? 0; n.grow = fl(o, "grow") ?? 0
        n.fit = (o["fit"] as? Bool) ?? false; n.hx = (o["hx"] as? Bool) ?? false; n.wrap = (o["wrap"] as? Bool) ?? false; n.hs = (o["hs"] as? Bool) ?? false; n.vs = fl(o, "vs") ?? 0; n.dx = fl(o, "dx") ?? 0
        n.rtl = o["rtl"] as? Bool
        if let a = o["abs"] as? [Any] { n.abs = (0..<4).map { i -> CGFloat? in i < a.count && !(a[i] is NSNull) ? num(a[i]) : nil } }
        n.bg = col(o["bg"])
        if let g = o["g"] as? [String: Any], let st = g["s"] as? [Any] {
            for e in st { if let a = e as? [Any], a.count >= 2 { n.gp.append(num(a[0])); n.gc.append(stageColor(a[1] as? String, .clear)) } }
            n.ga = fl(g, "a") ?? 180
        }
        if let r = o["r"] as? [Any] { for i in 0..<min(4, r.count) { n.r[i] = num(r[i]) } }
        else if let r = fl(o, "r") { n.r = [r, r, r, r] }
        if let bd = o["bd"] as? [Any], bd.count >= 2 { n.bdw = num(bd[0]); n.bdc = col(bd[1]) }
        if let ed = o["edge"] as? [Any], ed.count >= 2 { n.edgeH = num(ed[0]); n.edgeC = col(ed[1]) }
        if let sh = o["sh"] as? [Any], sh.count >= 3 { n.shY = num(sh[0]); n.shB = num(sh[1]); n.shC = col(sh[2]) }
        n.op = fl(o, "op") ?? 1; n.clip = (o["clip"] as? Bool) ?? false
        n.tr = o["tr"] as? String
        n.tap = o["tap"] as? String; n.hold = o["hold"] as? String; n.label = o["label"] as? String; n.id = o["id"] as? String; n.anim = o["anim"] as? String
        n.ad = fl(o, "ad") ?? 0
        if let rg = o["ring"] as? [Any], rg.count >= 4 {
            n.ring = [num(rg[0]), num(rg[1])]; n.ringTrack = col(rg[2]); n.ringArc = col(rg[3])
            if rg.count >= 5, !(rg[4] is NSNull) { n.ringFrom = num(rg[4]) }
        }
        n.s = o["s"] as? String; n.z = fl(o, "z") ?? 15; n.lh = fl(o, "lh") ?? 0
        if let wt = o["wt"] as? NSNumber { n.wt = wt.intValue }
        if let c = col(o["c"]) { n.c = c }
        n.f = ch(o, "f") ?? "u"; n.ta = ch(o, "ta") ?? "s"
        if let l = o["ln"] as? NSNumber { n.ln = l.intValue }
        n.ls = fl(o, "ls") ?? 0; n.img = o["img"] as? String; n.code = o["code"] as? String
        let ts = UiN.ts
        if n.t == "x" && ts != 1 { n.z *= ts; n.lh *= ts; n.ls *= ts }
        n.lv = o["lv"] as? String; n.lvi = (o["lvi"] as? [Any])?.compactMap { $0 as? String } ?? []
        if let ks = o["kids"] as? [Any] { for k in ks { if let ko = k as? [String: Any] { n.kids.append(parse(ko)) } } }
        return n
    }
}

final class UiBox { var x: CGFloat = 0, y: CGFloat = 0, w: CGFloat = 0, h: CGFloat = 0, hsMax: CGFloat = 0, vsMax: CGFloat = 0; var kids: [UiBox]? }

// ---------- fonts: the app's own, sent once as TTF (`font`)
enum UiFonts {
    static var files: [String: CGFont] = [:]
    static var cache: [String: CTFont] = [:]
    static let lock = NSLock()
    static func add(_ name: String, _ data: Data) {
        guard let pr = CGDataProvider(data: data as CFData), let f = CGFont(pr) else { return }
        lock.lock(); files[name] = f; cache.removeAll(); lock.unlock()
    }
    static func arabic(_ s: String?) -> Bool {
        guard let s = s else { return false }
        for u in s.unicodeScalars {
            let v = u.value
            if (0x0600...0x06ff).contains(v) || (0x0750...0x077f).contains(v) || (0x08a0...0x08ff).contains(v) || (0xfb50...0xfdef).contains(v) || (0xfe70...0xfeff).contains(v) { return true }
        }
        return false
    }
    static func font(_ n: UiN) -> CTFont {
        let ar = arabic(n.s)
        let name = n.f == "q" ? "UthmanicHafs" : n.f == "a" ? "AmiriQuran" : ar ? (n.wt >= 600 ? "ArabicUI-b" : "ArabicUI") : n.f == "s" ? "system" : n.f == "r" ? "serif" : "Nunito"
        let key = "\(name)\(n.wt)@\(n.z)"
        lock.lock(); defer { lock.unlock() }
        if let f = cache[key] { return f }
        var out: CTFont
        if name == "system" || name == "serif" { // the web's body text (system-ui) / its serif translations: the phone's own font at the weight asked
            let sys = UIFont.systemFont(ofSize: n.z, weight: n.wt >= 800 ? .heavy : n.wt >= 700 ? .bold : n.wt >= 600 ? .semibold : n.wt >= 500 ? .medium : .regular)
            if name == "serif", let d = sys.fontDescriptor.withDesign(.serif) { out = UIFont(descriptor: d, size: n.z) as CTFont } else { out = sys as CTFont }
        } else if let g = files[name] {
            if name == "Nunito" {
                let attrs: [CFString: Any] = [kCTFontVariationAttribute: [0x77676874: n.wt]] // 'wght'
                out = CTFontCreateWithGraphicsFont(g, n.z, nil, CTFontDescriptorCreateWithAttributes(attrs as CFDictionary))
            } else { out = CTFontCreateWithGraphicsFont(g, n.z, nil, nil) }
        } else {
            out = UIFont.systemFont(ofSize: n.z, weight: n.wt >= 800 ? .heavy : n.wt >= 600 ? .bold : n.wt >= 500 ? .medium : .regular) as CTFont
        }
        cache[key] = out
        return out
    }
}

// ---------- text (Java textLayout / measure)
private func uiLineH(_ n: UiN) -> CGFloat { n.lh > 0 ? n.lh : (n.z * 1.3).rounded() }
private func uiText(_ n: UiN, _ maxW: CGFloat, _ rtl: Bool) -> [CTLine] {
    let s = n.s ?? ""
    if s.isEmpty { return [] }
    let font = UiFonts.font(n)
    var dir = rtl ? CTWritingDirection.rightToLeft : CTWritingDirection.leftToRight
    // first strong letter decides, the screen's direction otherwise (Android FIRSTSTRONG_*)
    for u in s.unicodeScalars {
        let v = u.value
        if UiFonts.arabic(String(u)) || (0x0590...0x05ff).contains(v) { dir = .rightToLeft; break }
        if CharacterSet.letters.contains(u) { dir = .leftToRight; break }
    }
    var d = dir
    let para: CTParagraphStyle = withUnsafePointer(to: &d) { ptr in
        let settings = [CTParagraphStyleSetting(spec: .baseWritingDirection, valueSize: MemoryLayout<CTWritingDirection>.size, value: UnsafeRawPointer(ptr))]
        return CTParagraphStyleCreate(settings, settings.count)
    }
    var attrs: [NSAttributedString.Key: Any] = [.font: font, NSAttributedString.Key(kCTParagraphStyleAttributeName as String): para,
                                                NSAttributedString.Key(kCTForegroundColorAttributeName as String): n.c]
    if n.ls != 0 { attrs[.kern] = n.ls }
    let a = NSMutableAttributedString(string: s, attributes: attrs)
    sawsFit(a, font)
    let fs = CTFramesetterCreateWithAttributedString(a)
    let path = CGPath(rect: CGRect(x: 0, y: 0, width: max(1, maxW), height: 100_000), transform: nil)
    let frame = CTFramesetterCreateFrame(fs, CFRange(location: 0, length: 0), path, nil)
    var lines = (CTFrameGetLines(frame) as? [CTLine]) ?? []
    if n.ln > 0 && lines.count > n.ln {
        let last = lines[n.ln - 1]
        let start = CTLineGetStringRange(last).location
        let rest = a.attributedSubstring(from: NSRange(location: start, length: a.length - start))
        let full = CTLineCreateWithAttributedString(rest)
        let ell = CTLineCreateWithAttributedString(NSAttributedString(string: "…", attributes: attrs))
        let cut = CTLineCreateTruncatedLine(full, Double(maxW), .end, ell) ?? last
        lines = Array(lines.prefix(n.ln - 1)) + [cut]
    }
    n.textRtl = dir == .rightToLeft
    return lines
}
/// ﷺ (U+FDFA) drawn at the text's own size: the phone's Arabic face draws it as one long ligature taller than the line
/// (Marwan's screenshot, 2026-12-07), so its run gets that face scaled until the glyph's ink fits the line's height.
private func sawsFit(_ a: NSMutableAttributedString, _ font: CTFont) {
    let str = a.string as NSString
    var at = str.range(of: "\u{FDFA}")
    guard at.location != NSNotFound else { return }
    let fb = CTFontCreateForString(font, "\u{FDFA}" as CFString, CFRange(location: 0, length: 1))
    var ch: [UniChar] = [0xFDFA], g: [CGGlyph] = [0]
    guard CTFontGetGlyphsForCharacters(fb, &ch, &g, 1) else { return }
    var ink = CGRect.zero
    CTFontGetBoundingRectsForGlyphs(fb, .horizontal, &g, &ink, 1)
    let room = (CTFontGetAscent(font) + CTFontGetDescent(font)) * 0.9
    guard ink.height > room, ink.height > 0 else { return }
    let small = CTFontCreateCopyWithAttributes(fb, CTFontGetSize(fb) * room / ink.height, nil, nil)
    while at.location != NSNotFound {
        a.addAttribute(.font, value: small, range: at)
        let from = at.location + at.length
        at = str.range(of: "\u{FDFA}", options: [], range: NSRange(location: from, length: str.length - from))
    }
}
private func uiLineW(_ l: CTLine) -> CGFloat {
    CGFloat(CTLineGetTypographicBounds(l, nil, nil, nil) - CTLineGetTrailingWhitespaceWidth(l))
}
private func uiMeasure(_ n: UiN, _ maxW: CGFloat, _ rtl: Bool) -> (CGFloat, CGFloat) {
    let ls = uiText(n, maxW, rtl)
    var w: CGFloat = 0
    for l in ls { w = max(w, uiLineW(l)) }
    return (min(maxW, ceil(w)), CGFloat(ls.count) * uiLineH(n))
}

// ---------- layout (nativeUi.ts lay(), NativeUi.java lay())
func uiLay(_ n: UiN, _ maxW: CGFloat, _ rtlIn: Bool) -> UiBox {
    let out = UiBox()
    let rtl = n.rtl ?? rtlIn
    if n.t == "x" { let s = uiMeasure(n, n.w ?? maxW, rtl); out.w = n.w ?? s.0; out.h = n.h ?? s.1; return out }
    if n.t != "b" { out.w = n.w ?? maxW; out.h = n.h ?? out.w; return out }
    let p = n.p, g = n.gap
    let W = n.w ?? (n.pw.map { maxW * $0 } ?? maxW), inner = max(0, W - p[1] - p[3])
    let flow = n.kids.filter { $0.abs == nil }
    var boxes: [UiBox] = []
    var cw: CGFloat = 0, chh: CGFloat = 0
    if n.d == "r" && n.wrap {
        let all = flow.map { uiLay($0, inner, rtl) }
        var y: CGFloat = 0, i = 0
        while i < all.count {
            var j = i; var lw: CGFloat = 0, lh: CGFloat = 0
            while j < all.count && (j == i || lw + g + all[j].w <= inner + 0.5) { lw += (j > i ? g : 0) + all[j].w; lh = max(lh, all[j].h); j += 1 }
            var x: CGFloat = n.jc == "c" ? (inner - lw) / 2 : n.jc == "e" ? inner - lw : 0
            for q in i..<j {
                let al = flow[q].selfAl ?? n.al ?? "c"
                all[q].x = x; all[q].y = y + (al == "s" ? 0 : al == "e" ? lh - all[q].h : (lh - all[q].h) / 2)
                x += all[q].w + g
            }
            cw = max(cw, lw); y += lh + (j < all.count ? g : 0); i = j
        }
        chh = y
        // A row that fits its content places its lines against its widest line, not the room it was given.
        if n.fit && n.w == nil && n.pw == nil { let sh: CGFloat = n.jc == "c" ? (inner - cw) / 2 : n.jc == "e" ? inner - cw : 0; if sh != 0 { for b in all { b.x -= sh } } }
        if !n.fit { cw = inner }
        boxes = all
    } else if n.d == "r" {
        var sizes = [UiBox?](repeating: nil, count: flow.count)
        var used: CGFloat = 0, gs: CGFloat = 0
        for (i, k) in flow.enumerated() { if k.grow == 0 { let b = uiLay(k, inner, rtl); sizes[i] = b; used += b.w }; gs += k.grow }
        used += g * CGFloat(max(0, flow.count - 1))
        let left = max(0, inner - used)
        for i in 0..<flow.count where sizes[i] == nil {
            let k = flow[i].copy()
            if k.w == nil { k.w = gs > 0 ? left * flow[i].grow / gs : 0 }
            sizes[i] = uiLay(k, inner, rtl)
        }
        var all = sizes.map { $0! }
        var total: CGFloat = 0
        for s in all { chh = max(chh, s.h); total += s.w }
        total += g * CGFloat(max(0, all.count - 1))
        var x: CGFloat = 0, step = g
        let free = gs > 0 || (n.fit && n.w == nil && n.pw == nil) ? 0 : max(0, inner - total) // a row that fits its content has no room to spread
        if n.jc == "c" { x = free / 2 } else if n.jc == "e" { x = free } else if n.jc == "b" && all.count > 1 { step = g + free / CGFloat(all.count - 1) }
        for i in 0..<all.count {
            let k = flow[i]
            let al = k.selfAl ?? n.al ?? "c"
            var hh = all[i].h
            if al == "x" && k.h == nil { let c2 = k.copy(); c2.h = chh; c2.w = all[i].w; let r2 = uiLay(c2, inner, rtl); r2.h = chh; all[i] = r2; hh = chh }
            let y: CGFloat = al == "s" || al == "x" ? 0 : al == "e" ? chh - hh : (chh - hh) / 2
            all[i].x = x; all[i].y = y
            x += all[i].w + step
        }
        cw = n.fit ? total : inner
        if n.hs { out.hsMax = max(0, total - inner) } // a row that scrolls sideways (the web's overflow-x: auto)
        boxes = all
    } else {
        var y: CGFloat = 0
        for (i, k) in flow.enumerated() {
            let al = k.selfAl ?? n.al ?? "x"
            let fitKid = al != "x" || k.fit || n.fit
            var kk = k
            if fitKid && k.t == "b" { kk = k.copy(); kk.fit = true }
            let s = uiLay(kk, inner, rtl)
            if !fitKid && (k.t == "b" || k.t == "x") && k.w == nil { s.w = inner }
            s.x = al == "c" ? (inner - s.w) / 2 : al == "e" ? inner - s.w : 0
            s.y = y
            y += s.h + (i < flow.count - 1 ? g : 0)
            cw = max(cw, s.w)
            boxes.append(s)
        }
        chh = y
        if !n.fit { cw = inner } else {
            // a fitting column places its children against its own width
            let ref = n.w != nil || n.pw != nil ? inner : cw
            for (i, k) in flow.enumerated() { let al = k.selfAl ?? n.al ?? "x"; let b = boxes[i]; b.x = al == "c" ? (ref - b.w) / 2 : al == "e" ? ref - b.w : 0 }
        }
    }
    let w = n.w ?? (n.fit ? cw + p[1] + p[3] : W)
    var h = max(n.h ?? (chh + p[0] + p[2]), n.minH)
    if n.vs > 0 && n.d != "r" { let full = chh + p[0] + p[2]; if n.h == nil { h = max(min(full, n.vs), n.minH) }; out.vsMax = max(0, full - h) } // a column that scrolls inside itself
    // room a minimum height adds: a column by `jc`, a row by its children's `al` (centred by default)
    let extra = h - (chh + p[0] + p[2]) // a fixed height too (an icon centred in its round button)
    if extra > 0.5 { for (i, b) in boxes.enumerated() { let k = flow[i]; let c = n.d == "r" ? (k.selfAl ?? n.al ?? "c") : n.jc; b.y += c == "c" ? extra / 2 : c == "e" ? extra : c == "b" && boxes.count > 1 ? extra * CGFloat(i) / CGFloat(boxes.count - 1) : 0 } }
    for b in boxes { b.x += p[3]; b.y += p[0] }
    if rtl { for b in boxes { b.x = w - b.x - b.w } }
    var over: [UiBox] = []
    for k in n.kids {
        guard let a = k.abs else { continue }
        let L = rtl ? a[1] : a[3], R = rtl ? a[3] : a[1]
        let kw: CGFloat? = k.w ?? ((L != nil && R != nil) ? w - L! - R! : nil)
        let kk = k.copy()
        if let kw = kw { kk.w = kw } else { kk.fit = true }
        let s = uiLay(kk, w, rtl)
        let kh = k.h ?? ((a[0] != nil && a[2] != nil) ? h - a[0]! - a[2]! : s.h)
        s.h = kh
        s.x = L ?? (R.map { w - $0 - s.w } ?? (w - s.w) / 2)
        s.y = a[0] ?? (a[2].map { h - $0 - kh } ?? (h - kh) / 2)
        over.append(s)
    }
    out.w = w; out.h = h; out.kids = []
    var fi = 0, oi = 0
    for k in n.kids { if k.abs != nil { out.kids!.append(over[oi]); oi += 1 } else { out.kids!.append(boxes[fi]); fi += 1 } }
    return out
}

// ---------- drawing: a layer per node
/// A damped spring from s0 to 1 at p (nativeUi.ts springAt).
private func springAt(_ p: CGFloat, _ s0: CGFloat, _ k: CGFloat, _ w: CGFloat) -> CGFloat { 1 + (s0 - 1) * exp(-k * p) * cos(w * .pi * p) }
private func uiPath(_ r: CGRect, _ rad: [CGFloat]) -> CGPath {
    if rad[0] < 0 { return CGPath(ellipseIn: r, transform: nil) } // an ellipse filling the box (the path's coins)
    let m = min(r.width, r.height) / 2
    let tl = min(rad[0], m), tr = min(rad[1], m), br = min(rad[2], m), bl = min(rad[3], m)
    let p = CGMutablePath()
    p.move(to: CGPoint(x: r.minX + tl, y: r.minY))
    p.addLine(to: CGPoint(x: r.maxX - tr, y: r.minY))
    if tr > 0 { p.addArc(tangent1End: CGPoint(x: r.maxX, y: r.minY), tangent2End: CGPoint(x: r.maxX, y: r.minY + tr), radius: tr) }
    p.addLine(to: CGPoint(x: r.maxX, y: r.maxY - br))
    if br > 0 { p.addArc(tangent1End: CGPoint(x: r.maxX, y: r.maxY), tangent2End: CGPoint(x: r.maxX - br, y: r.maxY), radius: br) }
    p.addLine(to: CGPoint(x: r.minX + bl, y: r.maxY))
    if bl > 0 { p.addArc(tangent1End: CGPoint(x: r.minX, y: r.maxY), tangent2End: CGPoint(x: r.minX, y: r.maxY - bl), radius: bl) }
    p.addLine(to: CGPoint(x: r.minX, y: r.minY + tl))
    if tl > 0 { p.addArc(tangent1End: CGPoint(x: r.minX, y: r.minY), tangent2End: CGPoint(x: r.minX + tl, y: r.minY), radius: tl) }
    p.closeSubpath()
    return p
}

/// The layers of one node: `face` holds what sinks when pressed (fill, border, kids).
final class UiLayers {
    let node: UiN; let box: UiBox; let root = CALayer(); let face = CALayer(); var shade: CAShapeLayer?; var strip: CALayer?; var ink: CAShapeLayer?
    var kids: [UiLayers] = []; var frameIn: CGRect
    init(_ n: UiN, _ b: UiBox, _ fr: CGRect) { node = n; box = b; frameIn = fr }
}

final class UiKitView: UIView, UIGestureRecognizerDelegate {
    let rtl: Bool; let on: (String, Bool) -> Void
    private(set) var root: UiN?; private(set) var box: UiBox?
    private var laidW: CGFloat = -1, top: UiLayers?
    private var pressed: UiLayers?, start: CGPoint = .zero, held = false
    private var holdTimer: Timer?

    init(rtl: Bool, on: @escaping (String, Bool) -> Void) {
        self.rtl = rtl; self.on = on
        super.init(frame: .zero)
        backgroundColor = .clear; isMultipleTouchEnabled = false
        addGestureRecognizer(pan)
    }
    required init?(coder: NSCoder) { fatalError() }

    func set(_ n: UiN) { root = n; laidW = -1; if bounds.width > 0 { _ = layNow(bounds.width) } }
    @discardableResult func layNow(_ w: CGFloat) -> UiBox? {
        guard let r = root else { return nil }
        let b = uiLay(r, w, rtl); box = b; laidW = w
        texts(r, b, rtl)
        CATransaction.begin(); CATransaction.setDisableActions(true)
        top?.root.removeFromSuperlayer()
        let l = build(r, b, 0, 0)
        layer.addSublayer(l.root); top = l
        CATransaction.commit()
        accDirty()
        return b
    }
    override var intrinsicContentSize: CGSize { CGSize(width: UIView.noIntrinsicMetric, height: box?.h ?? 0) }
    override func layoutSubviews() { super.layoutSubviews(); if bounds.width > 0 && abs(laidW - bounds.width) > 0.5 { layNow(bounds.width) } }

    private func texts(_ n: UiN, _ b: UiBox, _ dirIn: Bool) {
        let dir = n.rtl ?? dirIn
        if n.t == "x" { n.lines = uiText(n, b.w, dir); return }
        guard let ks = b.kids else { return }
        for (i, k) in n.kids.enumerated() { texts(k, ks[i], dir) }
    }

    /// The layer drawing node `id` (what a hero move snaps and hides), or nil.
    func layerFor(_ id: String) -> CALayer? {
        func find(_ L: UiLayers) -> CALayer? { if L.node.id == id { return L.root }; for k in L.kids { if let r = find(k) { return r } }; return nil }
        return top.flatMap(find)
    }

    /// Where each node with an `id` (or a character slot, "slot:code") was put: CSS px from this view's top left.
    func places(into out: inout [String: [Double]], dy: CGFloat = 0) {
        guard let r = root, let b = box else { return }
        places(r, b, 0, dy, &out)
    }
    private func places(_ n: UiN, _ b: UiBox, _ x0: CGFloat, _ y0: CGFloat, _ out: inout [String: [Double]]) {
        let x = x0 + b.x + (rtl ? -n.dx : n.dx), y = y0 + b.y
        if let key = n.id ?? (n.t == "a" ? "slot:\(n.code ?? "")" : nil) { out[key] = [Double(x), Double(y), Double(b.w), Double(b.h)] }
        guard let ks = b.kids else { return }
        for (i, k) in n.kids.enumerated() { places(k, ks[i], x, y, &out) }
    }

    private func build(_ n: UiN, _ b: UiBox, _ px: CGFloat, _ py: CGFloat) -> UiLayers {
        let fr = CGRect(x: b.x + (rtl ? -n.dx : n.dx), y: b.y, width: b.w, height: b.h)
        let L = UiLayers(n, b, fr)
        let rl = L.root
        rl.frame = fr; rl.opacity = Float(n.op); rl.contentsScale = UIScreen.main.scale
        let local = CGRect(origin: .zero, size: fr.size)
        L.face.frame = local
        if n.t == "b" {
            if let sc = n.shC {
                let s = CAShapeLayer(); s.frame = local; s.path = uiPath(local, n.r); s.fillColor = UIColor.clear.cgColor
                s.shadowPath = s.path; s.shadowColor = sc.copy(alpha: 1); s.shadowOpacity = Float(sc.alpha)
                s.shadowRadius = max(0.1, n.shB / 2); s.shadowOffset = CGSize(width: 0, height: n.shY)
                rl.addSublayer(s)
            }
            if let ec = n.edgeC {
                let e = CAShapeLayer(); e.frame = local; e.path = uiPath(local.offsetBy(dx: 0, dy: n.edgeH), n.r); e.fillColor = ec
                // only outside the box, like a CSS box-shadow: a see-through fill must not show the edge through it
                let m = CAShapeLayer(); m.frame = local; m.fillRule = .evenOdd
                let mp = CGMutablePath(); mp.addRect(local.insetBy(dx: -99, dy: -99)); mp.addPath(uiPath(local, n.r)); m.path = mp
                e.mask = m
                rl.addSublayer(e)
            }
            rl.addSublayer(L.face)
            if !n.gc.isEmpty {
                let gl = CAGradientLayer(); gl.frame = local; gl.colors = n.gc; gl.locations = n.gp.map { NSNumber(value: Double($0)) }
                let a = n.ga * .pi / 180, vx = sin(a), vy = -cos(a), Ln = abs(b.w * vx) + abs(b.h * vy)
                let cx = b.w / 2, cy = b.h / 2
                gl.startPoint = CGPoint(x: (cx - vx * Ln / 2) / max(1, b.w), y: (cy - vy * Ln / 2) / max(1, b.h))
                gl.endPoint = CGPoint(x: (cx + vx * Ln / 2) / max(1, b.w), y: (cy + vy * Ln / 2) / max(1, b.h))
                let m = CAShapeLayer(); m.path = uiPath(local, n.r); gl.mask = m
                L.face.addSublayer(gl)
            } else if let bg = n.bg {
                let f = CAShapeLayer(); f.frame = local; f.path = uiPath(local, n.r); f.fillColor = bg
                L.face.addSublayer(f)
            }
            if n.bdw > 0, let bc = n.bdc {
                let h2 = n.bdw / 2
                let s = CAShapeLayer(); s.frame = local; s.path = uiPath(local.insetBy(dx: h2, dy: h2), n.r[0] < 0 ? n.r : n.r.map { max(0, $0 - h2) })
                s.fillColor = UIColor.clear.cgColor; s.strokeColor = bc; s.lineWidth = n.bdw
                L.face.addSublayer(s)
            }
            if let rg = n.ring, let tc = n.ringTrack, let ac = n.ringArc {
                // A progress ring (nativeUi.ts `ring`): the track, then the share from the top, clockwise (mirrored right to
                // left); with a share to sweep from, it fills from there once per key, `ad` seconds after it first shows.
                let sw = rg[1], ro = local.insetBy(dx: sw / 2, dy: sw / 2)
                let tl = CAShapeLayer(); tl.frame = local; tl.path = CGPath(ellipseIn: ro, transform: nil)
                tl.fillColor = UIColor.clear.cgColor; tl.strokeColor = tc; tl.lineWidth = sw
                L.face.addSublayer(tl)
                let to = min(1, rg[0])
                if to > 0.001 {
                    let tf = CGAffineTransform(translationX: ro.midX, y: ro.midY).scaledBy(x: ro.width / 2, y: ro.height / 2)
                    let ap = CGMutablePath()
                    ap.addArc(center: .zero, radius: 1, startAngle: -.pi / 2, endAngle: rtl ? -.pi * 2.5 : .pi * 1.5, clockwise: rtl, transform: tf)
                    let al = CAShapeLayer(); al.frame = local; al.path = ap; al.fillColor = UIColor.clear.cgColor
                    al.strokeColor = ac; al.lineWidth = sw; al.lineCap = .round; al.strokeEnd = to
                    if let from = n.ringFrom, let k = n.k {
                        let t0 = NativeUiPlugin.started("ring:" + k)
                        let an = CABasicAnimation(keyPath: "strokeEnd"); an.fromValue = max(0, from); an.toValue = to
                        an.duration = 0.7; an.beginTime = t0 + Double(n.ad); an.fillMode = .backwards
                        an.timingFunction = CAMediaTimingFunction(controlPoints: 0.33, 1, 0.68, 1) // ease out (cubic)
                        if CACurrentMediaTime() < an.beginTime + an.duration { al.add(an, forKey: "sweep") }
                    }
                    L.face.addSublayer(al)
                }
            }
            if n.edgeC == nil && (n.bg != nil || !n.gc.isEmpty) && (n.tap != nil || n.hold != nil) {
                let s = CAShapeLayer(); s.frame = local; s.path = uiPath(local, n.r); s.fillColor = UIColor(white: 0, alpha: 0.08).cgColor; s.isHidden = true
                L.shade = s; L.face.addSublayer(s)
            }
            var holder = CALayer(); holder.frame = local
            if n.clip { let m = CAShapeLayer(); m.path = uiPath(local, n.r); holder.mask = m }
            L.face.addSublayer(holder)
            if let lv = n.lv, let ll = livingLayer(lv, n.lvi, local.size) { holder.addSublayer(ll) }
            if n.hs { // the children ride a strip moved sideways inside a clipped window
                let win = CALayer(); win.frame = local.insetBy(dx: 0, dy: -8); win.masksToBounds = true; holder.addSublayer(win)
                let strip = CALayer(); strip.frame = CGRect(x: 0, y: 8, width: b.w, height: b.h); win.addSublayer(strip)
                L.strip = strip; holder = strip
                strip.setAffineTransform(CGAffineTransform(translationX: hsShift(n, b), y: 0))
            } else if n.vs > 0 { // the children ride a strip moved up and down inside the column's window
                let win = CALayer(); win.frame = local; win.masksToBounds = true; holder.addSublayer(win)
                let strip = CALayer(); strip.frame = CGRect(x: 0, y: 0, width: b.w, height: b.h); win.addSublayer(strip)
                L.strip = strip; holder = strip
                strip.setAffineTransform(CGAffineTransform(translationX: 0, y: -vsOffOf(n, b)))
            }
            if let ks = b.kids { for (i, k) in n.kids.enumerated() { let c = build(k, ks[i], 0, 0); L.kids.append(c); holder.addSublayer(c.root) } }
            if n.tr != nil { // the ink over the pad's own drawing
                let ink = CAShapeLayer(); ink.frame = local; ink.fillColor = nil; ink.strokeColor = n.c; ink.lineWidth = n.z
                ink.lineCap = .round; ink.lineJoin = .round; L.face.addSublayer(ink); L.ink = ink
                inkDraw(L)
            }
        } else if n.t == "x" {
            rl.addSublayer(L.face)
            let hp: CGFloat = n.shC != nil ? n.shB : 0
            let tl = CALayer(); tl.frame = CGRect(x: local.minX - 2 - hp, y: local.minY - 2 - hp, width: local.width + 4 + 2 * hp, height: local.height + 6 + 2 * hp); tl.contentsScale = UIScreen.main.scale
            tl.contents = textImage(n, b)
            L.face.addSublayer(tl)
        } else if n.t == "i" {
            rl.addSublayer(L.face)
            if let key = n.img, let im = NativeUiPlugin.arts[key] {
                L.face.contents = im; L.face.contentsGravity = .resize
                if n.anim == "sheen" && !UIAccessibility.isReduceMotionEnabled {
                    // The Devoted crest: a soft light passes over it every 7 s (.9 s each), masked by the picture's own shape
                    // (Android's NativeUi draws the same band with SRC_ATOP).
                    let m = CALayer(); m.frame = CGRect(origin: .zero, size: local.size); m.contents = im; m.contentsGravity = .resize
                    let g = CAGradientLayer(); g.frame = CGRect(origin: .zero, size: local.size); g.mask = m
                    g.startPoint = CGPoint(x: 0, y: 0); g.endPoint = CGPoint(x: 1, y: 1)
                    g.colors = [UIColor(white: 1, alpha: 0).cgColor, UIColor(red: 1, green: 0.965, blue: 0.85, alpha: 0.85).cgColor, UIColor(white: 1, alpha: 0).cgColor]
                    let off: [NSNumber] = [-0.4, -0.25, -0.1], on: [NSNumber] = [1.1, 1.25, 1.4]
                    g.locations = off
                    let an = CAKeyframeAnimation(keyPath: "locations")
                    an.values = [off, on, on]; an.keyTimes = [0, NSNumber(value: 0.9 / 7), 1]; an.duration = 7; an.repeatCount = .infinity
                    an.timingFunctions = [CAMediaTimingFunction(name: .easeInEaseOut), CAMediaTimingFunction(name: .linear)]
                    an.beginTime = CACurrentMediaTime() + 1.0
                    g.add(an, forKey: "sheen")
                    L.face.addSublayer(g)
                }
            }
        } else { rl.addSublayer(L.face) }
        if let a = n.anim {
            if a == "bob" {
                let an = CABasicAnimation(keyPath: "transform.translation.y")
                an.fromValue = 0; an.toValue = -5; an.duration = 0.9; an.autoreverses = true; an.repeatCount = .infinity
                an.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
                rl.add(an, forKey: "anim")
            } else if a == "fill", let k = n.k, fr.width > 0 {
                // A progress fill grows to its width from where it last stood (0 the first time), with a little overshoot.
                let from = NativeUiPlugin.fills[k] ?? 0
                NativeUiPlugin.fills[k] = fr.width
                if abs(from - fr.width) > 0.5 {
                    let sx = max(0.001, from / fr.width), w = fr.width
                    func tf(_ s: CGFloat) -> CATransform3D { CATransform3DConcat(CATransform3DMakeScale(s, 1, 1), CATransform3DMakeTranslation(-w * (1 - s) / 2, 0, 0)) }
                    let an = CAKeyframeAnimation(keyPath: "transform")
                    an.values = [tf(sx), tf(1.04), tf(1)].map { NSValue(caTransform3D: $0) }; an.keyTimes = [0, 0.75, 1]; an.duration = 0.9
                    an.timingFunctions = [CAMediaTimingFunction(name: .easeOut), CAMediaTimingFunction(name: .easeInEaseOut)]
                    rl.add(an, forKey: "anim")
                }
            } else if a == "pop", let k = n.k {
                // A one-off pop when this key first shows (a count going up): 1 → 1.08 → 1 over .25 s.
                if !NativeUiPlugin.pops.contains(k) {
                    if NativeUiPlugin.pops.count > 64 { NativeUiPlugin.pops.removeAll() }
                    NativeUiPlugin.pops.insert(k)
                    // a wide box grows at most 8 points (Android's NativeUi: a full-width answer grew past the screen's edge)
                    let amp = min(0.08, 8 / max(1, max(rl.bounds.width, rl.bounds.height)))
                    let an = CAKeyframeAnimation(keyPath: "transform.scale")
                    an.values = [1, 1 + amp, 1]; an.keyTimes = [0, 0.5, 1]; an.duration = 0.25
                    an.timingFunction = CAMediaTimingFunction(name: .easeOut)
                    rl.add(an, forKey: "anim")
                }
            } else if a == "drop", let k = n.k {
                // A row dropping into place when it first shows (a card opened in place): slides down 12 pt and fades in, .26 s.
                if !NativeUiPlugin.pops.contains(k) {
                    if NativeUiPlugin.pops.count > 64 { NativeUiPlugin.pops.removeAll() }
                    NativeUiPlugin.pops.insert(k)
                    let g = CAAnimationGroup(); g.duration = 0.26; g.timingFunction = CAMediaTimingFunction(controlPoints: 0.2, 0.9, 0.3, 1)
                    let t = CABasicAnimation(keyPath: "transform.translation.y"); t.fromValue = -12; t.toValue = 0
                    let o = CABasicAnimation(keyPath: "opacity"); o.fromValue = 0; o.toValue = 1
                    g.animations = [t, o]
                    rl.add(g, forKey: "anim")
                }
            } else if a == "xf", let k = n.k {
                // "xf": fades in over what was there when this key first shows (a pinned card changing unit), .42 s.
                if !NativeUiPlugin.pops.contains(k) {
                    if NativeUiPlugin.pops.count > 64 { NativeUiPlugin.pops.removeAll() }
                    NativeUiPlugin.pops.insert(k)
                    let o = CABasicAnimation(keyPath: "opacity"); o.fromValue = 0; o.toValue = 1; o.duration = 0.42
                    o.timingFunction = CAMediaTimingFunction(controlPoints: 0, 0, 0.2, 1)
                    rl.add(o, forKey: "anim")
                }
            } else if a == "up" || a == "shake", let k = n.k {
                // "up": a panel sliding up from the bottom with a quick spring (Duolingo's answer panel); "shake": a wrong choice shaken sideways.
                if !NativeUiPlugin.pops.contains(k) {
                    if NativeUiPlugin.pops.count > 64 { NativeUiPlugin.pops.removeAll() }
                    NativeUiPlugin.pops.insert(k)
                    if a == "up" {
                        let an = CASpringAnimation(keyPath: "transform.translation.y")
                        an.fromValue = fr.height; an.toValue = 0; an.damping = 18; an.stiffness = 260; an.mass = 1; an.duration = an.settlingDuration
                        rl.add(an, forKey: "anim")
                    } else {
                        let an = CAKeyframeAnimation(keyPath: "transform.translation.x")
                        an.values = [0, -8, 8, -6, 6, -2, 0]; an.duration = 0.35
                        rl.add(an, forKey: "anim")
                    }
                }
            } else if a == "tryon", let k = n.k {
                // A piece tried on (the builder's character): squash, hop, land and wobble about the feet, once per look, .75 s.
                if !NativeUiPlugin.pops.contains(k) {
                    if NativeUiPlugin.pops.count > 64 { NativeUiPlugin.pops.removeAll() }
                    NativeUiPlugin.pops.insert(k)
                    let h = fr.height
                    func at(_ p: Double) -> CATransform3D {
                        var sx = 1.0, sy = 1.0, ty = 0.0
                        if p < 0.14 { let q = p / 0.14; sx = 1 + 0.10 * q; sy = 1 - 0.12 * q }
                        else if p < 0.46 { let q = (p - 0.14) / 0.32, s = sin(Double.pi * q), r = pow(1 - q, 3); sx = 1 + 0.10 * r - 0.06 * s; sy = 1 - 0.12 * r + 0.10 * s; ty = -0.09 * s }
                        else { let u = (p - 0.46) / 0.54, d = exp(-4 * u) * cos(2.5 * Double.pi * u); sx = 1 + 0.08 * d; sy = 1 - 0.10 * d }
                        return CATransform3DConcat(CATransform3DMakeScale(CGFloat(sx), CGFloat(sy), 1), CATransform3DMakeTranslation(0, h * CGFloat((1 - sy) / 2 + ty), 0))
                    }
                    let an = CAKeyframeAnimation(keyPath: "transform")
                    let ts = (0...24).map { Double($0) / 24 }
                    an.values = ts.map { NSValue(caTransform3D: at($0)) }; an.keyTimes = ts.map { NSNumber(value: $0) }; an.duration = 0.75
                    rl.add(an, forKey: "anim")
                }
            } else if a == "fling", let k = n.k {
                // A lid thrown off when this key first shows: up and over to the side, turning, .55 s; then it stays there.
                let w = fr.width, h = fr.height
                func at(_ p: Double) -> CATransform3D {
                    let q = 1 - p, e = 1 - q * q * q
                    let tf = CATransform3DMakeTranslation(w * 0.10 * CGFloat(e), -h * 0.34 * CGFloat(e) - h * 0.06 * CGFloat(sin(Double.pi * p)), 0)
                    return CATransform3DRotate(tf, CGFloat(16 * e * Double.pi / 180), 0, 0, 1)
                }
                rl.transform = at(1)
                if !NativeUiPlugin.pops.contains(k) {
                    if NativeUiPlugin.pops.count > 64 { NativeUiPlugin.pops.removeAll() }
                    NativeUiPlugin.pops.insert(k)
                    let an = CAKeyframeAnimation(keyPath: "transform")
                    let ts = (0...20).map { Double($0) / 20 }
                    an.values = ts.map { NSValue(caTransform3D: at($0)) }; an.keyTimes = ts.map { NSNumber(value: $0) }; an.duration = 0.55
                    rl.add(an, forKey: "anim")
                }
            } else if a == "star" {
                // The loading star (styles.css .spinner): turns a quarter, swelling .78 → 1.08 → .78, every 1.1 s.
                let g = CAAnimationGroup(); g.duration = 1.1; g.repeatCount = .infinity
                let r = CABasicAnimation(keyPath: "transform.rotation.z"); r.fromValue = 0; r.toValue = Double.pi / 2; r.duration = 1.1
                r.timingFunction = CAMediaTimingFunction(controlPoints: 0.45, 0, 0.55, 1)
                let sc = CAKeyframeAnimation(keyPath: "transform.scale"); sc.values = [0.78, 1.08, 0.78]; sc.keyTimes = [0, 0.5, 1]; sc.duration = 1.1
                let op = CAKeyframeAnimation(keyPath: "opacity"); op.values = [0.75, 1, 0.75]; op.keyTimes = [0, 0.5, 1]; op.duration = 1.1
                g.animations = [r, sc, op]
                rl.add(g, forKey: "anim")
            } else if a == "wiggle" {
                // A ready chest: a short wobble about its foot every 2.6 s, then still.
                let h = rl.bounds.height, N = 52
                var vals: [NSValue] = []
                for i in 0...N {
                    let t = 2.6 * Double(i) / Double(N), q = t / 0.7
                    var tf = CATransform3DIdentity
                    if q < 1 {
                        let rot = 9 * sin(4 * .pi * q) * (1 - q) * .pi / 180, sc = 1 + 0.05 * sin(.pi * q)
                        tf = CATransform3DMakeTranslation(0, -h / 2, 0)
                        tf = CATransform3DConcat(tf, CATransform3DMakeScale(CGFloat(sc), CGFloat(sc), 1))
                        tf = CATransform3DConcat(tf, CATransform3DMakeRotation(CGFloat(rot), 0, 0, 1))
                        tf = CATransform3DConcat(tf, CATransform3DMakeTranslation(0, h / 2, 0))
                    }
                    vals.append(NSValue(caTransform3D: tf))
                }
                let an = CAKeyframeAnimation(keyPath: "transform"); an.values = vals; an.duration = 2.6; an.repeatCount = .infinity; an.calculationMode = .linear
                rl.add(an, forKey: "anim")
            } else if a == "in" || a == "out" || a == "tip" || a == "tipu", let k = n.k {
                // Once per key, `ad` seconds after it first shows (nativeUi.ts mockAnim, the spec): "in" springs into view from
                // half its size; "out" swells a little and fades, then stays away; "tip" / "tipu" a card springing out of its
                // tail at its top / bottom (Duolingo's lesson popover).
                let t0 = NativeUiPlugin.started(k), out = a == "out", inn = a == "in"
                let dur = out ? 0.28 : inn ? 0.55 : 0.34, h = rl.bounds.height, op = CGFloat(n.op)
                let oy: CGFloat = a == "tip" ? -h / 2 : a == "tipu" ? h / 2 : 0 // where it grows from, from the middle
                let Nn = 24
                var ts: [NSValue] = [], os: [NSNumber] = []
                for i in 0...Nn {
                    let p = CGFloat(i) / CGFloat(Nn)
                    let sc = out ? 1 + 0.18 * p : inn ? springAt(p, 0.5, 5, 3) : springAt(p, 0.7, 5, 2.5)
                    let al = out ? op * (1 - p) : op * min(1, p / (inn ? 0.2 : 0.25))
                    var tf = CATransform3DMakeTranslation(0, oy, 0)
                    tf = CATransform3DConcat(CATransform3DMakeScale(sc, sc, 1), tf)
                    tf = CATransform3DConcat(CATransform3DMakeTranslation(0, -oy, 0), tf)
                    ts.append(NSValue(caTransform3D: tf)); os.append(NSNumber(value: Double(al)))
                }
                if out { rl.opacity = 0 }
                if CACurrentMediaTime() < t0 + Double(n.ad) + dur {
                    let g = CAAnimationGroup(); g.duration = dur; g.beginTime = t0 + Double(n.ad); g.fillMode = .backwards
                    let tr = CAKeyframeAnimation(keyPath: "transform"); tr.values = ts; tr.duration = dur
                    let o = CAKeyframeAnimation(keyPath: "opacity"); o.values = os; o.duration = dur
                    g.animations = [tr, o]
                    rl.add(g, forKey: "anim")
                }
            } else if a == "wash" || a == "slide", let k = n.k {
                // Once per key, `ad` s after it first shows (nativeUi.ts mockAnim, the spec). "wash": colour poured down from the
                // top (a unit opening from its divider): grows from its top edge over .6 s, then fades over .5 s and stays away.
                // "slide": a banner sliding down into place, fading in, .42 s. Hidden before.
                let t0 = NativeUiPlugin.started(k), wash = a == "wash", h = rl.bounds.height, op = CGFloat(n.op)
                let dur = wash ? 1.1 : 0.42, Nn = 24
                var ts: [NSValue] = [], os: [NSNumber] = []
                for i in 0...Nn {
                    let tt = CGFloat(i) / CGFloat(Nn) * CGFloat(dur)
                    var tf = CATransform3DIdentity, al = op
                    if wash {
                        let pp = min(1, tt / 0.6), e = 1 - pow(1 - pp, 3)
                        // grows from its top edge: scale about the top (anchor in the middle, so move by half the lost height)
                        tf = CATransform3DConcat(CATransform3DMakeScale(1, max(0.001, e), 1), CATransform3DMakeTranslation(0, -h * (1 - e) / 2, 0))
                        if tt > 0.6 { al = op * max(0, 1 - (tt - 0.6) / 0.5) }
                    } else {
                        let pp = tt / 0.42, e = 1 - pow(1 - pp, 3)
                        tf = CATransform3DMakeTranslation(0, -min(h * 0.6, 48) * (1 - e), 0)
                        al = op * min(1, pp / 0.4)
                    }
                    ts.append(NSValue(caTransform3D: tf)); os.append(NSNumber(value: Double(al)))
                }
                if wash { rl.opacity = 0 }
                if CACurrentMediaTime() < t0 + Double(n.ad) + dur {
                    let g = CAAnimationGroup(); g.duration = dur; g.beginTime = t0 + Double(n.ad); g.fillMode = .backwards
                    let tr = CAKeyframeAnimation(keyPath: "transform"); tr.values = ts; tr.duration = dur
                    let o = CAKeyframeAnimation(keyPath: "opacity"); o.values = os; o.duration = dur
                    g.animations = [tr, o]
                    rl.add(g, forKey: "anim")
                }
            } else if a == "fade" || a.hasPrefix("up_") || a.hasPrefix("dn_"), let k = n.k {
                // A pinned card changing to another (nativeUi.ts mockAnim, the spec), once per key after `ad` s: "fade" comes in over
                // .3 s; "up_in" / "dn_in" rise from below / drop from above into place and "up_out" / "dn_out" leave upward /
                // downward, 14 pt, .25 s (in decelerates, out accelerates and stays away).
                let t0 = NativeUiPlugin.started(k), fade = a == "fade", out = a.hasSuffix("_out"), op = CGFloat(n.op)
                let dur = fade ? 0.3 : 0.25, dd: CGFloat = a.hasPrefix("up_") ? -1 : 1, Nn = 16
                var ts: [NSValue] = [], os: [NSNumber] = []
                for i in 0...Nn {
                    let pp = CGFloat(i) / CGFloat(Nn), e = out ? pp * pp : 1 - pow(1 - pp, 3)
                    let y: CGFloat = fade ? 0 : out ? dd * 14 * e : -dd * 14 * (1 - e)
                    ts.append(NSValue(caTransform3D: CATransform3DMakeTranslation(0, y, 0)))
                    os.append(NSNumber(value: Double(op * (out ? 1 - e : e))))
                }
                if out { rl.opacity = 0 }
                if CACurrentMediaTime() < t0 + Double(n.ad) + dur {
                    let g = CAAnimationGroup(); g.duration = dur; g.beginTime = t0 + Double(n.ad); g.fillMode = .backwards
                    let tr = CAKeyframeAnimation(keyPath: "transform"); tr.values = ts; tr.duration = dur
                    let o = CAKeyframeAnimation(keyPath: "opacity"); o.values = os; o.duration = dur
                    g.animations = [tr, o]
                    rl.add(g, forKey: "anim")
                }
            } else if a == "pulse" {
                let an = CAKeyframeAnimation(keyPath: "transform.scale")
                an.values = [1, 1.04, 1, 0.96, 1]; an.keyTimes = [0, 0.25, 0.5, 0.75, 1]; an.duration = 2.2; an.repeatCount = .infinity
                an.timingFunctions = Array(repeating: CAMediaTimingFunction(name: .easeInEaseOut), count: 4)
                rl.add(an, forKey: "anim")
            }
        }
        return L
    }

    /// A text node drawn once at the screen's scale, each line placed as the Java view places it.
    private func textImage(_ n: UiN, _ b: UiBox) -> CGImage? {
        let lh = uiLineH(n), sc = UIScreen.main.scale
        let pad: CGFloat = n.shC != nil ? n.shB : 0 // a text halo (`sh` on a text) reaches out of the box
        let W = b.w + 4 + 2 * pad, H = b.h + 6 + 2 * pad
        let fmt = UIGraphicsImageRendererFormat(); fmt.scale = sc; fmt.opaque = false
        let img = UIGraphicsImageRenderer(size: CGSize(width: W, height: H), format: fmt).image { ctx in
            let c = ctx.cgContext
            c.translateBy(x: 2 + pad, y: 2 + pad)
            for (i, l) in n.lines.enumerated() {
                var asc: CGFloat = 0, desc: CGFloat = 0, lead: CGFloat = 0
                let full = CGFloat(CTLineGetTypographicBounds(l, &asc, &desc, &lead))
                let lw = full - CGFloat(CTLineGetTrailingWhitespaceWidth(l))
                let right = n.textRtl
                let start = right ? b.w - lw : 0, end = right ? 0 : b.w - lw
                var lx: CGFloat = n.ta == "c" ? (b.w - lw) / 2 : n.ta == "e" ? end : start
                if right { lx -= full - lw } // a right-to-left line's trailing space sits on its left
                let base = CGFloat(i) * lh + (lh - (asc + desc)) / 2 + asc
                c.saveGState()
                c.textMatrix = .identity
                c.translateBy(x: lx, y: base); c.scaleBy(x: 1, y: -1)
                c.setFillColor(n.c)
                let runs = (CTLineGetGlyphRuns(l) as? [CTRun]) ?? []
                if let hc = n.shC { // the halo: drawn twice with a soft shadow in its colour, then the text itself
                    c.saveGState()
                    c.setShadow(offset: CGSize(width: 0, height: -n.shY), blur: n.shB, color: hc)
                    for _ in 0..<2 { for r in runs { CTRunDraw(r, c, CFRange(location: 0, length: 0)) } }
                    c.restoreGState()
                }
                for r in runs { CTRunDraw(r, c, CFRange(location: 0, length: 0)) }
                c.restoreGState()
            }
        }
        return img.cgImage
    }

    // —— touch: the deepest node with a tap; a Duolingo press (it sinks onto its edge)
    private func hit(_ L: UiLayers, _ ox: CGFloat, _ oy: CGFloat, _ p: CGPoint) -> UiLayers? {
        let x = ox + L.frameIn.minX, y = oy + L.frameIn.minY
        let inside = p.x >= x && p.y >= y && p.x <= x + L.frameIn.width && p.y <= y + L.frameIn.height
        if !inside && !(L.node.t == "b" && L.node.kids.contains(where: { $0.abs != nil })) { return nil }
        let kx = L.node.hs ? x + hsShift(L.node, L.box) : x, ky = L.node.vs > 0 ? y - vsOffOf(L.node, L.box) : y
        if L.node.vs > 0 && !inside { return nil } // (what scrolled out of the column is not there)
        for k in L.kids.reversed() { if let r = hit(k, kx, ky, p) { return r } }
        return inside && (L.node.tap != nil || L.node.hold != nil) ? L : nil
    }
    override func point(inside p: CGPoint, with event: UIEvent?) -> Bool {
        guard let t = top else { return false }
        return hit(t, 0, 0, p) != nil || hsFind(t, 0, 0, p) != nil || vsFind(t, 0, 0, p) != nil || trFind(t, 0, 0, p) != nil || hitNear(t, p) != nil
    }

    // —— pads written on with a finger (`tr`): the strokes of each pad (by its id, 0–1 of its box) stay drawn until a
    // tree brings a pad with another id; each finished stroke goes back to the page (`trace`).
    var onTrace: ((String, [Double]) -> Void)?
    static var ink: [String: [[CGPoint]]] = [:]
    private var trL: UiLayers?, trOrigin: CGPoint = .zero, trPts: [CGPoint] = []
    private func trFind(_ L: UiLayers, _ ox: CGFloat, _ oy: CGFloat, _ p: CGPoint) -> (UiLayers, CGPoint)? {
        let x = ox + L.frameIn.minX, y = oy + L.frameIn.minY
        guard p.x >= x, p.y >= y, p.x <= x + L.frameIn.width, p.y <= y + L.frameIn.height else { return nil }
        if L.node.tr != nil { return (L, CGPoint(x: x, y: y)) }
        let kx = L.node.hs ? x + hsShift(L.node, L.box) : x, ky = L.node.vs > 0 ? y - vsOffOf(L.node, L.box) : y
        for k in L.kids.reversed() { if let r = trFind(k, kx, ky, p) { return r } }
        return nil
    }
    private func trAdd(_ p: CGPoint) {
        guard let L = trL else { return }
        let w = max(1, L.box.w), h = max(1, L.box.h)
        let q = CGPoint(x: min(1, max(0, (p.x - trOrigin.x) / w)), y: min(1, max(0, (p.y - trOrigin.y) / h)))
        if let l = trPts.last, abs(l.x - q.x) * w < 1.5, abs(l.y - q.y) * h < 1.5 { return }
        trPts.append(q)
        inkDraw(L, now: trPts)
    }
    private func inkDraw(_ L: UiLayers, now: [CGPoint] = []) {
        guard let id = L.node.tr, let sl = L.ink else { return }
        let w = L.box.w, h = L.box.h, path = CGMutablePath()
        for st in (UiKitView.ink[id] ?? []) + [now] {
            guard let f = st.first else { continue }
            path.move(to: CGPoint(x: f.x * w, y: f.y * h))
            if st.count == 1 { path.addLine(to: CGPoint(x: f.x * w + 0.01, y: f.y * h)) }
            for q in st.dropFirst() { path.addLine(to: CGPoint(x: q.x * w, y: q.y * h)) }
        }
        CATransaction.begin(); CATransaction.setDisableActions(true); sl.path = path; CATransaction.commit()
    }
    private func trEnd(_ keep: Bool) {
        guard let L = trL, let id = L.node.tr else { trL = nil; return }
        let pts = trPts
        trL = nil; trPts = []
        if keep && !pts.isEmpty {
            if UiKitView.ink[id] == nil && UiKitView.ink.count > 8 { UiKitView.ink.removeAll() }
            UiKitView.ink[id, default: []].append(pts)
            onTrace?(id, pts.flatMap { [Double(($0.x * 1000).rounded() / 1000), Double(($0.y * 1000).rounded() / 1000)] })
        }
        inkDraw(L)
    }

    // —— rows that scroll sideways (`hs`): their place kept by id across new trees, dragged and flung like a list
    private var hsOff: [String: CGFloat] = [:]
    private var hsL: UiLayers?, hsStart: CGFloat = 0, hsV: CGFloat = 0, hsT: CFTimeInterval = 0, hsLink: CADisplayLink?
    private lazy var pan: UIPanGestureRecognizer = { let g = UIPanGestureRecognizer(target: self, action: #selector(panned(_:))); g.delegate = self; return g }()
    private func hsKey(_ n: UiN) -> String { n.id ?? "hs" }
    private func hsOffOf(_ n: UiN, _ b: UiBox) -> CGFloat { max(0, min(b.hsMax, hsOff[hsKey(n)] ?? 0)) }
    /// How far the children move: left as it scrolls on (right in a right-to-left row).
    func hsShift(_ n: UiN, _ b: UiBox) -> CGFloat { let o = hsOffOf(n, b); return rtl ? o : -o }
    private func hsFind(_ L: UiLayers, _ ox: CGFloat, _ oy: CGFloat, _ p: CGPoint) -> UiLayers? {
        let x = ox + L.frameIn.minX, y = oy + L.frameIn.minY
        guard p.x >= x, p.y >= y, p.x <= x + L.frameIn.width, p.y <= y + L.frameIn.height else { return nil }
        let kx = L.node.hs ? x + hsShift(L.node, L.box) : x, ky = L.node.vs > 0 ? y - vsOffOf(L.node, L.box) : y
        for k in L.kids.reversed() { if let r = hsFind(k, kx, ky, p) { return r } }
        return L.node.hs && L.box.hsMax > 0 ? L : nil
    }
    // —— columns that scroll inside themselves (`vs`): kept by id like `hs`; an up-and-down drag that starts in one is theirs
    private var vsOff: [String: CGFloat] = [:]
    private var vsL: UiLayers?, vsStart: CGFloat = 0, vsV: CGFloat = 0, vsT: CFTimeInterval = 0, vsLink: CADisplayLink?
    private func vsKey(_ n: UiN) -> String { n.id ?? "vs" }
    func vsOffOf(_ n: UiN, _ b: UiBox) -> CGFloat { max(0, min(b.vsMax, vsOff[vsKey(n)] ?? 0)) }
    private func vsFind(_ L: UiLayers, _ ox: CGFloat, _ oy: CGFloat, _ p: CGPoint) -> UiLayers? {
        let x = ox + L.frameIn.minX, y = oy + L.frameIn.minY
        guard p.x >= x, p.y >= y, p.x <= x + L.frameIn.width, p.y <= y + L.frameIn.height else { return nil }
        let kx = L.node.hs ? x + hsShift(L.node, L.box) : x, ky = L.node.vs > 0 ? y - vsOffOf(L.node, L.box) : y
        for k in L.kids.reversed() { if let r = vsFind(k, kx, ky, p) { return r } }
        return L.node.vs > 0 && L.box.vsMax > 0 ? L : nil
    }
    private func vsSet(_ L: UiLayers, _ o: CGFloat) {
        vsOff[vsKey(L.node)] = max(0, min(L.box.vsMax, o))
        CATransaction.begin(); CATransaction.setDisableActions(true)
        L.strip?.setAffineTransform(CGAffineTransform(translationX: 0, y: -vsOffOf(L.node, L.box)))
        CATransaction.commit()
    }
    @objc private func glideV() {
        guard let L = vsL else { vsLink?.invalidate(); return }
        let now = CACurrentMediaTime(), dt = max(0, now - vsT); vsT = now
        let o = vsOffOf(L.node, L.box) + vsV * CGFloat(dt)
        vsV *= CGFloat(pow(0.998, dt * 1000))
        vsSet(L, o)
        if abs(vsV) < 5 || o <= 0 || o >= L.box.vsMax { vsLink?.invalidate(); vsLink = nil }
    }
    private func hsSet(_ L: UiLayers, _ o: CGFloat) {
        hsOff[hsKey(L.node)] = max(0, min(L.box.hsMax, o))
        CATransaction.begin(); CATransaction.setDisableActions(true)
        L.strip?.setAffineTransform(CGAffineTransform(translationX: hsShift(L.node, L.box), y: 0))
        CATransaction.commit()
    }
    @objc private func panned(_ g: UIPanGestureRecognizer) {
        if trL != nil { // writing on a pad
            switch g.state {
            case .began, .changed: trAdd(g.location(in: self))
            case .ended: trAdd(g.location(in: self)); trEnd(true)
            case .cancelled, .failed: trEnd(false)
            default: break
            }
            return
        }
        if let V = vsL { // up and down inside a `vs` column
            let dy = g.translation(in: self).y
            switch g.state {
            case .began: vsLink?.invalidate(); vsStart = vsOffOf(V.node, V.box); holdTimer?.invalidate(); press(pressed, false); pressed = nil
            case .changed: vsSet(V, vsStart - dy)
            case .ended, .cancelled:
                vsV = -g.velocity(in: self).y; vsT = CACurrentMediaTime()
                vsLink?.invalidate()
                let link = CADisplayLink(target: self, selector: #selector(glideV)); link.add(to: .main, forMode: .common); vsLink = link
            default: break
            }
            return
        }
        guard let L = hsL else { return }
        let dx = g.translation(in: self).x
        switch g.state {
        case .began: hsLink?.invalidate(); hsStart = hsOffOf(L.node, L.box); holdTimer?.invalidate(); press(pressed, false); pressed = nil
        case .changed: hsSet(L, hsStart + (rtl ? dx : -dx))
        case .ended, .cancelled:
            let v = g.velocity(in: self).x
            hsV = rtl ? v : -v; hsT = CACurrentMediaTime()
            hsLink?.invalidate()
            let link = CADisplayLink(target: self, selector: #selector(glide)); link.add(to: .main, forMode: .common); hsLink = link
        default: break
        }
    }
    @objc private func glide() { // the list's own deceleration (UIScrollView.DecelerationRate.normal)
        guard let L = hsL else { hsLink?.invalidate(); return }
        let now = CACurrentMediaTime(), dt = max(0, now - hsT); hsT = now
        let o = hsOffOf(L.node, L.box) + hsV * CGFloat(dt)
        hsV *= CGFloat(pow(0.998, dt * 1000))
        hsSet(L, o)
        if abs(hsV) < 5 || o <= 0 || o >= L.box.hsMax { hsLink?.invalidate(); hsLink = nil }
    }
    override func gestureRecognizerShouldBegin(_ g: UIGestureRecognizer) -> Bool {
        guard g === pan, let t = top else { return super.gestureRecognizerShouldBegin(g) }
        let v = pan.velocity(in: self)
        hsL = nil; vsL = nil; trL = nil; trPts = []
        if let f = trFind(t, 0, 0, start) { // the pen writes from where the finger came down; the screen stays
            trL = f.0; trOrigin = f.1; holdTimer?.invalidate(); press(pressed, false); pressed = nil
            trAdd(start)
            return true
        }
        guard abs(v.x) > abs(v.y) else { vsL = vsFind(t, 0, 0, pan.location(in: self)); return vsL != nil }
        hsL = hsFind(t, 0, 0, pan.location(in: self))
        return hsL != nil
    }
    private func press(_ L: UiLayers?, _ on: Bool) {
        guard let L = L else { return }
        CATransaction.begin(); CATransaction.setAnimationDuration(on ? 0.06 : 0.12)
        let n = L.node
        // A box holding a character (its slot) never sinks: the stage's character over it would stay put (the streak card).
        func holds(_ m: UiN) -> Bool { m.t == "a" || m.kids.contains(where: holds) }
        if holds(n) { CATransaction.commit(); return }
        if n.edgeC != nil { L.face.transform = on ? CATransform3DMakeTranslation(0, max(0, n.edgeH - 2), 0) : CATransform3DIdentity }
        else if let s = L.shade { s.isHidden = !on }
        else { L.face.transform = on ? CATransform3DMakeScale(0.96, 0.96, 1) : CATransform3DIdentity }
        CATransaction.commit()
    }
    func gestureRecognizer(_ g: UIGestureRecognizer, shouldBeRequiredToFailBy other: UIGestureRecognizer) -> Bool {
        g === pan && other.view is UIScrollView && other is UIPanGestureRecognizer
    }

    // —— VoiceOver (accessibility): each button, and each text not inside a button, is an element of its own (a button
    // reads its `label`, else the texts inside it), framed where hit() finds it; activating runs the tap (or the hold).
    private final class AccEl: UIAccessibilityElement {
        var act: (() -> Void)?
        override func accessibilityActivate() -> Bool { guard let a = act else { return false }; a(); return true }
    }
    private var accCache: [Any]?
    override var accessibilityElements: [Any]? {
        get {
            if let c = accCache { return c }
            var out: [Any] = []
            if let t = top { accWalk(t, 0, 0, -CGFloat.greatestFiniteMagnitude, CGFloat.greatestFiniteMagnitude, &out) }
            accCache = out
            return out
        }
        set { }
    }
    private func accDirty() {
        accCache = nil
        if UIAccessibility.isVoiceOverRunning { UIAccessibility.post(notification: .layoutChanged, argument: nil) }
    }
    private func accTexts(_ n: UiN, _ acc: inout [String]) {
        if n.op <= 0.01 { return }
        if n.t == "x", let s = n.s?.trimmingCharacters(in: .whitespacesAndNewlines), !s.isEmpty { acc.append(s); return }
        if let l = n.label, !l.isEmpty, n.tap == nil { acc.append(l); return }
        for k in n.kids { accTexts(k, &acc) }
    }
    private func accWalk(_ L: UiLayers, _ ox: CGFloat, _ oy: CGFloat, _ top: CGFloat, _ bot: CGFloat, _ out: inout [Any]) {
        let n = L.node
        if n.op <= 0.01 { return }
        let x = ox + L.frameIn.minX, y = oy + L.frameIn.minY, w = L.frameIn.width, h = L.frameIn.height
        let btn = n.tap != nil || n.hold != nil
        var say: String? = nil
        var traits: UIAccessibilityTraits = .staticText
        if btn || !(n.label ?? "").isEmpty {
            if let l = n.label, !l.isEmpty { say = l } else { var parts: [String] = []; accTexts(n, &parts); say = parts.joined(separator: ", ") }
            traits = btn ? .button : .staticText
        } else if n.t == "x" {
            say = n.s?.trimmingCharacters(in: .whitespacesAndNewlines)
            if n.z >= 20 && n.wt >= 700 { traits = .header }
        }
        if let s = say {
            if (!s.isEmpty || btn), y + h > top, y < bot, w > 0, h > 0 {
                let e = AccEl(accessibilityContainer: self)
                e.accessibilityLabel = s; e.accessibilityTraits = traits
                if let a = n.tap { e.act = { [weak self] in self?.on(a, false) } }
                else if let hd = n.hold { e.act = { [weak self] in self?.on(hd, true) } }
                let y0 = max(y, top), y1 = min(y + h, bot)
                e.accessibilityFrameInContainerSpace = CGRect(x: x, y: y0, width: w, height: max(1, y1 - y0))
                out.append(e)
            }
            return
        }
        let kx = n.hs ? x + hsShift(n, L.box) : x, ky = n.vs > 0 ? y - vsOffOf(n, L.box) : y
        var t2 = top, b2 = bot
        if n.vs > 0 { t2 = max(top, y); b2 = min(bot, y + h) }
        for k in L.kids { accWalk(k, kx, ky, t2, b2, &out) }
    }
    /// The first column that scrolls (a sheet's list): VoiceOver's three-finger scroll moves it most of a screen.
    private func accVs(_ L: UiLayers) -> UiLayers? {
        if L.node.vs > 0 && L.box.vsMax > 0 { return L }
        for k in L.kids { if let r = accVs(k) { return r } }
        return nil
    }
    override func accessibilityScroll(_ direction: UIAccessibilityScrollDirection) -> Bool {
        guard let t = top, let v = accVs(t), direction == .up || direction == .down else { return false }
        let step = 0.8 * v.box.h * (direction == .up ? 1 : -1)
        vsSet(v, vsOffOf(v.node, v.box) + step)
        accDirty()
        return true
    }

    /// A tap just beside a small button (under 48 × 48) still presses it: the nearest such button whose box grown to 48
    /// holds the finger, unless something drawn over the button is where the finger is.
    private static let reach: CGFloat = 48
    private var nOrd = 0, nTop = -1, nEnd = -1, nBest: UiLayers?, nDist = CGFloat.greatestFiniteMagnitude
    private func hitNear(_ t: UiLayers, _ p: CGPoint) -> UiLayers? {
        nOrd = 0; nTop = -1; nEnd = -1; nBest = nil; nDist = .greatestFiniteMagnitude
        nearWalk(t, 0, 0, p, -CGFloat.greatestFiniteMagnitude, CGFloat.greatestFiniteMagnitude)
        guard let b = nBest else { return nil }
        return nTop > nEnd ? nil : b
    }
    private func skipOrd(_ L: UiLayers) { for k in L.kids { nOrd += 1; skipOrd(k) } }
    private func nearWalk(_ L: UiLayers, _ ox: CGFloat, _ oy: CGFloat, _ p: CGPoint, _ top: CGFloat, _ bot: CGFloat) {
        let me = nOrd; nOrd += 1
        let n = L.node
        if n.op <= 0.01 { skipOrd(L); return }
        let x = ox + L.frameIn.minX, y = oy + L.frameIn.minY, w = L.frameIn.width, h = L.frameIn.height
        let inside = p.x >= x && p.y >= y && p.x <= x + w && p.y <= y + h && p.y >= top && p.y <= bot
        if inside && (n.bg != nil || !n.gc.isEmpty || n.img != nil || n.bdc != nil) { nTop = me }
        if n.tap != nil && (w < UiKitView.reach || h < UiKitView.reach) && y + h > top && y < bot {
            let gw = max(w, UiKitView.reach), gh = max(h, UiKitView.reach), cx = x + w / 2, cy = y + h / 2
            if abs(p.x - cx) <= gw / 2 && abs(p.y - cy) <= gh / 2 {
                let dd = (p.x - cx) * (p.x - cx) + (p.y - cy) * (p.y - cy)
                if dd < nDist { nDist = dd; nBest = L; skipOrd(L); nEnd = nOrd - 1; return }
            }
        }
        let kx = n.hs ? x + hsShift(n, L.box) : x, ky = n.vs > 0 ? y - vsOffOf(n, L.box) : y
        var t2 = top, b2 = bot
        if n.vs > 0 { t2 = max(top, y); b2 = min(bot, y + h) }
        for k in L.kids { nearWalk(k, kx, ky, p, t2, b2) }
    }
    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let t = touches.first, let tp = top else { return }
        start = t.location(in: self); held = false
        pressed = hit(tp, 0, 0, start) ?? hitNear(tp, start)
        press(pressed, true)
        holdTimer?.invalidate()
        if let p = pressed, let h = p.node.hold {
            holdTimer = Timer.scheduledTimer(withTimeInterval: 0.45, repeats: false) { [weak self] _ in
                guard let self = self, self.pressed === p else { return }
                self.held = true; self.press(p, false); self.pressed = nil; self.on(h, true)
            }
        }
    }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let t = touches.first, pressed != nil else { return }
        let q = t.location(in: self)
        if abs(q.x - start.x) > 10 || abs(q.y - start.y) > 10 { holdTimer?.invalidate(); press(pressed, false); pressed = nil }
    }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {
        holdTimer?.invalidate()
        if let p = pressed, !held, let a = p.node.tap {
            if !p.node.hx { Haptics.feel("tap") } // (hx: the action gives its own feel, an answer's)
            // The web's press boing (press.ts): a button springs back from 0.94 past its size and settles.
            if !UIAccessibility.isReduceMotionEnabled, p.box.w < 0.92 * bounds.width || p.box.h < 72 {
                let sp = CASpringAnimation(keyPath: "transform.scale")
                sp.fromValue = 0.94; sp.toValue = 1; sp.stiffness = 420; sp.damping = 13; sp.mass = 1
                sp.duration = sp.settlingDuration
                p.root.add(sp, forKey: "boing")
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.07) { [weak self] in self?.on(a, false) } // seen rising first
        }
        press(pressed, false); pressed = nil
    }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) { holdTimer?.invalidate(); press(pressed, false); pressed = nil }
}

// ---------- the host (NativeUiPlugin.java)
@objc(NativeUiPlugin)
public class NativeUiPlugin: CAPPlugin, CAPBridgedPlugin, UIScrollViewDelegate {
    public let identifier = "NativeUiPlugin"
    public let jsName = "NativeUi"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "font", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "art", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "drop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clip", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "kept", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "update", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "move", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hide", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "gone", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "field", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "fieldGone", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pickImage", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "appearance", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hero", returnType: CAPPluginReturnPromise),
    ]
    static weak var current: NativeUiPlugin?
    static var arts: [String: CGImage] = [:]
    static var fills: [String: CGFloat] = [:]
    static var pops: Set<String> = []
    /// When each once-per-key motion first showed (layer time), so a tree rebuilt mid-motion carries on where it was.
    static var startedAt: [String: CFTimeInterval] = [:]
    static func started(_ k: String) -> CFTimeInterval {
        if let t = startedAt[k] { return t }
        if startedAt.count > 64 { startedAt.removeAll() }
        let t = CACurrentMediaTime(); startedAt[k] = t; return t
    }

    final class Surf {
        let sid: String; let root = UIView(); var sv: UIScrollView?
        var body: UiKitView?, top: UiKitView?, dock: UiKitView?
        var topH: CGFloat = 0, dockB: CGFloat = 0, h: CGFloat = 0, w: CGFloat = 0, y0: CGFloat = 0
        var scroll = false, doc = true, lastScroll: CFTimeInterval = 0
        var fields: [String: UIView] = [:]
        init(_ s: String) { sid = s }
    }
    private var surfs: [String: Surf] = [:]
    private var order: [String] = []
    private var rtl = false

    public override func load() {
        NativeUiPlugin.current = self
        DispatchQueue.main.async { [weak self] in NativeUiPlugin.applyAppearance(self?.bridge?.viewController) }
        // Short of memory: the page lets go of the screens it keeps hidden (as Android's critical trim level, 15).
        NotificationCenter.default.addObserver(forName: UIApplication.didReceiveMemoryWarningNotification, object: nil, queue: .main) { [weak self] _ in
            self?.notifyListeners("trim", data: ["level": 15])
        }
    }

    /// Dark by default (Marwan 2026-12-07), Settings → Appearance changes it: "dark", "light" or "system". The web view
    /// takes its prefers-color-scheme from the view controller's style, so the page and the kit screens follow it.
    static func applyAppearance(_ vc: UIViewController?) {
        let d = UserDefaults.standard
        let m = d.string(forKey: "appearanceMode") ?? "dark"
        if d.string(forKey: "appearanceMode") == nil { d.set(m, forKey: "appearanceMode") }
        let s: UIUserInterfaceStyle = m == "dark" ? .dark : m == "light" ? .light : .unspecified
        vc?.overrideUserInterfaceStyle = s
        vc?.view.window?.overrideUserInterfaceStyle = s
    }

    @objc func appearance(_ call: CAPPluginCall) {
        let d = UserDefaults.standard
        if let m = call.getString("mode"), ["dark", "light", "system"].contains(m) {
            d.set(m, forKey: "appearanceMode")
            DispatchQueue.main.async { [weak self] in NativeUiPlugin.applyAppearance(self?.bridge?.viewController) }
        }
        // Kit text size (as Android): set before the screens laid out with it; trees parsed after this call use it.
        if let ts = call.getDouble("ts"), ts > 0 { UiN.ts = CGFloat(max(1, min(1.3, ts))) }
        // The phone's text size as a scale of the default (Large = 1), like Android's fontScale.
        let scale = { UIFontMetrics(forTextStyle: .body).scaledValue(for: 100) / 100 }
        let fs = Thread.isMainThread ? scale() : DispatchQueue.main.sync(execute: scale)
        call.resolve(["mode": d.string(forKey: "appearanceMode") ?? "dark", "fontScale": Double(fs), "ts": Double(UiN.ts)])
    }

    /// A shared-element move between two kit screens (Android's `hero`): node `from.id` of surface `from.sid` drawn
    /// into a picture springs to where node `to.id` of surface `to.sid` is laid while that node waits unseen.
    @objc func hero(_ call: CAPPluginCall) {
        guard let f = call.getObject("from"), let t = call.getObject("to"),
              let fs = f["sid"] as? String, let fid = f["id"] as? String, let ts = t["sid"] as? String, let tid = t["id"] as? String else { call.resolve(); return }
        let ms = Double(call.getInt("ms") ?? 420) / 1000
        DispatchQueue.main.async {
            defer { call.resolve() }
            guard let win = self.bridge?.webView?.window, let fl = self.kitWith(fs, fid)?.layerFor(fid), fl.bounds.width > 0 else { return }
            let r = fl.convert(fl.bounds, to: win.layer)
            let img = UIGraphicsImageRenderer(bounds: fl.bounds).image { fl.render(in: $0.cgContext) }
            let iv = UIImageView(image: img); iv.frame = r; iv.layer.zPosition = 1000
            win.addSubview(iv)
            self.fly(iv, ts, tid, ms, 0)
        }
    }
    private func kitWith(_ sid: String, _ id: String) -> UiKitView? {
        guard let s = surfs[sid] else { return nil }
        return [s.body, s.top, s.dock].compactMap { $0 }.first { $0.layerFor(id) != nil }
    }
    private func fly(_ iv: UIImageView, _ sid: String, _ id: String, _ ms: Double, _ tries: Int) {
        guard let win = iv.window, let tl = kitWith(sid, id)?.layerFor(id), tl.bounds.width > 0 else {
            if tries < 30 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.016) { self.fly(iv, sid, id, ms, tries + 1) } }
            else { UIView.animate(withDuration: 0.12, animations: { iv.alpha = 0 }, completion: { _ in iv.removeFromSuperview() }) }
            return
        }
        let box = tl.convert(tl.bounds, to: win.layer), was = tl.opacity
        // Never stretched (Android's hero): the picture keeps its shape, fitted inside the target's box and centred, and
        // fades into it over the second half while the target shows.
        let k = min(box.width / max(1, iv.frame.width), box.height / max(1, iv.frame.height))
        let fw = iv.frame.width * k, fh = iv.frame.height * k
        let to = CGRect(x: box.midX - fw / 2, y: box.midY - fh / 2, width: fw, height: fh)
        let dur = max(0.12, ms)
        CATransaction.begin(); CATransaction.setDisableActions(true); tl.opacity = 0; CATransaction.commit()
        UIView.animate(withDuration: dur, delay: 0, usingSpringWithDamping: 0.82, initialSpringVelocity: 0, options: [.allowUserInteraction], animations: { iv.frame = to }, completion: nil)
        DispatchQueue.main.asyncAfter(deadline: .now() + dur / 2) {
            CATransaction.begin(); CATransaction.setDisableActions(true); tl.opacity = was; CATransaction.commit()
        }
        UIView.animate(withDuration: dur / 2 + 0.09, delay: dur / 2, options: [.allowUserInteraction], animations: { iv.alpha = 0 }, completion: { _ in iv.removeFromSuperview() })
    }

    /// Where the page's top sits in the web view's points while a scrolling kit screen shows (StageView pins characters
    /// to `laid` places through it), or nil.
    /// The screen on top (a page over a screen: the page's), which the stage's characters move with (Marwan 2026-12-08:
    /// the first one found was often the screen under a page).
    func pageTop() -> CGFloat? {
        var best = -1
        var top: CGFloat? = nil
        for id in order {
            guard let s = surfs[id], s.scroll, s.doc, let sv = s.sv, let p = s.root.superview, !s.root.isHidden else { continue }
            let i = p.subviews.firstIndex(of: s.root) ?? 0
            if i >= best { best = i; top = s.y0 - sv.contentOffset.y }
        }
        return top
    }

    @objc func font(_ call: CAPPluginCall) {
        guard let name = call.getString("name"), let b64 = call.getString("data"), let data = Data(base64Encoded: b64) else { call.reject("no font"); return }
        UiFonts.add(name, data); call.resolve()
    }
    // Pictures kept across app starts (Marwan 2026-12-07, "everything from the phone's memory"): Caches/ui-art, index.txt
    // holding each key; `kept` loads them back for the same build, language and pixel ratio (`tag`).
    static let keepQ = DispatchQueue(label: "ui-art")
    static var artDir: URL { let d = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("ui-art"); try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true); return d }
    static func name(_ k: String) -> String { var h: UInt64 = 1469598103934665603; for b in k.utf8 { h = (h ^ UInt64(b)) &* 1099511628211 }; return String(h, radix: 16) + "-\(k.utf8.count)" }
    static func keep(_ key: String, _ data: Data) {
        if key.contains("\n") || key.contains("\t") { return }
        keepQ.async {
            let d = artDir, f = d.appendingPathComponent(name(key) + ".png")
            if FileManager.default.fileExists(atPath: f.path) { return }
            let size = ((try? FileManager.default.contentsOfDirectory(at: d, includingPropertiesForKeys: [.fileSizeKey])) ?? []).reduce(0) { $0 + ((try? $1.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0) }
            if size > 60 << 20 { return }
            guard (try? data.write(to: f)) != nil else { return }
            let ix = d.appendingPathComponent("index.txt"), line = Data("\(name(key))\t\(key)\n".utf8)
            if let h = try? FileHandle(forWritingTo: ix) { h.seekToEndOfFile(); h.write(line); h.closeFile() } else { try? line.write(to: ix) }
        }
    }
    @objc func kept(_ call: CAPPluginCall) {
        let tag = call.getString("tag") ?? ""
        NativeUiPlugin.keepQ.async {
            let d = NativeUiPlugin.artDir, t = d.appendingPathComponent("tag.txt")
            var got: [(String, CGImage)] = []
            if ((try? String(contentsOf: t, encoding: .utf8)) ?? "") != tag {
                for f in (try? FileManager.default.contentsOfDirectory(at: d, includingPropertiesForKeys: nil)) ?? [] { try? FileManager.default.removeItem(at: f) }
                try? tag.write(to: t, atomically: true, encoding: .utf8)
            } else if let ix = try? String(contentsOf: d.appendingPathComponent("index.txt"), encoding: .utf8) {
                for line in ix.split(separator: "\n") {
                    let p = line.split(separator: "\t", maxSplits: 1); if p.count < 2 { continue }
                    if let im = UIImage(contentsOfFile: d.appendingPathComponent(String(p[0]) + ".png").path)?.cgImage { got.append((String(p[1]), im)) }
                }
            }
            DispatchQueue.main.async {
                for (k, im) in got where NativeUiPlugin.arts[k] == nil { NativeUiPlugin.arts[k] = im }
                call.resolve(["keys": got.map { $0.0 }])
            }
        }
    }
    /// Text onto the clipboard (a tap on a kit screen is not a tap on the page, so the page's clipboard refuses it).
    @objc func clip(_ call: CAPPluginCall) {
        let text = call.getString("text") ?? ""
        DispatchQueue.main.async {
            UIPasteboard.general.string = text
            call.resolve()
        }
    }
    /// Pictures no longer wanted let go of (the room's try-on pictures once the decorate sheet closes): memory only.
    @objc func drop(_ call: CAPPluginCall) {
        let keys = (call.getArray("keys") ?? []).compactMap { $0 as? String }
        DispatchQueue.main.async {
            for k in keys { NativeUiPlugin.arts.removeValue(forKey: k) }
            call.resolve()
        }
    }
    @objc func art(_ call: CAPPluginCall) {
        guard let key = call.getString("key"), let b64 = call.getString("png"), let data = Data(base64Encoded: b64), let im = UIImage(data: data)?.cgImage else { call.reject("no art"); return }
        NativeUiPlugin.keep(key, data)
        DispatchQueue.main.async {
            NativeUiPlugin.arts[key] = im
            for s in self.surfs.values { for v in [s.body, s.top, s.dock] { if let v = v, v.root != nil { v.layNow(v.bounds.width > 0 ? v.bounds.width : s.w) } } }
            call.resolve()
        }
    }

    private func kit(_ sid: String) -> UiKitView {
        let v = UiKitView(rtl: rtl) { [weak self] a, hold in
            guard let self = self else { return }
            let y = self.surfs[sid]?.sv.map { Double($0.contentOffset.y) } ?? 0
            self.notifyListeners(hold ? "hold" : "tap", data: ["sid": sid, "a": a, "tap": a, "y": y])
        }
        // a stroke written on a pad (`tr`): its points, 0–1 across and down the pad, x then y
        v.onTrace = { [weak self] id, pts in self?.notifyListeners("trace", data: ["sid": sid, "tr": id, "pts": pts]) }
        return v
    }
    private static func tree(_ o: [String: Any], _ k: String) -> UiN? { (o[k] as? [String: Any]).map { UiN.parse($0) } }

    private func laid(_ s: Surf) -> [String: Any] {
        var places: [String: [Double]] = [:]
        var bodyH: CGFloat = 0
        if let t = s.top { s.topH = t.layNow(s.w)?.h ?? 0; t.places(into: &places) }
        if let b = s.body { bodyH = b.layNow(s.w)?.h ?? 0; b.places(into: &places, dy: s.scroll ? s.topH : 0) }
        if let d = s.dock { let dh = d.layNow(s.w)?.h ?? 0; d.places(into: &places, dy: s.h - s.dockB - dh) }
        return ["laid": places, "h": Double(bodyH)]
    }

    private func build(_ s: Surf, _ o: [String: Any]) -> [String: Any] {
        s.root.subviews.forEach { $0.removeFromSuperview() }
        s.root.layer.sublayers?.filter { $0 is CAGradientLayer }.forEach { $0.removeFromSuperlayer() }
        s.sv = nil; s.body = nil; s.top = nil; s.dock = nil
        if let bg = o["bg"] as? String { s.root.backgroundColor = UIColor(cgColor: stageColor(bg, .clear)) } else { s.root.backgroundColor = .clear }
        if let b = NativeUiPlugin.tree(o, "body") { let v = kit(s.sid); v.root_set(b); s.body = v }
        if let t = NativeUiPlugin.tree(o, "top") { let v = kit(s.sid); v.root_set(t); s.top = v }
        if let d = NativeUiPlugin.tree(o, "dock") { let v = kit(s.sid); v.root_set(d); s.dock = v }
        let out = laid(s)
        let bodyH = CGFloat((out["h"] as? Double) ?? 0)
        if s.scroll {
            let sv = UIScrollView(frame: s.root.bounds)
            sv.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            sv.contentInsetAdjustmentBehavior = .never
            sv.showsVerticalScrollIndicator = false
            sv.alwaysBounceVertical = true
            sv.delaysContentTouches = false
            sv.delegate = self
            if let b = s.body {
                b.frame = CGRect(x: 0, y: s.topH, width: s.w, height: bodyH)
                if let g = o["grad"] as? [String: Any], let st = g["stops"] as? [Any] {
                    var cols: [CGColor] = [], locs: [NSNumber] = []
                    for e in st { if let a = e as? [Any], a.count == 2 { locs.append(NSNumber(value: Double(num(a[0])))); cols.append(stageColor(a[1] as? String, .black)) } }
                    if cols.count >= 2 {
                        let y0 = num(g["y0"]), y1 = num(g["y1"], bodyH)
                        let gl = CAGradientLayer(); gl.colors = cols; gl.locations = locs
                        // The sky is the screen's own background, as on the web: from the screen's top (behind the top
                        // bar), scrolling with the body; past its end the last colour.
                        gl.frame = CGRect(x: 0, y: y0, width: s.w, height: max(1, y1 - y0))
                        sv.layer.insertSublayer(gl, at: 0)
                        sv.backgroundColor = UIColor(cgColor: cols[cols.count - 1])
                        if s.root.backgroundColor == .clear { s.root.backgroundColor = UIColor(cgColor: cols[0]) }
                    }
                }
                sv.addSubview(b)
            }
            sv.contentSize = CGSize(width: s.w, height: s.topH + bodyH + s.dockB)
            s.root.addSubview(sv); s.sv = sv
        } else if let b = s.body {
            b.frame = CGRect(x: 0, y: 0, width: s.w, height: bodyH)
            s.root.addSubview(b)
        }
        if let t = s.top { t.frame = CGRect(x: 0, y: 0, width: s.w, height: s.topH); s.root.addSubview(t) }
        if let d = s.dock { let dh = d.box?.h ?? 0; d.frame = CGRect(x: 0, y: s.h - s.dockB - dh, width: s.w, height: dh); s.root.addSubview(d) }
        for f in s.fields.values { ((s.sv as UIView?) ?? s.root).addSubview(f) }
        return out
    }

    public func scrollViewDidScroll(_ v: UIScrollView) {
        guard let s = surfs.values.first(where: { $0.sv === v }) else { return }
        let now = CACurrentMediaTime()
        if now - s.lastScroll < 0.09 { return }
        s.lastScroll = now
        notifyListeners("scroll", data: ["sid": s.sid, "a": "", "y": Double(v.contentOffset.y)])
    }
    public func scrollViewDidEndDecelerating(_ v: UIScrollView) { tellEnd(v) }
    public func scrollViewDidEndDragging(_ v: UIScrollView, willDecelerate d: Bool) { if !d { tellEnd(v) } }
    private func tellEnd(_ v: UIScrollView) {
        guard let s = surfs.values.first(where: { $0.sv === v }) else { return }
        notifyListeners("scroll", data: ["sid": s.sid, "a": "", "y": Double(v.contentOffset.y)])
    }

    @objc func show(_ call: CAPPluginCall) {
        // VoiceOver reads the kit's own accessibility elements: a screen reader no longer sends a screen back to the page.
        guard let sid = call.getString("sid") else { call.reject("no sid"); return }
        let o = call.options as? [String: Any] ?? [:]
        let r = call.getBool("rtl") ?? false
        DispatchQueue.main.async {
            guard let w = self.bridge?.webView, let host = w.superview else { call.reject("no page"); return }
            // `keep`: a tab screen put away (hide) comes back as the phone still holds it, nothing sent or laid out again
            // (QA 12 Dec: a tab opened twice shows in the first frame). The page then sends what changed.
            if (o["keep"] as? Bool) == true {
                guard let k = self.surfs[sid], k.root.superview === host, k.body != nil || k.top != nil else { call.reject("not kept"); return }
                if k.scroll && k.doc { // back above the screens shown since (the stage follows the topmost one)
                    let roots = Set(self.surfs.values.filter { $0.scroll && $0.doc && $0 !== k }.map { ObjectIdentifier($0.root) })
                    if let below = host.subviews.last(where: { roots.contains(ObjectIdentifier($0)) }), (host.subviews.firstIndex(of: below) ?? 0) > (host.subviews.firstIndex(of: k.root) ?? 0) {
                        let y = k.sv?.contentOffset
                        host.insertSubview(k.root, aboveSubview: below)
                        if let y = y { k.sv?.contentOffset = y }
                    }
                } else { host.bringSubviewToFront(k.root) }
                k.root.layer.removeAllAnimations()
                k.root.transform = .identity; k.root.alpha = 1; k.root.isHidden = false
                call.resolve(self.laid(k))
                return
            }
            self.rtl = r
            let s: Surf
            var keepY: CGFloat = -1
            if let old = self.surfs[sid] { s = old; keepY = old.sv?.contentOffset.y ?? -1 } else { s = Surf(sid); self.surfs[sid] = s; self.order.append(sid) }
            let inset = w.scrollView.adjustedContentInset.top
            let x = num(o["x"]), y = num(o["y"]), ww = num(o["w"], w.bounds.width), hh = num(o["h"], 0) > 0 ? num(o["h"]) : w.bounds.height - inset /* 0 = the whole page (a screen) */
            s.scroll = (o["scroll"] as? Bool) ?? false; s.doc = (o["doc"] as? Bool) ?? true; s.h = hh; s.w = ww; s.dockB = num(o["dockB"])
            s.y0 = inset + y
            s.root.layer.removeAllAnimations()
            s.root.transform = .identity; s.root.alpha = CGFloat(num(o["op"], 1)); s.root.isHidden = false
            s.root.frame = CGRect(x: w.frame.minX + x, y: w.frame.minY + inset + y, width: ww, height: hh)
            // A whole screen lies right over the page, under the stage (its characters stand on it); a bar or a card on top.
            // A sheet that scrolls a box of its own (doc false) stays a layer on top, over its dimmed backdrop.
            let page = s.scroll && s.doc
            s.root.layer.zPosition = page ? 0 : num(o["z"], 2)
            if page { if s.root.superview !== host {
                // over the page and over the screens shown before it (a dialog over its screen), under the stage
                let roots = Set(self.surfs.values.filter { $0.scroll && $0.doc && $0 !== s }.map { ObjectIdentifier($0.root) })
                let below = host.subviews.last { roots.contains(ObjectIdentifier($0)) } ?? w
                s.root.removeFromSuperview(); host.insertSubview(s.root, aboveSubview: below)
            } }
            else if s.root.superview !== host { s.root.removeFromSuperview(); host.addSubview(s.root) } else { host.bringSubviewToFront(s.root) }
            let out = self.build(s, o)
            let at = o["at"] != nil ? num(o["at"]) : keepY
            if let sv = s.sv, at > 0 { sv.contentOffset = CGPoint(x: 0, y: min(at, max(0, sv.contentSize.height - sv.bounds.height))) }
            call.resolve(out)
        }
    }

    @objc func update(_ call: CAPPluginCall) {
        guard let sid = call.getString("sid") else { call.reject("no sid"); return }
        let o = call.options as? [String: Any] ?? [:]
        let slide = (o["slide"] as? NSNumber)?.intValue ?? 0
        let depth = (o["depth"] as? Bool) ?? false
        DispatchQueue.main.async {
            guard let s = self.surfs[sid] else { call.reject("not shown"); return }
            if let ww = o["w"] { s.w = num(ww) }
            if let hh = o["h"], num(hh) > 0 { s.h = num(hh) } // 0 = a screen keeps the page's height
            if o["w"] != nil || num(o["h"], 0) > 0, s.root.frame.size != CGSize(width: s.w, height: s.h) { s.root.frame.size = CGSize(width: s.w, height: s.h) } // a bar whose content grew takes its new size
            if let db = o["dockB"] { s.dockB = num(db) } // the dock's room can change while shown (the player bar came up or went)
            let body = NativeUiPlugin.tree(o, "body"), top = NativeUiPlugin.tree(o, "top"), dock = NativeUiPlugin.tree(o, "dock")
            if slide != 0, let old = s.body, let holder = old.superview, let b = body {
                // The next card comes in from the end side (start side for -1) while the old one leaves.
                let next = self.kit(sid); next.root_set(b); s.body = next
                if let t = top { s.top?.root_set(t) }
                if let d = dock { s.dock?.root_set(d) }
                let out = self.laid(s)
                // Under the new top (a step's top can grow or shrink): never the old card's place.
                let bodyH = CGFloat((out["h"] as? Double) ?? 0)
                next.frame = CGRect(x: 0, y: s.scroll ? s.topH : old.frame.minY, width: s.w, height: bodyH)
                holder.addSubview(next)
                if let t = s.top { t.frame = CGRect(x: 0, y: 0, width: s.w, height: s.topH) }
                if let sv = s.sv { sv.contentSize = CGSize(width: s.w, height: s.topH + bodyH + s.dockB); sv.contentOffset = .zero }
                let dist = s.w * (self.rtl ? -1 : 1) * CGFloat(slide)
                next.transform = CGAffineTransform(translationX: dist, y: 0)
                // depth: the old step falls back a third of the way, smaller and fading, under the new one (a stack of steps).
                UIView.animate(withDuration: depth ? 0.38 : 0.32, delay: 0, usingSpringWithDamping: 0.86, initialSpringVelocity: 0, options: [.allowUserInteraction], animations: {
                    next.transform = .identity
                    old.transform = depth ? CGAffineTransform(translationX: -dist * 0.28, y: 0).scaledBy(x: 0.94, y: 0.94) : CGAffineTransform(translationX: -dist, y: 0)
                    if !depth { old.alpha = 0 }
                }, completion: { _ in old.removeFromSuperview() })
                // depth: the old step is gone from sight early (.18 s) so the two never read as one jumble.
                if depth { UIView.animate(withDuration: 0.18, delay: 0, options: [.curveEaseOut, .allowUserInteraction], animations: { old.alpha = 0 }) }
                call.resolve(out)
                return
            }
            let needBuild = (body != nil && s.body == nil) || (top != nil && s.top == nil) || (dock != nil && s.dock == nil)
            if needBuild {
                let y = s.sv?.contentOffset.y ?? 0
                let out = self.build(s, o)
                if let sv = s.sv { sv.contentOffset = CGPoint(x: 0, y: y) }
                call.resolve(out); return
            }
            if let b = body { s.body?.root_set(b) }
            if let t = top { s.top?.root_set(t) }
            if let d = dock { s.dock?.root_set(d) }
            let out = self.laid(s)
            let bodyH = CGFloat((out["h"] as? Double) ?? 0)
            if let b = s.body { b.frame = CGRect(x: 0, y: s.scroll ? s.topH : 0, width: s.w, height: bodyH) }
            if let sv = s.sv { sv.contentSize = CGSize(width: s.w, height: s.topH + bodyH + s.dockB) }
            if let t = s.top { t.frame = CGRect(x: 0, y: 0, width: s.w, height: s.topH) }
            if let d = s.dock { let dh = d.box?.h ?? 0; d.frame = CGRect(x: 0, y: s.h - s.dockB - dh, width: s.w, height: dh) }
            call.resolve(out)
        }
    }

    @objc func move(_ call: CAPPluginCall) {
        guard let sid = call.getString("sid") else { call.reject("no sid"); return }
        let o = call.options as? [String: Any] ?? [:]
        DispatchQueue.main.async {
            guard let s = self.surfs[sid], let w = self.bridge?.webView else { call.reject("not shown"); return }
            let inset = w.scrollView.adjustedContentInset.top
            let ms = num(o["ms"])
            var f = s.root.frame
            if o["x"] != nil { f.origin.x = w.frame.minX + num(o["x"]) }
            if o["y"] != nil { f.origin.y = w.frame.minY + inset + num(o["y"]); s.y0 = inset + num(o["y"]) }
            let a = o["op"] != nil ? num(o["op"], 1) : s.root.alpha
            let go = { s.root.frame = f; s.root.alpha = a }
            if ms > 0, (o["ease"] as? String) == "css" {
                // the web's own `ease` curve, cubic-bezier(.25, .1, .25, 1)
                let an = UIViewPropertyAnimator(duration: Double(ms) / 1000, controlPoint1: CGPoint(x: 0.25, y: 0.1), controlPoint2: CGPoint(x: 0.25, y: 1), animations: go)
                an.isUserInteractionEnabled = true
                an.startAnimation()
            } else if ms > 0 { UIView.animate(withDuration: Double(ms) / 1000, delay: 0, usingSpringWithDamping: 0.88, initialSpringVelocity: 0, options: [.allowUserInteraction, .beginFromCurrentState], animations: go) }
            else { go() }
            // sy: the scrolling body glides to that place (decelerating); a finger on it takes over
            if let sy = o["sy"], let sv = s.sv {
                let to = max(0, min(CGFloat(num(sy)), sv.contentSize.height - sv.bounds.height))
                if ms > 0 { UIView.animate(withDuration: Double(ms) / 1000, delay: 0, options: [.curveEaseOut, .allowUserInteraction, .beginFromCurrentState]) { sv.contentOffset.y = to } }
                else { sv.contentOffset.y = to }
            }
            call.resolve()
        }
    }

    @objc func hide(_ call: CAPPluginCall) {
        guard let sid = call.getString("sid") else { call.reject("no sid"); return }
        DispatchQueue.main.async {
            let s = self.surfs[sid]
            let y = s?.sv.map { Double($0.contentOffset.y) } ?? 0
            s?.root.isHidden = true
            call.resolve(["y": y])
        }
    }

    /// A real text field over a box of a surface (CSS px of its body, as `laid` tells them), scrolling with it; each
    /// edit is told as `field` {sid, fid, value, submit}, Enter sends submit true.
    @objc func field(_ call: CAPPluginCall) {
        guard let sid = call.getString("sid"), let fid = call.getString("fid") else { call.reject("no field"); return }
        let o = call.options as? [String: Any] ?? [:]
        DispatchQueue.main.async {
            guard let s = self.surfs[sid] else { call.reject("no surface"); return }
            let multi = num(o["lines"], 1) > 1
            let f: UIView
            if let old = s.fields[fid], (old is UiArea) == multi { f = old } else {
                s.fields.removeValue(forKey: fid)?.removeFromSuperview()
                let edit: (String, Bool) -> Void = { [weak self] v, submit in self?.notifyListeners("field", data: ["sid": sid, "fid": fid, "value": v, "submit": submit]) }
                if multi { let a = UiArea(frame: .zero); a.onEdit = edit; f = a } else { let t = UiField(frame: .zero); t.onEdit = edit; f = t }
                s.fields[fid] = f
                ((s.sv as UIView?) ?? s.root).addSubview(f)
            }
            let z = num(o["z"], 16) * UiN.ts
            let font = UIFont.systemFont(ofSize: z, weight: .semibold)
            let tc = UIColor(cgColor: stageColor(o["c"] as? String ?? "#ff1f2a37", .black))
            let hc = UIColor(cgColor: stageColor(o["hc"] as? String ?? "#ff8a8f98", .gray))
            let hint = o["hint"] as? String ?? ""
            let kb: UIKeyboardType = (o["num"] as? Bool) == true ? .numberPad : (o["email"] as? Bool) == true ? .emailAddress : .default
            let align: NSTextAlignment = (o["rtl"] as? Bool).map { $0 ? .right : .left } ?? .natural
            if let a = f as? UiArea {
                a.font = font; a.textColor = tc; a.hint.font = font; a.hint.textColor = hc; a.hint.text = hint
                a.keyboardType = kb; a.textAlignment = align; a.hint.textAlignment = align
                if let v = o["value"] as? String, v != a.text { a.text = v }
                a.hint.isHidden = !a.text.isEmpty
            } else if let t = f as? UiField {
                t.font = font; t.textColor = tc
                t.attributedPlaceholder = NSAttributedString(string: hint, attributes: [.foregroundColor: hc])
                t.keyboardType = kb
                if (o["email"] as? Bool) == true { t.autocapitalizationType = .none }
                let enter = o["enter"] as? String ?? "done"
                t.returnKeyType = enter == "search" ? .search : enter == "go" ? .go : .done
                t.textAlignment = align
                if let v = o["value"] as? String, v != (t.text ?? "") { t.text = v }
            }
            f.frame = CGRect(x: num(o["x"]), y: num(o["y"]), width: num(o["w"], 100), height: num(o["h"], 40))
            f.layer.zPosition = 6
            if (o["focus"] as? Bool) == true { _ = f.becomeFirstResponder() }
            call.resolve()
        }
    }
    /// A picture from the photo library (a screenshot for feedback), shrunk to `max` px (1600) on its long side as
    /// JPEG and told back as base64 (`b64`); nothing when the person cancels.
    private var picking: (CAPPluginCall, ImagePick)?
    @objc func pickImage(_ call: CAPPluginCall) {
        let max = CGFloat(call.getInt("max") ?? 1600)
        DispatchQueue.main.async {
            var cfg = PHPickerConfiguration(); cfg.filter = .images; cfg.selectionLimit = 1
            let vc = PHPickerViewController(configuration: cfg)
            let pick = ImagePick { [weak self] img in
                self?.picking = nil
                guard let img = img else { call.resolve([:]); return }
                let k = min(1, max / Swift.max(img.size.width, img.size.height))
                let size = CGSize(width: (img.size.width * k).rounded(), height: (img.size.height * k).rounded())
                let f = UIGraphicsImageRendererFormat(); f.scale = 1
                let out = UIGraphicsImageRenderer(size: size, format: f).image { _ in img.draw(in: CGRect(origin: .zero, size: size)) }
                guard let data = out.jpegData(compressionQuality: 0.82) else { call.reject("no image"); return }
                call.resolve(["b64": data.base64EncodedString(), "w": size.width, "h": size.height])
            }
            vc.delegate = pick
            self.picking = (call, pick)
            self.bridge?.viewController?.present(vc, animated: true)
        }
    }
    @objc func fieldGone(_ call: CAPPluginCall) {
        guard let sid = call.getString("sid"), let fid = call.getString("fid") else { call.reject("no field"); return }
        DispatchQueue.main.async {
            if let f = self.surfs[sid]?.fields.removeValue(forKey: fid) { f.resignFirstResponder(); f.removeFromSuperview() }
            call.resolve()
        }
    }

    @objc func gone(_ call: CAPPluginCall) {
        guard let sid = call.getString("sid") else { call.reject("no sid"); return }
        DispatchQueue.main.async {
            self.surfs.removeValue(forKey: sid)?.root.removeFromSuperview()
            self.order.removeAll { $0 == sid }
            call.resolve()
        }
    }
}

extension UiKitView {
    /// A new tree for this view (laid at once when it already has a width).
    func root_set(_ n: UiN) { set(n) }
}

/// The kit's text field: tells each edit and Enter.
final class UiField: UITextField, UITextFieldDelegate {
    var onEdit: ((String, Bool) -> Void)?
    override init(frame: CGRect) {
        super.init(frame: frame)
        borderStyle = .none; backgroundColor = .clear; autocorrectionType = .no; delegate = self
        addTarget(self, action: #selector(changed), for: .editingChanged)
    }
    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }
    @objc private func changed() { onEdit?(text ?? "", false) }
    func textFieldShouldReturn(_ textField: UITextField) -> Bool { onEdit?(text ?? "", true); return true }
}

/// The kit's field of several lines (`lines` > 1): a text view with its hint drawn under the text while empty.
final class UiArea: UITextView, UITextViewDelegate {
    var onEdit: ((String, Bool) -> Void)?
    let hint = UILabel()
    override init(frame: CGRect, textContainer: NSTextContainer?) {
        super.init(frame: frame, textContainer: textContainer)
        backgroundColor = .clear; autocorrectionType = .default; delegate = self
        textContainerInset = .zero; textContainer?.lineFragmentPadding = 0
        hint.numberOfLines = 0; addSubview(hint)
    }
    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }
    override func layoutSubviews() { super.layoutSubviews(); hint.frame = CGRect(x: 0, y: 0, width: bounds.width, height: hint.sizeThatFits(CGSize(width: bounds.width, height: .greatestFiniteMagnitude)).height) }
    func textViewDidChange(_ textView: UITextView) { hint.isHidden = !text.isEmpty; onEdit?(text, false) }
}

/// The photo picker's answer: the picture chosen (loaded as an image) or nil.
final class ImagePick: NSObject, PHPickerViewControllerDelegate {
    let done: (UIImage?) -> Void
    init(_ done: @escaping (UIImage?) -> Void) { self.done = done }
    func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated: true)
        guard let p = results.first?.itemProvider, p.canLoadObject(ofClass: UIImage.self) else { done(nil); return }
        p.loadObject(ofClass: UIImage.self) { o, _ in DispatchQueue.main.async { self.done(o as? UIImage) } }
    }
}

/// Living pictures in kit trees (src/native/livingKit.ts): the same parts and loops StageLiving plays, here as layers
/// whose loops are Core Animation, so they run off the main thread. Every picture runs on one clock (from the first one
/// shown), so the same picture in a new tree carries on where it was.
enum LivingKit {
    static var epoch: CFTimeInterval = 0
    static var parsed: [String: StageLiving] = [:]
}
/// The picture's parts in a 200 box scaled to `size`: each part three nested layers about its pivot (translate, rotate,
/// scale: StageLiving's matrix), its children inside the last one (in its round window when it has one).
func livingLayer(_ json: String, _ keys: [String], _ size: CGSize) -> CALayer? {
    var got = LivingKit.parsed[json]
    if got == nil {
        got = StageLiving(json)
        if LivingKit.parsed.count > 48 { LivingKit.parsed.removeAll() }
        LivingKit.parsed[json] = got
    }
    guard let pic = got else { return nil }
    if LivingKit.epoch == 0 { LivingKit.epoch = CACurrentMediaTime() }
    let s = size.width / 200
    let root = CALayer(); root.frame = CGRect(origin: .zero, size: size)
    var inner: [CALayer] = []
    for q in pic.parts {
        let up: CALayer = q.parent >= 0 && q.parent < inner.count ? inner[q.parent] : root
        var three: [CALayer] = []
        for _ in 0..<3 {
            let l = CALayer()
            l.bounds = CGRect(x: 0, y: 0, width: 200 * s, height: 200 * s)
            l.anchorPoint = CGPoint(x: q.ox / 200, y: q.oy / 200)
            l.position = CGPoint(x: q.ox * s, y: q.oy * s)
            three.append(l)
        }
        let lt = three[0], lr = three[1], lsc = three[2]
        lt.opacity = Float(max(0, min(1, q.op)))
        up.addSublayer(lt); lt.addSublayer(lr); lr.addSublayer(lsc)
        if q.img >= 0 && q.img < keys.count, let im = NativeUiPlugin.arts[keys[q.img]] {
            let il = CALayer(); il.contents = im; il.contentsGravity = .resize
            il.frame = CGRect(x: q.b.minX * s, y: q.b.minY * s, width: q.b.width * s, height: q.b.height * s)
            lsc.addSublayer(il)
        }
        var kidsL: CALayer = lsc
        if q.kids, let rd = q.round, rd.count == 3 {
            let w = CALayer(); w.frame = lsc.bounds
            let m = CAShapeLayer()
            m.path = CGPath(ellipseIn: CGRect(x: (rd[0] - rd[2]) * s, y: (rd[1] - rd[2]) * s, width: 2 * rd[2] * s, height: 2 * rd[2] * s), transform: nil)
            w.mask = m
            lsc.addSublayer(w); kidsL = w
        }
        inner.append(kidsL)
        let now = CACurrentMediaTime()
        for (j, l) in q.loops.enumerated() {
            for t in l.tr {
                var layer: CALayer = lt, path = "opacity", k: CGFloat = 1, rest: CGFloat = q.op
                switch t.prop {
                case StageLiving.X: layer = lt; path = "transform.translation.x"; k = s; rest = 0
                case StageLiving.Y: layer = lt; path = "transform.translation.y"; k = s; rest = 0
                case StageLiving.R: layer = lr; path = "transform.rotation.z"; k = .pi / 180; rest = 0
                case StageLiving.SX: layer = lsc; path = "transform.scale.x"; rest = 1
                case StageLiving.SY: layer = lsc; path = "transform.scale.y"; rest = 1
                default: break
                }
                // missing ends are the rest value (as StageLiving's `at`); each segment eases by its first key
                var ts: [CGFloat] = [], vs: [CGFloat] = [], es: [[CGFloat]?] = []
                if (t.t.first ?? 1) > 0 { ts.append(0); vs.append(rest); es.append(nil) }
                for i in 0..<t.t.count { ts.append(max(0, min(1, t.t[i]))); vs.append(t.v[i]); es.append(i < t.e.count ? t.e[i] : nil) }
                if (ts.last ?? 0) < 1 { ts.append(1); vs.append(rest); es.append(nil) }
                if ts.count < 2 { continue }
                let a = CAKeyframeAnimation(keyPath: path)
                a.keyTimes = ts.map { NSNumber(value: Double($0)) }
                a.values = vs.map { NSNumber(value: Double($0 * k)) }
                var fns: [CAMediaTimingFunction] = []
                for i in 0..<(ts.count - 1) {
                    if let e = es[i], e.count == 4 { fns.append(CAMediaTimingFunction(controlPoints: Float(e[0]), Float(e[1]), Float(e[2]), Float(e[3]))) }
                    else { fns.append(CAMediaTimingFunction(name: .linear)) }
                }
                a.timingFunctions = fns
                a.duration = Double(l.d) / 1000; a.repeatCount = .infinity; a.isRemovedOnCompletion = false
                let el = (now - LivingKit.epoch) * 1000 - Double(l.delay)
                if el >= 0 { a.timeOffset = el.truncatingRemainder(dividingBy: Double(l.d)) / 1000 } else { a.beginTime = now - el / 1000 }
                layer.add(a, forKey: "lv\(j):\(t.prop)")
            }
        }
    }
    return root
}
