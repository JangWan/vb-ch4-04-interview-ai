/**
 * 마이크 입력을 캡처하여 Gemini Live API에 적합한 16kHz PCM 데이터로 변환하는 클래스입니다.
 * AudioWorklet을 사용하여 메인 스레드 차단 없이 효율적으로 오디오를 처리합니다.
 */
export class AudioRecorder {
  private context: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private onAudioData: (base64: string) => void;
  public isMuted: boolean = false; // AI 발화 시 사용자 입력을 차단하기 위한 플래그

  constructor(onAudioData: (base64: string) => void) {
    this.onAudioData = onAudioData;
  }

  /**
   * 마이크 권한을 얻고 AudioWorklet을 시작합니다.
   */
  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.context = new AudioContext({ sampleRate: 16000 });

      // 1. AudioWorklet 프로세서 로드 (public/audio-processor.js)
      await this.context.audioWorklet.addModule('/audio-processor.js');

      this.source = this.context.createMediaStreamSource(this.stream);
      
      // 2. AudioWorkletNode 생성
      this.workletNode = new AudioWorkletNode(this.context, 'audio-processor');

      // 3. 워크렛으로부터 변환된 PCM 데이터 수신
      this.workletNode.port.onmessage = (event) => {
        // AI가 말하고 있거나 음소거 상태이면 데이터를 보내지 않음
        if (this.isMuted) return;

        const pcm16 = event.data; // Int16Array 수신
        
        // 바이너리 데이터를 Base64로 인코딩하여 콜백 실행
        const buffer = pcm16.buffer;
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunkSize)));
        }
        
        this.onAudioData(btoa(binary));
      };

      // 노드 연결
      this.source.connect(this.workletNode);
      this.workletNode.connect(this.context.destination);

    } catch (err) {
      console.error("마이크 시작 실패:", err);
      throw err;
    }
  }

  /**
   * 마이크 및 오디오 컨텍스트 리소스를 해제합니다.
   */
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

  /**
   * 현재 입력 볼륨(감도)을 0~1 사이 값으로 반환합니다. (시각화용)
   */
  getVolume(): number {
    return 0;
  }
}
