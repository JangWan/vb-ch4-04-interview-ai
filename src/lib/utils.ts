import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Tailwind 클래스를 안전하게 병합하는 유틸리티 함수입니다.
 * 중복된 클래스를 제거하고 동적인 스타일 적용을 도와줍니다.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
