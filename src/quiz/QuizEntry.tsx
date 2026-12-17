"use client";

import { useCallback } from "react";
import QuizGame from "./QuizGame";

/** 퀴즈 데이터는 문제를 풀 때만 따로 내려받아요(코드 분할). */
export default function QuizEntry({ slug, name }: { slug: string; name: string }) {
  const load = useCallback(() => import("./build").then((m) => m.buildSet(slug)), [slug]);
  return <QuizGame slug={slug} name={name} load={load} />;
}
