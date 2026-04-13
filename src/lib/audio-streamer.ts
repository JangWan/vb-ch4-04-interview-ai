import { int16ToBase64 } from "./audio-utils";

export class AudioStreamer {
  private context: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private onAudioData: (base64: string) => void;
  private onVolume: (volume: number) => void;
  public isMuted: boolean = false;

  constructor(onAudioData: (base64: string) => void, onVolume: (volume: number) => void) {
    this.onAudioData = onAudioData;
    this.onVolume = onVolume;
  }

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.context = new AudioContext({ sampleRate: 16000 });
      
      if (this.context.state === 'suspended') await this.context.resume();

      await this.context.audioWorklet.addModule('/audio-processor.js');

      this.source = this.context.createMediaStreamSource(this.stream);
      this.workletNode = new AudioWorkletNode(this.context, 'audio-processor');

      this.workletNode.port.onmessage = (event) => {
        if (this.isMuted) return;

        const { pcm16, volume } = event.data;
        this.onVolume(volume);
        
        if (pcm16.length > 0) {
            this.onAudioData(int16ToBase64(pcm16));
        }
      };

      this.source.connect(this.workletNode);
      this.workletNode.connect(this.context.destination);
    } catch (err) {
      console.error("AudioStreamer start failed:", err);
      throw err;
    }
  }

  stop() {
    if (this.workletNode) {
      this.workletNode.port.onmessage = null;
      this.workletNode.disconnect();
      this.workletNode = null;
    }
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    if (this.context) {
      this.context.close();
      this.context = null;
    }
  }
}
