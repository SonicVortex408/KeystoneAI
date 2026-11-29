"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { CHECK_BY_SKILL } from "@/lib/assessments";
import { skillLabel } from "@/lib/skills";
import { useStore } from "@/lib/store";
import { Button, cx } from "./ui";

/** A short skill check in a modal. Passing = every answer right on the first try. */
export function SkillCheck({ skillId, onClose }: { skillId: string | null; onClose(): void }) {
  const check = skillId ? CHECK_BY_SKILL[skillId] : null;
  const add = useStore((s) => s.addEvidence);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [firstTry, setFirstTry] = useState<boolean[]>([]);

  const close = () => {
    setI(0);
    setPicked(null);
    setFirstTry([]);
    onClose();
  };

  const q = check?.questions[i];
  const finished = check && firstTry.length === check.questions.length && picked !== null && i === check.questions.length - 1;
  const correct = firstTry.filter(Boolean).length;

  function choose(k: number) {
    if (picked !== null || !q) return;
    setPicked(k);
    const nextFirst = [...firstTry, k === q.answer];
    setFirstTry(nextFirst);
    if (check && nextFirst.length === check.questions.length) {
      const score = nextFirst.filter(Boolean).length;
      if (score === check.questions.length)
        add([{ id: `check:${check.skillId}`, skillId: check.skillId, source: "assessment", strength: 2, label: `Passed ${skillLabel(check.skillId)} check`, detail: `${score} of ${check.questions.length} correct first try.`, at: new Date().toISOString() }]);
    }
  }

  return (
    <AnimatePresence>
      {check && q && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-navy-deep/70 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="card w-full max-w-xl !bg-surface p-7" initial={{ y: 24, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 16, opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <div className="eyebrow mb-1">Skill check</div>
                <div className="font-[family-name:var(--font-display)] text-xl font-semibold">{skillLabel(check.skillId)}</div>
              </div>
              <button onClick={close} className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted hover:text-ink" aria-label="Close"><X size={15} /></button>
            </div>
            <div className="mb-5 flex gap-1.5">
              {check.questions.map((_, k) => (
                <span key={k} className={cx("h-1 flex-1 rounded-full", k < firstTry.length ? (firstTry[k] ? "bg-electric" : "bg-warn") : k === i ? "bg-ice/40" : "bg-white/[0.07]")} />
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
                <p className="mb-4 leading-relaxed">{q.q}</p>
                <div className="space-y-2">
                  {q.options.map((o, k) => {
                    const state = picked === null ? "idle" : k === q.answer ? "right" : k === picked ? "wrong" : "idle";
                    return (
                      <button key={k} onClick={() => choose(k)} className={cx("flex w-full items-center gap-3 rounded-[10px] border px-4 py-3 text-left text-sm transition-colors", state === "right" ? "border-good/50 bg-good/10" : state === "wrong" ? "border-warn/50 bg-warn/10" : "border-line hover:border-line-strong", picked !== null && "cursor-default")}>
                        <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line text-[11px] text-muted">{"ABCD"[k]}</span>
                        <span className="flex-1">{o}</span>
                        {state === "right" && <Check size={16} className="text-good" />}
                      </button>
                    );
                  })}
                </div>
                {picked !== null && <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-sm text-muted">{q.why}</motion.p>}
              </motion.div>
            </AnimatePresence>
            <div className="mt-6 flex items-center justify-between">
              <span className="num text-xs text-dim">{i + 1} / {check.questions.length}</span>
              {finished ? (
                <div className="flex items-center gap-3">
                  <span className={cx("text-sm", correct === check.questions.length ? "text-good" : "text-warn")}>{correct === check.questions.length ? "Passed — evidence recorded." : `${correct}/${check.questions.length} first try. Review and retry later.`}</span>
                  <Button onClick={close}>Done</Button>
                </div>
              ) : (
                <Button disabled={picked === null} onClick={() => { setI(i + 1); setPicked(null); }}>Next</Button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
