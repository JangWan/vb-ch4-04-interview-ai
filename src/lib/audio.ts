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
      console.log("마이크 권한 요청 중...");
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log("마이크 권한 획득 성공.");
      
      this.context = new AudioContext({ sampleRate: 16000 });
      
      // 브라우저의 오디오 자동 재생 정책 대응
      if (this.context.state === 'suspended') {
        await this.context.resume();
      }
      console.log("AudioContext 상태:", this.context.state);

      // 음량 분석기 추가
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 256;
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      console.log("audio-processor.js 로드 중...");
      await this.context.audioWorklet.addModule('/audio-processor.js');
      console.log("audio-processor.js 로드 성공.");

      this.source = this.context.createMediaStreamSource(this.stream);
      this.workletNode = new AudioWorkletNode(this.context, 'audio-processor');

      // 메시지 처리 핸들러 설정
      this.workletNode.port.onmessage = (event) => {
        if (this.isMuted) return;

        // 음량 계산 (분석기는 그대로 유지)
        const pcm16 = event.data; 
        
        // 데이터 크기 로그 (디버깅)
        if (pcm16.length > 0) {
            // PCM 데이터를 btoa로 Base64 인코딩 전 직렬화
            const buffer = pcm16.buffer;
            const bytes = new Uint8Array(buffer);
            const base64 = btoa(String.fromCharCode(...bytes));
            
            this.onAudioData(base64);
        }
      };

      // 노드 연결
      this.source.connect(analyser); 
      this.source.connect(this.workletNode);
      this.workletNode.connect(this.context.destination);
      
      console.log("AudioStreamer 오디오 노드 연결 완료");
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
