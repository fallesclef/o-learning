"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { QuizOption } from "@/generated/prisma/client";
import { CheckCircle2, XCircle } from "lucide-react";

export interface CheckpointData {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  explanation: string | null;
}

interface QuizModalProps {
  open: boolean;
  checkpoint: CheckpointData | null;
  onSubmit: (option: QuizOption) => Promise<{
    isCorrect: boolean;
    explanation: string | null;
    correctOption: QuizOption;
  } | { error: string }>;
  onContinue: () => void;
}

const options: { key: QuizOption; label: string }[] = [
  { key: "A", label: "optionA" },
  { key: "B", label: "optionB" },
  { key: "C", label: "optionC" },
  { key: "D", label: "optionD" },
];

export function QuizModal({
  open,
  checkpoint,
  onSubmit,
  onContinue,
}: QuizModalProps) {
  const [selected, setSelected] = useState<QuizOption | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{
    isCorrect: boolean;
    explanation: string | null;
    correctOption: QuizOption;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!selected || !checkpoint) return;
    setLoading(true);
    setError(null);
    const res = await onSubmit(selected);
    setLoading(false);
    if ("error" in res) {
      setError(res.error);
      return;
    }
    setResult(res);
    setSubmitted(true);
  };

  const handleContinue = () => {
    setSelected(null);
    setSubmitted(false);
    setResult(null);
    setError(null);
    onContinue();
  };

  if (!checkpoint) return null;

  return (
    <Dialog open={open} onOpenChange={() => {}} modal>
      <DialogContent className="sm:max-w-lg" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>互動測驗</DialogTitle>
          <DialogDescription>請回答以下問題後繼續觀看</DialogDescription>
        </DialogHeader>

        <p className="text-base font-medium text-slate-900">
          {checkpoint.question}
        </p>

        {!submitted ? (
          <div className="space-y-2">
            {options.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelected(key)}
                className={cn(
                  "w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors",
                  selected === key
                    ? "border-blue-600 bg-blue-50 text-blue-900"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                )}
              >
                <span className="mr-2 font-semibold">{key}.</span>
                {checkpoint[label as keyof CheckpointData] as string}
              </button>
            ))}
            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}
            <Button
              className="w-full"
              disabled={!selected || loading}
              onClick={handleSubmit}
            >
              {loading ? "送出中..." : "送出答案"}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={cn(
                "flex items-center gap-3 rounded-lg p-4",
                result?.isCorrect
                  ? "bg-green-50 text-green-800"
                  : "bg-red-50 text-red-800"
              )}
            >
              {result?.isCorrect ? (
                <CheckCircle2 className="h-6 w-6 shrink-0" />
              ) : (
                <XCircle className="h-6 w-6 shrink-0" />
              )}
              <div>
                <p className="font-semibold">
                  {result?.isCorrect ? "答對了！" : "答錯了"}
                </p>
                {!result?.isCorrect && result?.correctOption && (
                  <p className="mt-1 text-sm">
                    正確答案：{result.correctOption}
                  </p>
                )}
              </div>
            </div>
            {result?.explanation && (
              <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
                <p className="mb-1 font-medium">解析</p>
                <p>{result.explanation}</p>
              </div>
            )}
            <Button className="w-full" onClick={handleContinue}>
              繼續播放
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
