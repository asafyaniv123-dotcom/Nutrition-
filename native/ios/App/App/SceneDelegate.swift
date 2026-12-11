import UIKit
import Capacitor
import Speech
import AVFoundation

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = AppBridgeViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

/* The app's own plugins, registered on the bridge. They live in this file rather than files of their
   own so the Xcode project needs no new entries. */
class AppBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(DictationPlugin())
    }
}

/* SPEAK INSTEAD OF TYPING (12 Dec). Apple's speech recogniser, on the phone whenever the language
   allows it (requiresOnDeviceRecognition), punctuated (addsPunctuation, iOS 16+). Nothing passes
   through our server. The page (dctStart in index.html) calls start({locale}), receives "result"
   events with the whole text so far, and an "end" event; stop() ends the audio and lets the last,
   punctuated words arrive. */
@objc(DictationPlugin)
public class DictationPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "DictationPlugin"
    public let jsName = "Dictation"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise)
    ]
    private let engine = AVAudioEngine()
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var task: SFSpeechRecognitionTask?
    private var running = false
    private var saved: (AVAudioSession.Category, AVAudioSession.Mode, AVAudioSession.CategoryOptions)?

    /* the reader's locale, or the nearest one Apple has for the same language (ar-EG -> ar-SA) */
    private func recognizer(_ id: String) -> SFSpeechRecognizer? {
        let norm = { (s: String) in s.replacingOccurrences(of: "_", with: "-").lowercased() }
        let all = SFSpeechRecognizer.supportedLocales()
        if let l = all.first(where: { norm($0.identifier) == norm(id) }) { return SFSpeechRecognizer(locale: l) }
        let lang = norm(id).split(separator: "-").first.map(String.init) ?? norm(id)
        if let l = all.filter({ norm($0.identifier).hasPrefix(lang + "-") || norm($0.identifier) == lang })
                      .sorted(by: { $0.identifier < $1.identifier }).first { return SFSpeechRecognizer(locale: l) }
        return nil
    }

    @objc func available(_ call: CAPPluginCall) {
        let r = recognizer(call.getString("locale") ?? "en-US")
        call.resolve(["available": r?.isAvailable ?? false, "onDevice": r?.supportsOnDeviceRecognition ?? false])
    }

    @objc func start(_ call: CAPPluginCall) {
        let loc = call.getString("locale") ?? "en-US"
        SFSpeechRecognizer.requestAuthorization { status in
            DispatchQueue.main.async {
                guard status == .authorized else { call.reject("Speech recognition was not allowed", "denied"); return }
                let go: (Bool) -> Void = { ok in
                    DispatchQueue.main.async {
                        guard ok else { call.reject("The microphone was not allowed", "denied"); return }
                        do { try self.begin(loc); call.resolve() }
                        catch { self.finish(); call.reject(error.localizedDescription, "unavailable") }
                    }
                }
                if #available(iOS 17.0, *) { AVAudioApplication.requestRecordPermission(completionHandler: go) }
                else { AVAudioSession.sharedInstance().requestRecordPermission(go) }
            }
        }
    }

    private func begin(_ loc: String) throws {
        finish()
        guard let rec = recognizer(loc), rec.isAvailable else {
            throw NSError(domain: "Dictation", code: 1, userInfo: [NSLocalizedDescriptionKey: "No recogniser for " + loc])
        }
        let session = AVAudioSession.sharedInstance()
        saved = (session.category, session.mode, session.categoryOptions)
        try session.setCategory(.record, mode: .measurement, options: .duckOthers)
        try session.setActive(true, options: .notifyOthersOnDeactivation)

        let req = SFSpeechAudioBufferRecognitionRequest()
        req.shouldReportPartialResults = true
        if #available(iOS 16.0, *) { req.addsPunctuation = true }
        if rec.supportsOnDeviceRecognition { req.requiresOnDeviceRecognition = true }
        request = req

        let input = engine.inputNode
        input.removeTap(onBus: 0)
        input.installTap(onBus: 0, bufferSize: 1024, format: input.outputFormat(forBus: 0)) { buffer, _ in
            req.append(buffer)
        }
        engine.prepare()
        try engine.start()
        running = true

        task = rec.recognitionTask(with: req) { [weak self] result, error in
            guard let self = self else { return }
            if let result = result {
                self.notifyListeners("result", data: ["text": result.bestTranscription.formattedString, "final": result.isFinal])
            }
            if error != nil || (result?.isFinal ?? false) {
                DispatchQueue.main.async {
                    self.finish()
                    self.notifyListeners("end", data: [:])
                }
            }
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.request?.endAudio()
            self.stopAudio()
            call.resolve()
        }
    }

    private func stopAudio() {
        if engine.isRunning { engine.stop() }
        engine.inputNode.removeTap(onBus: 0)
        if running, let s = saved {
            let session = AVAudioSession.sharedInstance()
            try? session.setActive(false, options: .notifyOthersOnDeactivation)
            try? session.setCategory(s.0, mode: s.1, options: s.2)
        }
        running = false
        saved = nil
    }

    private func finish() {
        stopAudio()
        task?.cancel()
        task = nil
        request = nil
    }
}
