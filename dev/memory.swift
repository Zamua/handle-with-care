// A page of the Mac's own WebKit, with nothing to be seen of it: runs the steps of dev/memory.mjs and says after each how much memory the page has by the count of Activity Monitor
import Cocoa
import WebKit
let A = CommandLine.arguments, url = URL(string: A[1])!, probe = try! String(contentsOfFile: A[2], encoding: .utf8), steps = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: A[3]))) as! [[Any]], size = A[4].split(separator: "x").map { Double($0)! }
setvbuf(stdout, nil, _IOLBF, 0)
func foot(_ pid: Int32) -> String {
  var i = rusage_info_v4(); let r = withUnsafeMutablePointer(to: &i) { p in p.withMemoryRebound(to: rusage_info_t?.self, capacity: 1) { proc_pid_rusage(pid, RUSAGE_INFO_V4, $0) } }
  return r == 0 ? "\(i.ri_phys_footprint / 1_048_576) MB, at most \(i.ri_lifetime_max_phys_footprint / 1_048_576)" : "?"
}
func run(_ c: String, _ a: [String]) -> String { let p = Process(), o = Pipe(); p.executableURL = URL(fileURLWithPath: c); p.arguments = a; p.standardOutput = o; p.standardError = o; do { try p.run() } catch { return "\(error)" }; let d = o.fileHandleForReading.readDataToEndOfFile(); p.waitUntilExit(); return String(data: d, encoding: .utf8) ?? "" }
final class Go: NSObject, NSApplicationDelegate, WKNavigationDelegate {
  var w: NSWindow!, v: WKWebView!
  func applicationDidFinishLaunching(_ n: Notification) {
    let c = WKWebViewConfiguration(); c.websiteDataStore = .nonPersistent(); c.mediaTypesRequiringUserActionForPlayback = []; c.userContentController.addUserScript(WKUserScript(source: probe, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    let r = NSRect(x: 0, y: 0, width: size[0], height: size[1]); w = NSWindow(contentRect: r, styleMask: [.borderless], backing: .buffered, defer: false); v = WKWebView(frame: r, configuration: c); v.navigationDelegate = self; w.contentView = v; w.ignoresMouseEvents = true; w.alphaValue = 0.01; w.orderBack(nil); v.load(URLRequest(url: url))
  }
  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { Task { @MainActor in await self.all() } }
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { print("THE PAGE WAS CLOSED BY THE SYSTEM"); exit(2) }
  func pid(_ k: String) -> Int32 { v.responds(to: Selector((k))) ? (v.value(forKey: k) as? NSNumber)?.int32Value ?? 0 : 0 }
  @MainActor func js(_ s: String) async -> String { do { return "\(try await v.callAsyncJavaScript(s, arguments: [:], in: nil, contentWorld: .page) ?? "")" } catch { return "ERR \(error)" } }
  @MainActor func all() async {
    print(await js("for (let i = 0; i < 1200 && !window.ready; i++) await new Promise(r => setTimeout(r, 100)); return 'ready ' + !!window.ready + ' ratio ' + devicePixelRatio;"))
    let web = pid("_webProcessIdentifier"), gpu = pid("_gpuProcessIdentifier")
    // EVERY=1: a reading each second, to see when in a step it jumps
    if let e = Double(ProcessInfo.processInfo.environment["EVERY"] ?? "") { Thread.detachNewThread { let t0 = Date(); var last = ""; while true { let f = foot(web); if f != last { print("  \(Int(Date().timeIntervalSince(t0))) s  \(f)"); last = f }; Thread.sleep(forTimeInterval: e) } } }
    for s in steps {
      let a = String(data: try! JSONSerialization.data(withJSONObject: s), encoding: .utf8)!
      // ["gc"]: everything nobody holds any more is cleared away, so what is left is really in use
      if s.first as? String == "gc" { let P = v.configuration.processPool, k = Selector(("_garbageCollectJavaScriptObjectsForTesting")); if P.responds(to: k) { P.perform(k) } else { print("no gc") }; try? await Task.sleep(nanoseconds: 4_000_000_000); print("{\"step\":\"gc\",\"page\":\"\(foot(web))\"}"); if ProcessInfo.processInfo.environment["PARTS"] != nil { print(run("/usr/bin/footprint", ["-p", "\(web)"]).split(separator: "\n").filter { $0.contains(" MB") }.prefix(6).joined(separator: "\n")) }; continue }
      let r = await js("return await window.stepTo(...\(a));"); print("{\"page\":\"\(foot(web))\",\"gpu\":\"\(foot(gpu))\",\"counts\":\(r)}")
      if ProcessInfo.processInfo.environment["PARTS"] != nil { print(run("/usr/bin/footprint", ["-p", "\(web)"]).split(separator: "\n").filter { $0.contains(" MB") }.prefix(9).joined(separator: "\n")) }
    }
    print(run("/usr/bin/footprint", ["-p", "\(web)"])); print(run("/usr/bin/footprint", ["-p", "\(gpu)"])); exit(0)
  }
}
let app = NSApplication.shared, go = Go(); app.setActivationPolicy(.accessory); app.delegate = go; app.run()
