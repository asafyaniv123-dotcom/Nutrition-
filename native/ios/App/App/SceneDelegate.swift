import UIKit
import Capacitor
import Speech
import AVFoundation
import HealthKit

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
        bridge?.registerPluginInstance(HealthPlugin())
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
    /* 21 Dec: the app crashed the moment the microphone was allowed (IMG_6532). begin() started with finish(), whose
       removeTap touched engine.inputNode while the session was still .ambient - an input node first made with no input keeps
       a 0 Hz, 0-channel format, and installTap with that format raises an Objective-C exception Swift cannot catch. So the
       engine is now made fresh for each dictation, only after the session can record, its format is checked before the tap
       (an unusable one is a rejected call - a message on screen, not a crash), and stopping touches the input node only
       when a tap was installed. */
    private var engine: AVAudioEngine?
    private var tapped = false
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var task: SFSpeechRecognitionTask?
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

        // made here, after the session can record - never earlier (see the note on `engine`)
        let eng = AVAudioEngine()
        engine = eng
        let input = eng.inputNode
        let format = input.outputFormat(forBus: 0)
        guard format.sampleRate > 0, format.channelCount > 0 else {
            throw NSError(domain: "Dictation", code: 2, userInfo: [NSLocalizedDescriptionKey: "No microphone input"])
        }
        input.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in
            req.append(buffer)
        }
        tapped = true
        eng.prepare()
        try eng.start()

        task = rec.recognitionTask(with: req) { [weak self] result, error in
            guard let self = self else { return }
            if let result = result {
                /* 25 Dec: the words too, so the page can join them with spaces - Hebrew arrived glued in formattedString */
                let segs = result.bestTranscription.segments.map { $0.substring }
                self.notifyListeners("result", data: ["text": result.bestTranscription.formattedString, "segs": segs, "final": result.isFinal])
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
        if let eng = engine {
            if eng.isRunning { eng.stop() }
            if tapped { eng.inputNode.removeTap(onBus: 0) }
        }
        engine = nil
        tapped = false
        if let s = saved {
            let session = AVAudioSession.sharedInstance()
            try? session.setActive(false, options: .notifyOthersOnDeactivation)
            try? session.setCategory(s.0, mode: s.1, options: s.2)
        }
        saved = nil
    }

    private func finish() {
        stopAudio()
        task?.cancel()
        task = nil
        request = nil
    }
}

/* RUNS AND STEPS FROM THE WATCH (2 Jan 2027). Reads Apple Health, where an Apple Watch, a Garmin and a Fitbit all leave
   their workouts, and writes nothing to it. The page (hkSync in index.html) calls connect() once, which is when Apple asks
   the person, and then read({from}) each time the app comes to the front. Apple never tells an app that reading was refused:
   a refusal and an empty Health look the same, so an empty answer is an answer, not an error. Android's Health Connect can
   stand behind the same three calls one day. */
@objc(HealthPlugin)
public class HealthPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "HealthPlugin"
    public let jsName = "Health"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "connect", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise)
    ]
    private let store = HKHealthStore()

    private static let steps = HKQuantityType.quantityType(forIdentifier: .stepCount)!
    private static let onFoot = HKQuantityType.quantityType(forIdentifier: .distanceWalkingRunning)!
    private static let onBike = HKQuantityType.quantityType(forIdentifier: .distanceCycling)!
    private static let inWater = HKQuantityType.quantityType(forIdentifier: .distanceSwimming)!

    /* the page's own words for a workout; any other kind is left where it is */
    private static func kind(_ t: HKWorkoutActivityType) -> String? {
        switch t {
        case .running: return "run"
        case .walking, .hiking: return "walk"
        case .cycling: return "cycle"
        case .swimming: return "swim"
        default: return nil
        }
    }
    private static func distance(_ k: String) -> HKQuantityType {
        return k == "cycle" ? onBike : k == "swim" ? inWater : onFoot
    }

    @objc func available(_ call: CAPPluginCall) {
        call.resolve(["available": HKHealthStore.isHealthDataAvailable()])
    }

    @objc func connect(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else { call.reject("No Health on this device", "unavailable"); return }
        let read: Set<HKObjectType> = [HKObjectType.workoutType(), HealthPlugin.steps, HealthPlugin.onFoot, HealthPlugin.onBike, HealthPlugin.inWater]
        DispatchQueue.main.async {
            self.store.requestAuthorization(toShare: nil, read: read) { ok, error in
                DispatchQueue.main.async {
                    if ok { call.resolve() } else { call.reject(error?.localizedDescription ?? "Not connected", "failed") }
                }
            }
        }
    }

    /* from: milliseconds. Answers {steps: {"2027-01-02": 8412}, workouts: [{id, kind, start, end, secs, dist, steps, source}]} */
    @objc func read(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else { call.reject("No Health on this device", "unavailable"); return }
        let now = Date()
        let from = Date(timeIntervalSince1970: (call.getDouble("from") ?? (now.timeIntervalSince1970 - 30 * 86400) * 1000) / 1000)
        // every answer is gathered on this one queue, so no two of them write at once
        let box = DispatchQueue(label: "olimei.health")
        let group = DispatchGroup()
        var days: [String: Int] = [:]
        var rows: [[String: Any]] = []
        var failed: Error?

        /* steps, by the app's day, which ends at 04:00. A statistics query, because it counts the phone and the watch
           in the same pocket once; adding the samples up would count them twice. */
        let cal = Calendar.current
        let anchor = cal.date(bySettingHour: 4, minute: 0, second: 0, of: from) ?? from
        let name = DateFormatter()
        name.calendar = Calendar(identifier: .gregorian)
        name.locale = Locale(identifier: "en_US_POSIX")
        name.dateFormat = "yyyy-MM-dd"
        group.enter()
        let sq = HKStatisticsCollectionQuery(quantityType: HealthPlugin.steps,
                                             quantitySamplePredicate: HKQuery.predicateForSamples(withStart: anchor, end: now, options: .strictStartDate),
                                             options: .cumulativeSum, anchorDate: anchor, intervalComponents: DateComponents(day: 1))
        sq.initialResultsHandler = { _, result, error in
            box.async {
                if let error = error { failed = error }
                result?.enumerateStatistics(from: anchor, to: now) { stat, _ in
                    let n = Int((stat.sumQuantity()?.doubleValue(for: .count()) ?? 0).rounded())
                    if n > 0 { days[name.string(from: stat.startDate)] = n }
                }
                group.leave()
            }
        }
        store.execute(sq)

        group.enter()
        let wq = HKSampleQuery(sampleType: HKObjectType.workoutType(),
                               predicate: HKQuery.predicateForSamples(withStart: from, end: now, options: .strictStartDate),
                               limit: HKObjectQueryNoLimit,
                               sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: true)]) { _, samples, error in
            box.async {
                if let error = error { failed = error }
                for w in (samples as? [HKWorkout]) ?? [] {
                    guard let k = HealthPlugin.kind(w.workoutActivityType) else { continue }
                    let type = HealthPlugin.distance(k)
                    var own = w.totalDistance?.doubleValue(for: .meter()) ?? 0
                    if own <= 0, #available(iOS 16.0, *) { own = w.statistics(for: type)?.sumQuantity()?.doubleValue(for: .meter()) ?? 0 }
                    group.enter()
                    self.sum(HealthPlugin.steps, .count(), w, k == "run" || k == "walk") { stepsInside in
                        // a watch that wrote a workout with no distance of its own: what was measured while it ran
                        self.sum(type, .meter(), w, own <= 0) { measured in
                            box.async {
                                rows.append(["id": w.uuid.uuidString, "kind": k,
                                             "start": w.startDate.timeIntervalSince1970 * 1000, "end": w.endDate.timeIntervalSince1970 * 1000,
                                             "secs": w.duration.rounded(), "dist": (own > 0 ? own : measured).rounded(),
                                             "steps": stepsInside.rounded(), "source": w.sourceRevision.source.name])
                                group.leave()
                            }
                        }
                    }
                }
                group.leave()
            }
        }
        store.execute(wq)

        group.notify(queue: box) {
            // Health is sealed while the phone is locked: that is a "not now", and the next opening asks again
            if let failed = failed, days.isEmpty, rows.isEmpty { call.reject(failed.localizedDescription, "unreadable"); return }
            rows.sort { ($0["end"] as? Double ?? 0) < ($1["end"] as? Double ?? 0) }
            call.resolve(["steps": days, "workouts": rows])
        }
    }

    private func sum(_ type: HKQuantityType, _ unit: HKUnit, _ w: HKWorkout, _ wanted: Bool, _ done: @escaping (Double) -> Void) {
        guard wanted else { done(0); return }
        let q = HKStatisticsQuery(quantityType: type,
                                  quantitySamplePredicate: HKQuery.predicateForSamples(withStart: w.startDate, end: w.endDate, options: .strictStartDate),
                                  options: .cumulativeSum) { _, stat, _ in
            done(stat?.sumQuantity()?.doubleValue(for: unit) ?? 0)
        }
        store.execute(q)
    }
}
