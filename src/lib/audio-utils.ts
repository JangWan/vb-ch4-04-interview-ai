/**
 * Base64 문자열을 Int16Array로 변환
 */
export function base64ToInt16(base64: string): Int16Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Int16Array(bytes.buffer);
}

/**
 * Base64 문자열을 Web Audio API용 Float32Array로 직접 변환
 */
export function base64ToFloat32(base64: string): Float32Array {
  const pcm16 = base64ToInt16(base64);
  const float32 = new Float32Array(pcm16.length);
  for (let i = 0; i < pcm16.length; i++) {
    float32[i] = pcm16[i] / 32768;
  }
  return float32;
}

/**
 * Int16Array를 Float32Array(Web Audio API용)로 변환
 */
export function int16ToFloat32(pcm16: Int16Array): Float32Array {
  const float32 = new Float32Array(pcm16.length);
  for (let i = 0; i < pcm16.length; i++) {
    float32[i] = pcm16[i] / 32768;
  }
  return float32;
}

/**
 * Int16Array를 Base64 문자열로 변환
 */
export function int16ToBase64(pcm16: Int16Array): string {
  const buffer = pcm16.buffer;
  const bytes = new Uint8Array(buffer);
  return btoa(String.fromCharCode(...bytes));
}
