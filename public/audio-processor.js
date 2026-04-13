/**
 * 오디오 처리 워크렛
 */
class AudioProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];
    if (input && input[0]) {
      const inputData = input[0];
      
      // Float32 -> Int16 변환 (Gemini 요구사항)
      const pcm16 = new Int16Array(inputData.length);
      for (let i = 0; i < inputData.length; i++) {
        const s = Math.max(-1, Math.min(1, inputData[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
      }
      
      this.port.postMessage(pcm16);
    }
    return true;
  }
}

registerProcessor('audio-processor', AudioProcessor);
