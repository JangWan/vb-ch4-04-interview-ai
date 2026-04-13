import { base64ToFloat32 } from "./audio-utils";

export class AudioPlayer {
  private context: AudioContext | null = null;
  private nextTime: number = 0;

  init() {
    if (!this.context) {
      this.context = new AudioContext({ sampleRate: 24000 });
      this.nextTime = this.context.currentTime;
    }
  }

  playBase64(base64: string) {
    if (!this.context) return;
    
    const float32 = base64ToFloat32(base64);

    const buffer = this.context.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.context.destination);

    const currentTime = this.context.currentTime;
    if (this.nextTime < currentTime) {
      this.nextTime = currentTime;
    }
    source.start(this.nextTime);
    this.nextTime += buffer.duration;
  }

  stop() {
    if (this.context) {
      this.context.close();
      this.context = null;
    }
    this.nextTime = 0;
  }
  
  interrupt() {
    if (this.context) {
      this.context.close();
      this.context = new AudioContext({ sampleRate: 24000 });
      this.nextTime = this.context.currentTime;
    }
  }
}
