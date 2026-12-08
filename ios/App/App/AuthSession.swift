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
@objc(AuthSessionPlugin)
public class AuthSessionPlugin: CAPPlugin, CAPBridgedPlugin, ASWebAuthenticationPresentationContextProviding {
    public let identifier = "AuthSessionPlugin"
    public let jsName = "DeenAuth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "webAuth", returnType: CAPPluginReturnPromise)
    ]

    private var session: ASWebAuthenticationSession?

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
