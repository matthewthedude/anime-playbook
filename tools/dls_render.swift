// Offline player for note lists on the Mac's built-in General MIDI bank.
// usage: dls_render jobs.json   (start several processes for speed)
// jobs.json: {"sr":48000,"jobs":[{"out":"/abs/x.wav","len":5.0,"prog":56,"drum":false,"notes":[[t,dur,pitch,vel],...],"cc":[[t,num,val],...],"bend":[[t,semitones],...],"range":2}]}
// build: swiftc -O dls_render.swift -o dls_render
import AVFoundation
import AudioToolbox
import Foundation

struct Job: Decodable { let out: String; let len: Double; let prog: Int; let drum: Bool?; let notes: [[Double]]; let cc: [[Double]]?; let bend: [[Double]]?; let range: Double? }
struct Batch: Decodable { let sr: Double; let jobs: [Job] }
struct Ev { let f: Int; let ord: Int; let s: UInt8; let a: UInt8; let b: UInt8 }

func render(_ j: Job, sr: Double) throws {
  let engine = AVAudioEngine(), fmt = AVAudioFormat(standardFormatWithSampleRate: sr, channels: 2)!, block: AVAudioFrameCount = 512
  let d = AudioComponentDescription(componentType: kAudioUnitType_MusicDevice, componentSubType: kAudioUnitSubType_DLSSynth, componentManufacturer: kAudioUnitManufacturer_Apple, componentFlags: 0, componentFlagsMask: 0)
  let inst = AVAudioUnitMIDIInstrument(audioComponentDescription: d); try engine.enableManualRenderingMode(.offline, format: fmt, maximumFrameCount: block)
  engine.attach(inst); engine.connect(inst, to: engine.mainMixerNode, format: fmt); engine.mainMixerNode.outputVolume = 1; try engine.start()
  let u = inst.audioUnit; 
  let ch: UInt8 = (j.drum ?? false) ? 9 : 0; let send = { (s: UInt8, a: UInt8, b: UInt8, o: Int) in _ = MusicDeviceMIDIEvent(u, UInt32(s | ch), UInt32(a), UInt32(b), UInt32(o)) }
  send(0xB0, 0, 0, 0); send(0xB0, 32, 0, 0); send(0xC0, UInt8(j.prog & 127), 0, 0); send(0xB0, 91, 0, 0); send(0xB0, 93, 0, 0); send(0xB0, 7, 110, 0); send(0xB0, 11, 127, 0); send(0xB0, 10, 64, 0)
  let r = j.range ?? 2; send(0xB0, 101, 0, 0); send(0xB0, 100, 0, 0); send(0xB0, 6, UInt8(r), 0); send(0xB0, 38, 0, 0)
  var ev: [Ev] = []; let at = { (t: Double) in max(0, Int((t * sr).rounded())) }; let b7 = { (v: Double) in UInt8(max(0, min(127, v.rounded()))) }
  for n in j.notes { let f = at(n[0]); ev.append(Ev(f: f, ord: 2, s: 0x90, a: b7(n[2]), b: max(1, b7(n[3])))); ev.append(Ev(f: max(f + 64, at(n[0] + n[1])), ord: 0, s: 0x80, a: b7(n[2]), b: 0)) }
  for c in j.cc ?? [] { ev.append(Ev(f: at(c[0]), ord: 1, s: 0xB0, a: b7(c[1]), b: b7(c[2]))) }
  for c in j.bend ?? [] { let v = Int(max(0, min(16383, 8192 + c[1] / r * 8191))); ev.append(Ev(f: at(c[0]), ord: 1, s: 0xE0, a: UInt8(v & 127), b: UInt8(v >> 7))) }
  ev.sort { $0.f != $1.f ? $0.f < $1.f : $0.ord < $1.ord }
  let total = Int(j.len * sr), buf = AVAudioPCMBuffer(pcmFormat: engine.manualRenderingFormat, frameCapacity: block)!
  let file = try AVAudioFile(forWriting: URL(fileURLWithPath: j.out), settings: [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: sr, AVNumberOfChannelsKey: 2, AVLinearPCMBitDepthKey: 32, AVLinearPCMIsFloatKey: true, AVLinearPCMIsBigEndianKey: false], commonFormat: .pcmFormatFloat32, interleaved: false)
  var p = 0, i = 0
  while p < total { let n = min(Int(block), total - p); while i < ev.count && ev[i].f < p + n { let e = ev[i]; send(e.s, e.a, e.b, max(0, e.f - p)); i += 1 }
    let st = try engine.renderOffline(AVAudioFrameCount(n), to: buf); if st != .success { throw NSError(domain: "render", code: st.rawValue) }; try file.write(from: buf); p += n }
  engine.stop()
}
let batch = try JSONDecoder().decode(Batch.self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))); var failed = 0 // one thread per process: the engine is not safe to run on several threads
for j in batch.jobs { autoreleasepool { do { try render(j, sr: batch.sr) } catch { failed += 1; FileHandle.standardError.write("failed \(j.out): \(error)\n".data(using: .utf8)!) } } }
print("rendered \(batch.jobs.count - failed) of \(batch.jobs.count)"); exit(failed == 0 ? 0 : 1)
