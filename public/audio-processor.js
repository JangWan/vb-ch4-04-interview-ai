/**
 * 오디오 처리 워크렛 (볼륨 계산 포함)
 */
class AudioProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];
    if (input && input[0]) {
      const inputData = input[0];
      
      // 1. 볼륨 계산 (RMS 방식)
      let sum = 0;
      for (let i = 0; i < inputData.length; i++) {
        sum += inputData[i] * inputData[i];
      }
      const rms = Math.sqrt(sum / inputData.length);
      const volume = Math.min(1, rms * 5); // 감도 조절 (RMS * 5)
      
      // 2. Float32 -> Int16 변환 (Gemini 요구사항)
      const pcm16 = new Int16Array(inputData.length);
      for (let i = 0; i < inputData.length; i++) {
        const s = Math.max(-1, Math.min(1, inputData[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
      }
      
      // 3. 데이터와 볼륨을 함께 전송
      this.port.postMessage({ pcm16, volume });
    }
    return true;
  }
}

registerProcessor('audio-processor', AudioProcessor);
