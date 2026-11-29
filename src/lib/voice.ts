export const BARGE_IN_MULTIPLIER = 4.2;

import {
  GREETING_EXACT,
  RESUME_KEYWORDS,
  STOP_KEYWORDS,
  getStrings,
  type LanguageCode,
} from '../data/strings';
import { callStt, callTts } from './api';
import { hasHeavyDigits } from './validators';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking' | 'paused';

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEventLike {
  readonly results: {
    readonly length: number;
    [index: number]: SpeechRecognitionResult;
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function downsampleTo16k(chunks: Float32Array[], inputSampleRate: number): Int16Array {
  let totalLength = 0;
  for (const c of chunks) totalLength += c.length;
  const merged = new Float32Array(totalLength);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }

  const targetRate = 16000;
  if (inputSampleRate === targetRate) {
    const out = new Int16Array(merged.length);
    for (let i = 0; i < merged.length; i++) {
      const s = Math.max(-1, Math.min(1, merged[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }

  const ratio = inputSampleRate / targetRate;
  const newLength = Math.max(1, Math.round(merged.length / ratio));
  const out = new Int16Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(merged.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j++) {
      sum += merged[j];
      count += 1;
    }
    const avg = count > 0 ? sum / count : merged[Math.min(start, merged.length - 1)] || 0;
    const clamped = Math.max(-1, Math.min(1, avg));
    out[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  return out;
}

function encodeWav16kMono(samples: Int16Array): Blob {
  const sampleRate = 16000;
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let pos = 44;
  for (let i = 0; i < samples.length; i++) {
    view.setInt16(pos, samples[i], true);
    pos += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export interface VoiceEngineCallbacks {
  getLanguage: () => LanguageCode | 'unknown';
  onStateChange: (state: VoiceState) => void;
  onBackupModeChange: (usingBackup: boolean) => void;
  onMicDenied: (denied: boolean) => void;
  onTranscript: (text: string, detectedLanguage?: string) => Promise<void>;
  onErrorToast: (message: string) => void;
  onFocusTextInput: () => void;
  onPauseRequestedByVoice: () => void;
  onResumeRequestedByVoice: () => void;
}

export class VoiceEngine {
  private callbacks: VoiceEngineCallbacks;
  private state: VoiceState = 'idle';
  private destroyed = false;

  private audioCtx: AudioContext | null = null;
  private micStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private scriptNode: ScriptProcessorNode | null = null;
  private muteGain: GainNode | null = null;

  private silenceTimerId: number | null = null;
  private silenceRepeats = 0;
  private consecutiveEmptyTranscripts = 0;
  private lastSpokenPrompt = '';

  // PCM ring buffer + VAD tracking
  private preRollChunks: Float32Array[] = [];
  private preRollSamples = 0;
  private capturedPcmChunks: Float32Array[] = [];
  private noiseFloor = 0.008;
  private onsetMs = 0;
  private silenceMs = 0;
  private recordingMs = 0;
  private peakCaptureRms = 0;
  private lastCaptureDurationMs = 0;
  private bargeInMs = 0;
  private listeningReadyAt = 0;
  private speakingStartedAt = 0;
  private isAudioPlaying = false;
  private isCapturing = false;

  // Playback queue
  private currentAudio: HTMLAudioElement | null = null;
  private audioQueueCancelled = false;
  private speakPromiseResolve: (() => void) | null = null;

  // Background resume listener only
  private resumeRec: SpeechRecognitionLike | null = null;
  private lastNetworkAlertAt = 0;

  constructor(callbacks: VoiceEngineCallbacks) {
    this.callbacks = callbacks;
  }

  public getState(): VoiceState {
    return this.state;
  }

  private setState(next: VoiceState) {
    if (this.destroyed) return;
    if (this.state === next) return;
    this.state = next;
    this.callbacks.onStateChange(next);
  }

  public async startSession(
    greetingText: string = GREETING_EXACT,
    greetingLang: LanguageCode = 'en-IN'
  ): Promise<boolean> {
    if (this.destroyed) return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      this.micStream = stream;
      this.callbacks.onMicDenied(false);
      this.callbacks.onBackupModeChange(false);

      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new Ctx();
      if (this.audioCtx.state === 'suspended') {
        await this.audioCtx.resume();
      }

      this.sourceNode = this.audioCtx.createMediaStreamSource(stream);
      this.scriptNode = this.audioCtx.createScriptProcessor(2048, 1, 1);
      this.muteGain = this.audioCtx.createGain();
      this.muteGain.gain.value = 0;

      this.scriptNode.onaudioprocess = (ev) => {
        if (this.destroyed) return;
        const input = ev.inputBuffer.getChannelData(0);
        const copy = new Float32Array(input.length);
        copy.set(input);
        this.processAudioFrame(copy, ev.inputBuffer.sampleRate);
      };

      this.sourceNode.connect(this.scriptNode);
      this.scriptNode.connect(this.muteGain);
      this.muteGain.connect(this.audioCtx.destination);

      await this.speak(greetingText, greetingLang, true, true);
      return true;
    } catch {
      this.callbacks.onMicDenied(true);
      const strings = getStrings(this.callbacks.getLanguage());
      this.callbacks.onErrorToast(strings.micDenied);
      this.speakWithBrowserSynthesis(strings.micDenied, greetingLang);
      this.setState('idle');
      return false;
    }
  }

  private processAudioFrame(frame: Float32Array, sampleRate: number) {
    const frameMs = (frame.length / sampleRate) * 1000;
    let sumSq = 0;
    for (let i = 0; i < frame.length; i++) {
      const v = frame[i];
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / frame.length);
    const threshold = Math.max(0.014, this.noiseFloor * 2.6);
    const now = Date.now();

    // Maintain 450ms pre-roll buffer while listening
    const maxPreRollSamples = Math.round(sampleRate * 0.45);
    this.preRollChunks.push(frame);
    this.preRollSamples += frame.length;
    while (this.preRollSamples > maxPreRollSamples && this.preRollChunks.length > 1) {
      const dropped = this.preRollChunks.shift();
      if (dropped) this.preRollSamples -= dropped.length;
    }

    // Barge-in ONLY while audio is actively playing (never during network fetch)
    if (this.state === 'speaking') {
      if (!this.isAudioPlaying || now - this.speakingStartedAt < 500) {
        this.bargeInMs = 0;
        return;
      }
      const bargeThreshold = Math.max(0.065, this.noiseFloor * BARGE_IN_MULTIPLIER);
      if (rms > bargeThreshold) {
        this.bargeInMs += frameMs;
        if (this.bargeInMs >= 400) {
          this.bargeInMs = 0;
          this.handleBargeIn(rms);
        }
      } else {
        this.bargeInMs = 0;
      }
      return;
    }

    if (this.state !== 'listening') {
      this.onsetMs = 0;
      return;
    }

    if (now < this.listeningReadyAt) {
      this.noiseFloor = Math.max(0.005, Math.min(0.035, this.noiseFloor * 0.9 + rms * 0.1));
      this.onsetMs = 0;
      return;
    }

    if (!this.isCapturing) {
      if (rms < threshold) {
        this.noiseFloor = Math.max(0.005, Math.min(0.035, this.noiseFloor * 0.96 + rms * 0.04));
        this.onsetMs = 0;
      } else {
        this.onsetMs += frameMs;
        if (this.onsetMs >= 130) {
          this.onsetMs = 0;
          this.beginCapture(rms);
        }
      }
    } else {
      this.capturedPcmChunks.push(frame);
      this.recordingMs += frameMs;
      if (rms > this.peakCaptureRms) {
        this.peakCaptureRms = rms;
      }

      if (this.recordingMs >= 18000) {
        this.finishCapture(sampleRate);
        return;
      }

      if (rms < threshold) {
        this.silenceMs += frameMs;
        // 1500ms trailing silence preserves natural pauses in multi-word phrases
        if (this.silenceMs >= 1500) {
          this.finishCapture(sampleRate);
        }
      } else {
        this.silenceMs = 0;
      }
    }
  }

  private handleBargeIn(initialRms: number) {
    this.stopCurrentPlayback();
    this.clearSilenceTimer();
    this.setState('listening');
    this.listeningReadyAt = 0;
    this.beginCapture(initialRms);
  }

  private beginCapture(initialRms = 0.02) {
    if (this.isCapturing || this.destroyed) return;
    this.clearSilenceTimer();
    this.isCapturing = true;
    this.silenceMs = 0;
    this.recordingMs = 0;
    this.peakCaptureRms = initialRms;
    this.capturedPcmChunks = [...this.preRollChunks];
  }

  private finishCapture(sampleRate: number) {
    if (!this.isCapturing) return;
    const duration = this.recordingMs;
    const peak = this.peakCaptureRms;
    const chunks = this.capturedPcmChunks;
    this.isCapturing = false;
    this.capturedPcmChunks = [];

    if (this.destroyed || this.state === 'paused' || this.state !== 'listening') {
      return;
    }

    const minSpeechPeak = Math.max(0.015, this.noiseFloor * 2.2);
    if (duration < 350 || peak < minSpeechPeak || chunks.length === 0) {
      this.armSilenceTimer();
      return;
    }

    this.lastCaptureDurationMs = duration;
    const pcm16 = downsampleTo16k(chunks, sampleRate);
    const wavBlob = encodeWav16kMono(pcm16);
    void this.processAudioBlob(wavBlob);
  }

  private cancelCapture() {
    this.isCapturing = false;
    this.capturedPcmChunks = [];
    this.onsetMs = 0;
    this.silenceMs = 0;
    this.recordingMs = 0;
  }

  private async processAudioBlob(blob: Blob) {
    if (this.destroyed || this.state === 'paused') return;
    this.setState('processing');
    const lang = this.callbacks.getLanguage();
    const strings = getStrings(lang);

    try {
      const result = await callStt(blob, lang, () => {
        this.notifyNetworkRetry(lang);
      });
      this.callbacks.onBackupModeChange(false);

      if (this.destroyed || (this.state as VoiceState) === 'paused') return;
      const transcript = (result.transcript || '').trim();
      await this.handleRecognizedTranscript(transcript, result.language_code);
    } catch (err) {
      if (this.destroyed || (this.state as VoiceState) === 'paused') return;
      const msg =
        err instanceof Error && err.message && !err.message.startsWith('Network')
          ? err.message
          : strings.networkError;
      this.callbacks.onErrorToast(msg);
      this.enterListening(false);
    }
  }

  private async handleRecognizedTranscript(transcript: string, detectedLanguage?: string) {
    const lang = this.callbacks.getLanguage();
    const effectiveLang = lang === 'unknown' ? 'en-IN' : lang;
    const strings = getStrings(lang);

    if (!transcript || transcript.length < 2) {
      this.consecutiveEmptyTranscripts += 1;
      if (this.lastCaptureDurationMs < 2000 || this.consecutiveEmptyTranscripts > 1) {
        this.enterListening(false);
        return;
      }
      await this.speak(strings.pleaseRepeat, effectiveLang, false, true);
      return;
    }

    this.consecutiveEmptyTranscripts = 0;

    const lower = transcript.toLowerCase();
    if (STOP_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()))) {
      this.callbacks.onPauseRequestedByVoice();
      await this.pauseListening(true);
      return;
    }

    if (!hasHeavyDigits(transcript)) {
      // Safe no-op check
    }

    this.silenceRepeats = 0;
    await this.callbacks.onTranscript(transcript, detectedLanguage);
  }

  public async speak(
    text: string,
    languageCode?: LanguageCode,
    rememberAsQuestion = true,
    enterListeningAfter = true
  ): Promise<void> {
    if (this.destroyed || !text.trim()) return;

    this.stopCurrentPlayback();
    this.cancelCapture();
    this.clearSilenceTimer();

    const lang =
      languageCode ||
      (this.callbacks.getLanguage() === 'unknown'
        ? 'en-IN'
        : (this.callbacks.getLanguage() as LanguageCode));
    if (rememberAsQuestion) {
      this.lastSpokenPrompt = text;
    }

    this.setState('speaking');
    this.isAudioPlaying = false;
    this.audioQueueCancelled = false;

    try {
      const { audios } = await callTts(text, lang, () => {
        this.notifyNetworkRetry(lang);
      });
      this.callbacks.onBackupModeChange(false);

      if (!this.audioQueueCancelled && !this.destroyed && audios.length > 0) {
        this.isAudioPlaying = true;
        this.speakingStartedAt = Date.now();
        await this.playAudioQueue(audios);
      } else if (!this.audioQueueCancelled && !this.destroyed) {
        this.isAudioPlaying = true;
        this.speakingStartedAt = Date.now();
        await this.speakWithBrowserSynthesis(text, lang);
      }
    } catch {
      if (!this.audioQueueCancelled && !this.destroyed) {
        this.isAudioPlaying = true;
        this.speakingStartedAt = Date.now();
        await this.speakWithBrowserSynthesis(text, lang);
      }
    }

    this.isAudioPlaying = false;

    if (this.destroyed || this.state === 'paused') return;

    if (enterListeningAfter && this.state === 'speaking') {
      this.enterListening(true);
    }
  }

  public enterListening(withBeep = true) {
    if (this.destroyed || this.state === 'paused') return;
    if (withBeep) {
      this.playStartBeep();
    }
    this.listeningReadyAt = Date.now() + (withBeep ? 320 : 120);
    this.onsetMs = 0;
    this.setState('listening');
    this.armSilenceTimer();
  }

  public setProcessing() {
    if (this.destroyed) return;
    this.clearSilenceTimer();
    this.cancelCapture();
    this.setState('processing');
  }

  private playAudioQueue(base64Audios: string[]): Promise<void> {
    return new Promise((resolve) => {
      this.speakPromiseResolve = resolve;
      let index = 0;

      const finish = () => {
        this.currentAudio = null;
        this.speakPromiseResolve = null;
        resolve();
      };

      const playNext = () => {
        if (this.destroyed || this.audioQueueCancelled || index >= base64Audios.length) {
          finish();
          return;
        }
        const audio = new Audio(`data:audio/wav;base64,${base64Audios[index]}`);
        this.currentAudio = audio;
        index += 1;

        audio.onended = () => {
          playNext();
        };
        audio.onerror = () => {
          playNext();
        };
        audio.play().catch(() => {
          playNext();
        });
      };

      playNext();
    });
  }

  private speakWithBrowserSynthesis(text: string, lang: LanguageCode): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      // Safety timeout so browser synthesis never hangs the voice loop if voice pack is missing
      const safetyId = window.setTimeout(done, Math.min(12000, Math.max(2500, text.length * 90)));
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang;
        const voices = window.speechSynthesis.getVoices();
        const prefix = lang.split('-')[0];
        const match =
          voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
        if (match) utter.voice = match;

        utter.onend = () => {
          window.clearTimeout(safetyId);
          done();
        };
        utter.onerror = () => {
          window.clearTimeout(safetyId);
          done();
        };
        this.speakPromiseResolve = () => {
          window.clearTimeout(safetyId);
          done();
        };
        window.speechSynthesis.speak(utter);
      } catch {
        window.clearTimeout(safetyId);
        done();
      }
    });
  }

  private stopCurrentPlayback() {
    this.audioQueueCancelled = true;
    this.isAudioPlaying = false;
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.src = '';
      } catch {
        // ignore
      }
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.speakPromiseResolve) {
      const fn = this.speakPromiseResolve;
      this.speakPromiseResolve = null;
      fn();
    }
  }

  private playStartBeep() {
    if (!this.audioCtx || this.audioCtx.state !== 'running') return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.035, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.085);
    } catch {
      // ignore
    }
  }

  private armSilenceTimer() {
    this.clearSilenceTimer();
    if (this.destroyed || this.state !== 'listening') return;

    this.silenceTimerId = window.setTimeout(async () => {
      if (this.destroyed || this.state !== 'listening' || this.isCapturing) return;

      if (this.silenceRepeats === 0 && this.lastSpokenPrompt) {
        this.silenceRepeats = 1;
        const lang = this.callbacks.getLanguage();
        const effectiveLang = lang === 'unknown' ? 'en-IN' : lang;
        await this.speak(this.lastSpokenPrompt, effectiveLang, false, true);
      }
    }, 25000);
  }

  private clearSilenceTimer() {
    if (this.silenceTimerId !== null) {
      window.clearTimeout(this.silenceTimerId);
      this.silenceTimerId = null;
    }
  }

  public async pauseListening(announce = true) {
    if (this.destroyed) return;
    this.stopCurrentPlayback();
    this.cancelCapture();
    this.clearSilenceTimer();
    this.setState('paused');

    const lang = this.callbacks.getLanguage();
    const effectiveLang = lang === 'unknown' ? 'en-IN' : lang;
    const strings = getStrings(lang);

    if (announce) {
      this.audioQueueCancelled = false;
      try {
        const { audios } = await callTts(strings.listeningPaused, effectiveLang);
        if (audios.length > 0 && this.state === 'paused') {
          await this.playAudioQueue(audios);
        } else {
          await this.speakWithBrowserSynthesis(strings.listeningPaused, effectiveLang);
        }
      } catch {
        await this.speakWithBrowserSynthesis(strings.listeningPaused, effectiveLang);
      }
    }

    if (this.state === 'paused' && !this.destroyed) {
      this.startResumePhraseListener();
    }
  }

  public async resumeListening() {
    if (this.destroyed) return;
    this.stopResumePhraseListener();
    const lang = this.callbacks.getLanguage();
    const effectiveLang = lang === 'unknown' ? 'en-IN' : lang;
    const strings = getStrings(lang);
    this.silenceRepeats = 0;
    await this.speak(strings.resumingListening, effectiveLang, true, true);
  }

  private startResumePhraseListener() {
    this.stopResumePhraseListener();
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || this.destroyed || this.state !== 'paused') return;

    try {
      const rec = new Ctor();
      const lang = this.callbacks.getLanguage();
      rec.lang = lang === 'unknown' ? 'en-IN' : lang;
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        for (let i = 0; i < ev.results.length; i++) {
          const txt = (ev.results[i][0]?.transcript || '').toLowerCase();
          if (RESUME_KEYWORDS.some((kw) => txt.includes(kw.toLowerCase()))) {
            this.callbacks.onResumeRequestedByVoice();
            void this.resumeListening();
            return;
          }
        }
      };
      rec.onend = () => {
        if (this.state === 'paused' && !this.destroyed && this.resumeRec === rec) {
          window.setTimeout(() => {
            if (this.state === 'paused' && !this.destroyed && this.resumeRec === rec) {
              try {
                rec.start();
              } catch {
                // ignore
              }
            }
          }, 800);
        }
      };
      rec.onerror = () => {
        // ignore
      };
      this.resumeRec = rec;
      rec.start();
    } catch {
      this.resumeRec = null;
    }
  }

  private stopResumePhraseListener() {
    if (this.resumeRec) {
      const r = this.resumeRec;
      this.resumeRec = null;
      try {
        r.onend = null;
        r.abort();
      } catch {
        // ignore
      }
    }
  }

  private notifyNetworkRetry(lang: LanguageCode | 'unknown') {
    const now = Date.now();
    if (now - this.lastNetworkAlertAt < 8000) return;
    this.lastNetworkAlertAt = now;
    const strings = getStrings(lang);
    this.callbacks.onErrorToast(strings.networkError);
  }

  public destroy() {
    this.destroyed = true;
    this.clearSilenceTimer();
    this.stopCurrentPlayback();
    this.cancelCapture();
    this.stopResumePhraseListener();

    try {
      this.scriptNode?.disconnect();
      this.sourceNode?.disconnect();
      this.muteGain?.disconnect();
    } catch {
      // ignore
    }
    this.scriptNode = null;
    this.sourceNode = null;
    this.muteGain = null;

    if (this.micStream) {
      for (const track of this.micStream.getTracks()) {
        track.stop();
      }
      this.micStream = null;
    }
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}
