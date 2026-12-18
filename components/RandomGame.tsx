"use client";

import { useRouter } from "next/navigation";
import { ALL_SLUGS } from "../lib/slugs";

/** 뭘 할지 고민될 때: 아무 게임이나 열어 줘요 */
export default function RandomGame() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="site-random"
      onClick={() => {
        const here = window.location.pathname.slice(1);
        const pool = ALL_SLUGS.filter((s) => s !== here);
        router.push(`/${pool[Math.floor(Math.random() * pool.length)]}`);
      }}
      aria-label="아무 게임이나 하기"
    >
      🎲<span> 아무거나</span>
    </button>
  );
}
