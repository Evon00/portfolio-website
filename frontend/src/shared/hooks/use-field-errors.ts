"use client";

import { useState } from "react";

/**
 * 입력 칸별 오류 문구. 저장할 때 setErrors로 한꺼번에 채우고, 칸을 고치면 clearErrors로 그 칸 문구만 지운다
 * (다시 저장할 때 새로 검사한다).
 */
export function useFieldErrors<K extends string>() {
  const [errors, setErrors] = useState<Partial<Record<K, string>>>({});
  const clearErrors = (keys: K[]) =>
    setErrors((current) => {
      if (!keys.some((key) => current[key])) return current;
      const next = { ...current };
      for (const key of keys) delete next[key];
      return next;
    });
  return { errors, setErrors, clearErrors };
}
