/**
 * 마이크 입력을 캡처하여 Gemini Live API에 적합한 16kHz PCM 데이터로 변환하는 클래스입니다.
 * App.tsx의 AudioStreamer 인터페이스와 호환되도록 구성되었습니다.
 */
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

      // 음량 분석기 추가
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 256;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      await this.context.audioWorklet.addModule('/audio-processor.js');

      this.source = this.context.createMediaStreamSource(this.stream);
      this.source.connect(analyser); // analyser 연결

      this.workletNode = new AudioWorkletNode(this.context, 'audio-processor');

      this.workletNode.port.onmessage = (event) => {
        if (this.isMuted) return;

        // 음량 계산
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        this.onVolume(sum / dataArray.length / 128); // 0~1 정규화

        const pcm16 = event.data; 
        const buffer = pcm16.buffer;
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunkSize)));
        }
        
        this.onAudioData(btoa(binary));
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

/**
 * Gemini Live API로부터 받은 24kHz PCM 데이터를 재생하는 클래스입니다.
 * App.tsx의 AudioPlayer 인터페이스와 호환되도록 구성되었습니다.
 */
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
    
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    
    const pcm16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(pcm16.length);
    for (let i = 0; i < pcm16.length; i++) {
      float32[i] = pcm16[i] / 32768;
    }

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
