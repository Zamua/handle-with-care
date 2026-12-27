// A page of the Mac's own WebKit (what Safari runs on), with nothing to be seen of it: calls window.stepTo(...) for each step and prints what it gives back
import Cocoa
import WebKit
let A = CommandLine.arguments, url = URL(string: A[1])!, probe = try! String(contentsOfFile: A[2], encoding: .utf8), steps = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: A[3]))) as! [[Any]], size = A[4].split(separator: "x").map { Double($0)! }
setvbuf(stdout, nil, _IOLBF, 0)
final class Go: NSObject, NSApplicationDelegate, WKNavigationDelegate {
  var w: NSWindow!, v: WKWebView!
  func applicationDidFinishLaunching(_ n: Notification) {
    let c = WKWebViewConfiguration(); c.websiteDataStore = .nonPersistent(); c.mediaTypesRequiringUserActionForPlayback = []; c.userContentController.addUserScript(WKUserScript(source: probe, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    let r = NSRect(x: 0, y: 0, width: size[0], height: size[1]); w = NSWindow(contentRect: r, styleMask: [.borderless], backing: .buffered, defer: false); v = WKWebView(frame: r, configuration: c); v.navigationDelegate = self; w.contentView = v; w.ignoresMouseEvents = true; w.alphaValue = 0.01; w.orderBack(nil); v.load(URLRequest(url: url))
  }
  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { Task { @MainActor in await self.all() } }
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { print("THE PAGE WAS CLOSED BY THE SYSTEM"); exit(2) }
  @MainActor func js(_ s: String) async -> String { do { return "\(try await v.callAsyncJavaScript(s, arguments: [:], in: nil, contentWorld: .page) ?? "")" } catch { return "ERR \(error)" } }
  @MainActor func all() async {
    print(await js("for (let i = 0; i < 1200 && !window.ready; i++) await new Promise(r => setTimeout(r, 100)); return window.ready ? 'READY' : 'NOT READY';"))
    for s in steps { let a = String(data: try! JSONSerialization.data(withJSONObject: s), encoding: .utf8)!; print(await js("return await window.stepTo(...\(a));")) }
    exit(0)
  }
}
let app = NSApplication.shared, go = Go(); app.setActivationPolicy(.accessory); app.delegate = go; app.run()
