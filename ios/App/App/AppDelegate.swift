import UIKit
import Capacitor
import AVFoundation

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // The recitation keeps playing with the screen locked or the app in the background (UIBackgroundModes audio),
        // ignores the silent switch like any audio app, and shows on the lock screen through the page's Media Session.
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, mode: .spokenAudio)
        try? session.setActive(true)
        // After a call, Siri or another app's audio, take the session back so the next ayah can play in the background.
        NotificationCenter.default.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { note in
            guard let raw = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
                  AVAudioSession.InterruptionType(rawValue: raw) == .ended else { return }
            try? AVAudioSession.sharedInstance().setActive(true)
        }
        MushafFontDownload.shared.start() // the rest of the mushaf, also with the app in the background or closed
        return true
    }

    /// iOS woke the app (or kept it in the background) to finish the mushaf's downloads: the session's events land, then
    /// iOS is told we are done.
    func application(_ application: UIApplication, handleEventsForBackgroundURLSession identifier: String, completionHandler: @escaping () -> Void) {
        if identifier == MushafFontDownload.id { MushafFontDownload.shared.finished = completionHandler; MushafFontDownload.shared.wake() }
        else if let any = BgDownloads.kind(identifier) { BgDownloads.shared.finished[identifier] = completionHandler; BgDownloads.shared.wake(any) }
        else { completionHandler() }
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        MushafFontDownload.shared.start()
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

/// The whole mushaf onto the phone without the app open (owner 2026-12-06). The lighter app leaves out the page fonts
/// 4–604 (scripts/late-files.sh); the app downloads them while open (src/data/mushafDownload.ts). A background
/// URLSession carries on with the app in the background, and iOS relaunches the app to finish them after it closed the
/// app itself (not after a swipe-away: iOS then cancels them until the app is opened again). Each font lands where the
/// app keeps it (Documents/late/fonts/qcf-v2/p{N}.woff2, src/data/lateFiles.ts: Capacitor's Directory.Data).
final class MushafFontDownload: NSObject, URLSessionDownloadDelegate {
    static let id = "com.brandyco.ayahstudio.mushaf-fonts"
    static let shared = MushafFontDownload()
    var finished: (() -> Void)?
    private let hosts = ["https://ayah-studio-files.brandlift-888.workers.dev/", "https://ayah-studio.brandlift-888.workers.dev/"]
    private lazy var session: URLSession = {
        let c = URLSessionConfiguration.background(withIdentifier: MushafFontDownload.id)
        c.isDiscretionary = false; c.sessionSendsLaunchEvents = true; c.httpMaximumConnectionsPerHost = 4
        return URLSession(configuration: c, delegate: self, delegateQueue: nil)
    }()
    private var dir: URL? {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first?.appendingPathComponent("late/fonts/qcf-v2", isDirectory: true)
    }
    /// Built without the page fonts (the lighter app).
    private var late: Bool { Bundle.main.url(forResource: "p4", withExtension: "woff2", subdirectory: "public/fonts/qcf-v2") == nil }

    func wake() { _ = session }

    /// Every missing page asked for once (pages already on their way are left alone).
    func start() {
        guard late, let dir = dir else { return }
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        session.getAllTasks { tasks in
            let going = Set(tasks.compactMap { $0.taskDescription })
            for p in 4...604 {
                let name = "p\(p).woff2"
                if going.contains(name) || FileManager.default.fileExists(atPath: dir.appendingPathComponent(name).path) { continue }
                guard let u = URL(string: "\(self.hosts[0])fonts/qcf-v2/\(name)") else { continue }
                let t = self.session.downloadTask(with: u)
                t.taskDescription = name
                t.resume()
            }
        }
    }

    func urlSession(_ s: URLSession, downloadTask t: URLSessionDownloadTask, didFinishDownloadingTo loc: URL) {
        guard let name = t.taskDescription, let dir = dir, (t.response as? HTTPURLResponse)?.statusCode == 200 else { return }
        let to = dir.appendingPathComponent(name)
        if (try? FileManager.default.attributesOfItem(atPath: loc.path)[.size] as? Int) ?? 0 < 1000 { return }
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        if !FileManager.default.fileExists(atPath: to.path) { try? FileManager.default.moveItem(at: loc, to: to) }
    }

    func urlSession(_ s: URLSession, task: URLSessionTask, didCompleteWithError error: Error?) {
        // The files worker failed this page: once more from the site.
        let ok = (task.response as? HTTPURLResponse)?.statusCode == 200
        guard (error != nil || !ok), let name = task.taskDescription, let url = task.originalRequest?.url?.absoluteString,
              url.hasPrefix(hosts[0]), let u = URL(string: "\(hosts[1])fonts/qcf-v2/\(name)") else { return }
        if (error as? URLError)?.code == .cancelled { return }
        let t = s.downloadTask(with: u)
        t.taskDescription = name
        t.resume()
    }

    func urlSessionDidFinishEvents(forBackgroundURLSession s: URLSession) {
        DispatchQueue.main.async { self.finished?(); self.finished = nil }
    }
}

/// Favourite reciters' downloads that carry on with the app in the background (owner 2026-12-06, "same for audio"): the
/// page hands over files (url → path under Documents, Capacitor's Directory.Data; src/data/reciterDownload.ts) and a
/// background URLSession fetches them, on Wi-Fi, or on any connection once the user allowed mobile data. iOS carries on
/// while the app is in the background and relaunches it to finish what it closed itself; a swipe-away cancels them until
/// the app is opened again, when the page hands them over once more.
final class BgDownloads: NSObject, URLSessionDownloadDelegate {
    static let shared = BgDownloads()
    static let ids = ["com.brandyco.ayahstudio.audio-wifi", "com.brandyco.ayahstudio.audio-any"]
    static func kind(_ id: String) -> Bool? { id == ids[1] ? true : id == ids[0] ? false : nil }
    var finished: [String: () -> Void] = [:]
    private var sessions: [Bool: URLSession] = [:]
    private let lock = NSLock()
    func session(_ any: Bool) -> URLSession {
        lock.lock(); defer { lock.unlock() }
        if let s = sessions[any] { return s }
        let c = URLSessionConfiguration.background(withIdentifier: BgDownloads.ids[any ? 1 : 0])
        c.isDiscretionary = false; c.sessionSendsLaunchEvents = true; c.allowsCellularAccess = any; c.httpMaximumConnectionsPerHost = 2
        let s = URLSession(configuration: c, delegate: self, delegateQueue: nil)
        sessions[any] = s
        return s
    }
    func wake(_ any: Bool) { _ = session(any) }
    static var docs: URL { FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0] }

    func add(_ items: [(String, String)], any: Bool, done: @escaping () -> Void) {
        let s = session(any)
        s.getAllTasks { tasks in
            let going = Set(tasks.compactMap { $0.taskDescription })
            for (url, path) in items where !going.contains(path) {
                if FileManager.default.fileExists(atPath: BgDownloads.docs.appendingPathComponent(path).path) { continue }
                guard let u = URL(string: url) else { continue }
                let t = s.downloadTask(with: u); t.taskDescription = path; t.resume()
            }
            done()
        }
    }
    func cancel(_ prefix: String) {
        for any in [false, true] { session(any).getAllTasks { ts in for t in ts where (t.taskDescription ?? "").hasPrefix(prefix) { t.cancel() } } }
    }
    func left(_ done: @escaping (Int) -> Void) {
        session(false).getAllTasks { a in self.session(true).getAllTasks { b in done(a.count + b.count) } }
    }

    func urlSession(_ s: URLSession, downloadTask t: URLSessionDownloadTask, didFinishDownloadingTo loc: URL) {
        guard let path = t.taskDescription, let http = t.response as? HTTPURLResponse, http.statusCode == 200,
              let asked = t.originalRequest?.url?.absoluteString else { return }
        // mp3quran sends a surah a reciter lacks from another reciter's folder: never kept.
        let fin = http.url?.absoluteString ?? asked
        if !asked.contains("archive.org/"), fin.components(separatedBy: "/").dropLast() != asked.components(separatedBy: "/").dropLast() { return }
        if ((try? FileManager.default.attributesOfItem(atPath: loc.path)[.size] as? Int) ?? 0) < 1000 { return }
        let to = BgDownloads.docs.appendingPathComponent(path)
        try? FileManager.default.createDirectory(at: to.deletingLastPathComponent(), withIntermediateDirectories: true)
        if !FileManager.default.fileExists(atPath: to.path) { try? FileManager.default.moveItem(at: loc, to: to) }
    }
    func urlSessionDidFinishEvents(forBackgroundURLSession s: URLSession) {
        guard let id = s.configuration.identifier else { return }
        DispatchQueue.main.async { self.finished.removeValue(forKey: id)?() }
    }
}

@objc(BgDownloadPlugin)
public class BgDownloadPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BgDownloadPlugin"
    public let jsName = "BgDownload"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "add", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cancel", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "left", returnType: CAPPluginReturnPromise),
    ]
    @objc func add(_ call: CAPPluginCall) {
        let items = (call.getArray("items") as? [[String: Any]] ?? []).compactMap { o -> (String, String)? in
            guard let u = o["url"] as? String, let p = o["path"] as? String else { return nil }
            return (u, p)
        }
        BgDownloads.shared.add(items, any: call.getBool("anyNet") ?? false) { call.resolve() }
    }
    @objc func cancel(_ call: CAPPluginCall) { BgDownloads.shared.cancel(call.getString("prefix") ?? "\u{0}"); call.resolve() }
    @objc func left(_ call: CAPPluginCall) { BgDownloads.shared.left { call.resolve(["n": $0]) } }
}
