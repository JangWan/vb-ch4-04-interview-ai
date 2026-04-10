/**
 * 오디오 처리 워크렛
 * 메인 스레드에서 받은 오디오 입력을 처리하여 전송합니다.
 */
class AudioProcessor extends AudioWorkletProcessor {
  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (input.length > 0) {
      // 첫 번째 채널의 데이터만 추출
      const inputData = input[0];
      // 데이터를 메인 스레드로 전송
      this.port.postMessage(inputData);
    }
    return true;
  }
}

registerProcessor('audio-processor', AudioProcessor);
