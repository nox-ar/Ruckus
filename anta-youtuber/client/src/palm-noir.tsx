import { useEffect, useMemo, useRef } from "react";
import { PALM_NOIR_HTML } from "./palm-noir-html";

export interface PalmNoirResult {
  win: boolean;
  score: number;
  packages: number;
}

/**
 * «بلام نوير» — the playable mini-game inside «انت يوتيوبر».
 *
 * In "record" mode the player is filming a video about the game: a REC badge
 * shows while playing and finishing the mission hands the result back so it
 * can strengthen the video. In "free" mode it is just playing from the shop.
 * Exiting either way leaves without touching the channel.
 */
export function PalmNoirGame({
  coverSrc,
  gameName,
  enName,
  mode,
  onFinish,
  onExit,
}: {
  coverSrc: string;
  /** Name shown inside the game — بلام نوير, or تيربو سبرنت when played as the Turbo game. */
  gameName: string;
  /** English title shown inside the game, matching gameName. */
  enName: string;
  mode: "record" | "free";
  onFinish: (result: PalmNoirResult) => void;
  onExit: () => void;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const handlersRef = useRef({ onFinish, onExit });
  handlersRef.current = { onFinish, onExit };

  const srcDoc = useMemo(() => {
    const record = mode === "record";
    return PALM_NOIR_HTML.replaceAll("__COVER_SRC__", coverSrc)
      .replaceAll("بلام نوير", gameName)
      .replaceAll("PALM NOIR", enName)
      .replaceAll("__EXIT_LABEL__", record ? "إلغاء التصوير" : "رجوع")
      .replaceAll("__OVER_EXIT_LABEL__", record ? "احذف المقطع وارجع" : "العودة إلى الألعاب")
      .replaceAll("__FINISH_LABEL__", record ? "انتهى التصوير — اكتب العنوان" : "خلصت، رجّعني")
      .replaceAll(
        "__REC_BADGE_HTML__",
        record
          ? '<div class="rec-badge"><span class="rec-dot"></span> جاري تسجيل المقطع</div>'
          : "",
      )
      .replaceAll(
        "__RECORD_NOTE__",
        record ? " وانت تلعب، المقطع يتسجل لقناتك ونتيجتك تقوّي أداءه." : "",
      );
  }, [coverSrc, gameName, enName, mode]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== frameRef.current?.contentWindow) return;
      const data = event.data as
        | { type?: unknown; win?: unknown; score?: unknown; packages?: unknown }
        | null;
      if (!data || typeof data.type !== "string") return;
      if (data.type === "palm-noir:exit") {
        handlersRef.current.onExit();
      } else if (data.type === "palm-noir:finish") {
        const packages =
          typeof data.packages === "number" && Number.isFinite(data.packages)
            ? Math.max(0, Math.min(5, Math.round(data.packages)))
            : 0;
        const score =
          typeof data.score === "number" && Number.isFinite(data.score)
            ? Math.max(0, Math.round(data.score))
            : 0;
        handlersRef.current.onFinish({ win: packages >= 5, score, packages });
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`لعبة ${gameName}`}
      className="fixed inset-0 z-[60] flex flex-col bg-[#08040f] pb-safe pt-safe"
    >
      <iframe
        ref={frameRef}
        autoFocus
        title={`لعبة ${gameName}`}
        srcDoc={srcDoc}
        className="min-h-0 w-full flex-1 border-0"
      />
    </div>
  );
}
