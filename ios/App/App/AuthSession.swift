import Foundation
import AuthenticationServices
import UIKit
import Capacitor

/// In-app sign-in with Google or Apple through Supabase, without leaving the app for the website.
/// The web app asks Supabase for the provider's sign-in URL (redirect: ilnura://auth-callback) and calls
///   webAuth({ url, scheme })  -> { url: "ilnura://auth-callback?code=..." }
/// which shows Apple's secure in-app sign-in sheet (ASWebAuthenticationSession). When the provider is done, the sheet
/// closes on the ilnura:// callback and the URL comes back to the web app, which exchanges the code for a session.
/// Cancelling the sheet rejects with code "cancelled". Nothing secret passes through here.
/// The confirmation and password-reset links in Supabase's emails also come back on ilnura://auth-callback (the URL
/// scheme is registered in Info.plist): such a link opens the app, and the URL is passed on as a "url" event (kept until
/// the page listens) and through pendingURL() for a cold start.
@objc(AuthSessionPlugin)
public class AuthSessionPlugin: CAPPlugin, CAPBridgedPlugin, ASWebAuthenticationPresentationContextProviding {
    public let identifier = "AuthSessionPlugin"
    public let jsName = "DeenAuth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "webAuth", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pendingURL", returnType: CAPPluginReturnPromise)
    ]

    private var session: ASWebAuthenticationSession?
    private var pending: String?
    private var observer: NSObjectProtocol?

    override public func load() {
        observer = NotificationCenter.default.addObserver(forName: .capacitorOpenURL, object: nil, queue: .main) { [weak self] note in
            var found: URL?
            if let info = note.object as? [String: Any] { found = info["url"] as? URL }
            else if let info = note.object as? [AnyHashable: Any] { found = info["url"] as? URL }
            else if let direct = note.object as? URL { found = direct }
            guard let self = self, let url = found, url.scheme == "ilnura" else { return }
            self.pending = url.absoluteString
            self.notifyListeners("url", data: ["url": url.absoluteString], retainUntilConsumed: true)
        }
    }

    deinit { if let observer = observer { NotificationCenter.default.removeObserver(observer) } }

    /// The last ilnura:// link that opened the app, once (cleared when read).
    @objc func pendingURL(_ call: CAPPluginCall) {
        let url = pending
        pending = nil
        call.resolve(url == nil ? [:] : ["url": url!])
    }

    @objc func webAuth(_ call: CAPPluginCall) {
        guard let raw = call.getString("url"), let url = URL(string: raw), url.scheme == "https" else {
            call.reject("A https sign-in URL is required", "bad_url")
            return
        }
        let scheme = call.getString("scheme") ?? "ilnura"
        DispatchQueue.main.async {
            self.session?.cancel()
            let session = ASWebAuthenticationSession(url: url, callbackURLScheme: scheme) { [weak self] callback, error in
                self?.session = nil
                if let callback = callback {
                    call.resolve(["url": callback.absoluteString])
                } else if let error = error as? ASWebAuthenticationSessionError, error.code == .canceledLogin {
                    call.reject("Sign-in was cancelled", "cancelled")
                } else {
                    call.reject(error?.localizedDescription ?? "Sign-in failed", "failed")
                }
            }
            session.presentationContextProvider = self
            // Keep the provider's own sign-in (Google account picker) between attempts.
            session.prefersEphemeralWebBrowserSession = false
            self.session = session
            if !session.start() {
                self.session = nil
                call.reject("Could not open the sign-in sheet", "failed")
            }
        }
    }

    public func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        return bridge?.viewController?.view.window ?? ASPresentationAnchor()
    }
}
