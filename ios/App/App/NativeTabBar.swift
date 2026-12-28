import UIKit
import WebKit
import StoreKit
import Capacitor

/// Hosts the web app and registers the app's own native plugins.
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(NativeTabBarPlugin())
        bridge?.registerPluginInstance(WidgetBridgePlugin())
        bridge?.registerPluginInstance(SubscriptionsPlugin())
        bridge?.registerPluginInstance(AuthSessionPlugin())
        bridge?.registerPluginInstance(FilesPlugin())
    }

    /// A 13-inch iPad shows everything a fifth larger, so lessons and guides do not sit small in the middle of the screen.
    /// The web view of an iPad ignores the page's own viewport scale (index.html "deen-narrow" does this elsewhere), so it is
    /// done here. A narrow window next to another app keeps the normal size.
    override open func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard UIDevice.current.userInterfaceIdiom == .pad, let webView = webView else { return }
        let screen = view.window?.windowScene?.screen.bounds.size ?? UIScreen.main.bounds.size
        let zoom: CGFloat = min(screen.width, screen.height) >= 1000 && view.bounds.width >= 1000 ? 1.2 : 1
        if webView.pageZoom != zoom { webView.pageZoom = zoom }
    }

    /// TestFlight and debug builds get the developer tools (the admin panel); the App Store build never does. The flag goes
    /// into the web view's configuration, so it is set before the page's own scripts run (developer mode is decided while
    /// the page loads).
    override open func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let configuration = super.webViewConfiguration(for: instanceConfiguration)
        if MainViewController.isTestBuild {
            configuration.userContentController.addUserScript(WKUserScript(
                source: "window.__ILNURA_TESTFLIGHT__=true;",
                injectionTime: .atDocumentStart,
                forMainFrameOnly: true
            ))
        }
        return configuration
    }

    /// A build made for the App Store (workflow input "store" writes IlnuraStoreBuild into Info.plist). It never shows the
    /// developer tools, also not in TestFlight or in App Review, which run it in Apple's sandbox like a test build.
    static var isStoreBuild: Bool {
        return Bundle.main.object(forInfoDictionaryKey: "IlnuraStoreBuild") as? Bool ?? false
    }

    /// True for a debug build or a build installed from TestFlight (its App Store receipt is a sandbox receipt).
    static var isTestBuild: Bool {
        if isStoreBuild { return false }
        #if DEBUG
        return true
        #else
        return Bundle.main.appStoreReceiptURL?.lastPathComponent == "sandboxReceipt"
        #endif
    }
}

/// The real iOS tab bar (UITabBar) laid over the web view on iOS 26 and later, where the system draws it in
/// Liquid Glass with its own selection lens, drag-to-switch gesture and feedback. The web app keeps its own tab
/// bar for routing (hidden while this one is shown) and drives this one through four calls:
///   isAvailable()                                  -> { available }
///   show({ tabs: [{ id, title, icon, selectedIcon, label }], selected, tint }) -> { shown, height }
///   select({ id })
///   setHidden({ hidden })
/// A tap (or a drag released) on a tab sends the "tabSelected" event with { id }.
@objc(NativeTabBarPlugin)
public class NativeTabBarPlugin: CAPPlugin, CAPBridgedPlugin, UITabBarDelegate {
    public let identifier = "NativeTabBarPlugin"
    public let jsName = "NativeTabBar"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isAvailable", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "select", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setHidden", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buildInfo", returnType: CAPPluginReturnPromise)
    ]

    private var tabBar: UITabBar?
    private var ids: [String] = []

    /// Liquid Glass tab bars exist from iOS 26; earlier systems keep the web tab bar.
    private var supported: Bool {
        if NativeTabBarPlugin.isFoldingPhone { return false }
        if #available(iOS 26.0, *) { return true }
        return false
    }

    /// iPhone Duo keeps its bars at the side of the closed screen, and a tab bar laid over the page like this one does not
    /// appear there: the learner had no tabs at all. The web app shows its own tab bar on it, closed and open.
    private static let isFoldingPhone: Bool = {
        var info = utsname()
        uname(&info)
        let machine = withUnsafeBytes(of: &info.machine) { raw in
            String(decoding: raw.prefix(while: { $0 != 0 }), as: UTF8.self)
        }
        let model = ProcessInfo.processInfo.environment["SIMULATOR_MODEL_IDENTIFIER"] ?? machine
        return model == "iPhone19,4"
    }()

    @objc func isAvailable(_ call: CAPPluginCall) {
        call.resolve(["available": supported])
    }

    /// Whether this is a TestFlight or debug build (the web app then turns its developer tools on). Asked by the page as a
    /// second check next to the document-start flag: the sandbox App Store receipt, and on iOS 16+ the app transaction's
    /// environment (Sandbox for TestFlight, Xcode for a debug install).
    @objc func buildInfo(_ call: CAPPluginCall) {
        if MainViewController.isStoreBuild {
            call.resolve(["testBuild": false, "source": "store"])
            return
        }
        if MainViewController.isTestBuild {
            call.resolve(["testBuild": true, "source": "receipt"])
            return
        }
        if #available(iOS 16.0, *) {
            Task {
                var testBuild = false
                var source = "appTransaction:none"
                if let result = try? await AppTransaction.shared {
                    let transaction: AppTransaction
                    switch result {
                    case .verified(let value): transaction = value
                    case .unverified(let value, _): transaction = value
                    }
                    testBuild = transaction.environment == .sandbox || transaction.environment == .xcode
                    source = "appTransaction:" + transaction.environment.rawValue
                }
                call.resolve(["testBuild": testBuild, "source": source])
            }
        } else {
            call.resolve(["testBuild": false, "source": "receipt"])
        }
    }

    @objc func show(_ call: CAPPluginCall) {
        guard supported else {
            call.resolve(["shown": false, "height": 0])
            return
        }
        let tabs = call.getArray("tabs", JSObject.self) ?? []
        let selected = call.getString("selected")
        let tint = call.getString("tint")
        DispatchQueue.main.async {
            guard let host = self.bridge?.viewController?.view else {
                call.reject("No host view")
                return
            }
            let bar: UITabBar
            if let existing = self.tabBar {
                bar = existing
            } else {
                bar = UITabBar()
                bar.translatesAutoresizingMaskIntoConstraints = false
                bar.delegate = self
                bar.overrideUserInterfaceStyle = .dark
                host.addSubview(bar)
                NSLayoutConstraint.activate([
                    bar.leadingAnchor.constraint(equalTo: host.leadingAnchor),
                    bar.trailingAnchor.constraint(equalTo: host.trailingAnchor),
                    bar.bottomAnchor.constraint(equalTo: host.bottomAnchor)
                ])
                self.tabBar = bar
            }
            var items: [UITabBarItem] = []
            var ids: [String] = []
            for (index, tab) in tabs.enumerated() {
                let id = (tab["id"] as? String) ?? String(index)
                let icon = (tab["icon"] as? String) ?? "circle"
                let selectedIcon = (tab["selectedIcon"] as? String) ?? icon
                let item = UITabBarItem(
                    title: tab["title"] as? String,
                    image: UIImage(systemName: icon),
                    selectedImage: UIImage(systemName: selectedIcon)
                )
                item.tag = index
                if let label = tab["label"] as? String, !label.isEmpty {
                    item.accessibilityLabel = label
                }
                items.append(item)
                ids.append(id)
            }
            self.ids = ids
            bar.setItems(items, animated: false)
            if let tint = tint, let color = NativeTabBarPlugin.color(hex: tint) {
                bar.tintColor = color
            }
            if let selected = selected, let index = ids.firstIndex(of: selected) {
                bar.selectedItem = items[index]
            }
            bar.isHidden = false
            bar.alpha = 1
            bar.isUserInteractionEnabled = true
            host.bringSubviewToFront(bar)
            host.layoutIfNeeded()
            // A bar that did not get its place at the bottom is taken away again; the web app then keeps its own.
            guard bar.frame.height >= 40, bar.frame.width >= host.bounds.width * 0.6, bar.frame.maxY <= host.bounds.maxY + 1 else {
                bar.removeFromSuperview()
                self.tabBar = nil
                call.resolve(["shown": false, "height": 0])
                return
            }
            call.resolve(["shown": true, "height": bar.frame.height])
        }
    }

    @objc func select(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        DispatchQueue.main.async {
            if let bar = self.tabBar, let index = self.ids.firstIndex(of: id), let items = bar.items, index < items.count {
                if bar.selectedItem !== items[index] {
                    bar.selectedItem = items[index]
                }
            }
            call.resolve()
        }
    }

    @objc func setHidden(_ call: CAPPluginCall) {
        let hidden = call.getBool("hidden") ?? false
        DispatchQueue.main.async {
            guard let bar = self.tabBar else {
                call.resolve()
                return
            }
            // Touches stop at once, not after the fade: a fading bar must not catch taps meant for the page under it.
            bar.isUserInteractionEnabled = !hidden
            // (A bar still fading out is not hidden yet: showing it again must bring it back, not return early.)
            if hidden == bar.isHidden && (hidden || bar.alpha == 1) {
                call.resolve()
                return
            }
            if hidden {
                UIView.animate(withDuration: 0.18, animations: { bar.alpha = 0 }, completion: { _ in
                    if bar.alpha == 0 { bar.isHidden = true }
                })
            } else {
                bar.isHidden = false
                bar.superview?.bringSubviewToFront(bar)
                UIView.animate(withDuration: 0.18) { bar.alpha = 1 }
            }
            call.resolve()
        }
    }

    public func tabBar(_ tabBar: UITabBar, didSelect item: UITabBarItem) {
        guard item.tag >= 0, item.tag < ids.count else { return }
        notifyListeners("tabSelected", data: ["id": ids[item.tag]])
    }

    private static func color(hex: String) -> UIColor? {
        var value = hex.trimmingCharacters(in: .whitespacesAndNewlines)
        if value.hasPrefix("#") { value.removeFirst() }
        guard value.count == 6, let rgb = UInt32(value, radix: 16) else { return nil }
        return UIColor(
            red: CGFloat((rgb >> 16) & 0xFF) / 255,
            green: CGFloat((rgb >> 8) & 0xFF) / 255,
            blue: CGFloat(rgb & 0xFF) / 255,
            alpha: 1
        )
    }
}

/// Files the web view cannot handle itself (it has no downloads):
///   share({ name, text })   -> {}           writes a small text file and opens the share sheet (Files, Mail, AirDrop)
///   saveBackup({ data })    -> {}           keeps one copy of the learner's progress in the app's own folder
///   loadBackup()            -> { data? }    the copy, used when iOS has cleared the web view's storage
@objc(FilesPlugin)
public class FilesPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FilesPlugin"
    public let jsName = "DeenFiles"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "share", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "saveBackup", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "loadBackup", returnType: CAPPluginReturnPromise)
    ]

    private var backupURL: URL? {
        let manager = FileManager.default
        guard let folder = try? manager.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true) else { return nil }
        return folder.appendingPathComponent("progress-backup.json")
    }

    @objc func saveBackup(_ call: CAPPluginCall) {
        guard let text = call.getString("data"), let url = backupURL else {
            call.reject("nothing to save")
            return
        }
        do {
            try Data(text.utf8).write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
            call.resolve()
        } catch {
            call.reject("save failed")
        }
    }

    @objc func loadBackup(_ call: CAPPluginCall) {
        guard let url = backupURL, let text = try? String(contentsOf: url, encoding: .utf8) else {
            call.resolve([:])
            return
        }
        call.resolve(["data": text])
    }

    @objc func share(_ call: CAPPluginCall) {
        guard let text = call.getString("text"), let name = call.getString("name"), !name.contains("/") else {
            call.reject("name and text are required")
            return
        }
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        do {
            try Data(text.utf8).write(to: url, options: .atomic)
        } catch {
            call.reject("write failed")
            return
        }
        DispatchQueue.main.async { [weak self] in
            guard let host = self?.bridge?.viewController else {
                call.reject("no view")
                return
            }
            let sheet = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            // iPad shows the sheet as a popover, which needs an anchor.
            sheet.popoverPresentationController?.sourceView = host.view
            sheet.popoverPresentationController?.sourceRect = CGRect(x: host.view.bounds.midX, y: host.view.bounds.midY, width: 1, height: 1)
            sheet.popoverPresentationController?.permittedArrowDirections = []
            sheet.completionWithItemsHandler = { _, _, _, _ in try? FileManager.default.removeItem(at: url) }
            host.present(sheet, animated: true) { call.resolve() }
        }
    }
}
