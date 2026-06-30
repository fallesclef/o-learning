"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { YouTubePlayer, type YouTubePlayerHandle } from "./youtube-player";
import { QuizModal } from "./quiz-modal";
import { submitAnswer, updateLessonProgress } from "@/actions/student";
import type { QuizOption } from "@/generated/prisma/client";
import { LinkButton } from "@/components/ui/link-button";

export interface CheckpointWithTime {
  id: string;
  pauseTimeSeconds: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  explanation: string | null;
}

interface LessonViewerProps {
  lesson: {
    id: string;
    title: string;
    youtubeVideoId: string;
    courseId: string;
    course: { title: string };
  };
  checkpoints: CheckpointWithTime[];
  answeredIds: string[];
  initialProgress: number;
}

export function LessonViewer({
  lesson,
  checkpoints,
  answeredIds: initialAnsweredIds,
  initialProgress,
}: LessonViewerProps) {
  const playerRef = useRef<YouTubePlayerHandle | null>(null);
  const [answeredIds, setAnsweredIds] = useState<Set<string>>(
    new Set(initialAnsweredIds)
  );
  const [activeCheckpoint, setActiveCheckpoint] =
    useState<CheckpointWithTime | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);

  const sortedWithTime = [...checkpoints].sort(
    (a, b) => a.pauseTimeSeconds - b.pauseTimeSeconds
  );

  const enforceProgress = useCallback(
    (currentTime: number) => {
      const nextUnanswered = sortedWithTime.find(
        (cp) => !answeredIds.has(cp.id)
      );
      if (!nextUnanswered) return;

      if (currentTime >= nextUnanswered.pauseTimeSeconds) {
        playerRef.current?.pause();
        playerRef.current?.seekTo(nextUnanswered.pauseTimeSeconds);
        setActiveCheckpoint(nextUnanswered);
        setQuizOpen(true);
        return;
      }

      const skippedAhead = sortedWithTime.some(
        (cp) =>
          !answeredIds.has(cp.id) &&
          cp.pauseTimeSeconds > nextUnanswered.pauseTimeSeconds &&
          currentTime >= cp.pauseTimeSeconds
      );

      if (skippedAhead) {
        playerRef.current?.pause();
        playerRef.current?.seekTo(nextUnanswered.pauseTimeSeconds);
        setActiveCheckpoint(nextUnanswered);
        setQuizOpen(true);
      }
    },
    [sortedWithTime, answeredIds]
  );

  const handleTimeUpdate = useCallback(
    (time: number) => {
      if (quizOpen) return;
      enforceProgress(time);
      updateLessonProgress({
        lessonId: lesson.id,
        lastWatchedSecond: Math.floor(time),
      });
    },
    [quizOpen, enforceProgress, lesson.id]
  );

  const handleSubmit = async (option: QuizOption) => {
    if (!activeCheckpoint) return { error: "無測驗點" };
    const result = await submitAnswer({
      lessonId: lesson.id,
      checkpointId: activeCheckpoint.id,
      selectedOption: option,
    });
    if (!("error" in result)) {
      setAnsweredIds((prev) => new Set([...prev, activeCheckpoint.id]));
    }
    return result;
  };

  const handleContinue = () => {
    setQuizOpen(false);
    setActiveCheckpoint(null);
    playerRef.current?.play();
  };

  const handleEnded = () => {
    const allAnswered = sortedWithTime.every((cp) => answeredIds.has(cp.id));
    if (allAnswered) {
      updateLessonProgress({
        lessonId: lesson.id,
        lastWatchedSecond: Math.floor(
          playerRef.current?.getCurrentTime() ?? 0
        ),
        isCompleted: true,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <LinkButton
          variant="ghost"
          size="sm"
          href={`/student/courses/${lesson.courseId}`}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          返回課程
        </LinkButton>
        <div>
          <p className="text-sm text-slate-500">{lesson.course.title}</p>
          <h1 className="text-xl font-bold text-slate-900">{lesson.title}</h1>
        </div>
      </div>

      <YouTubePlayer
        videoId={lesson.youtubeVideoId}
        onReady={(handle) => {
          playerRef.current = handle;
          if (initialProgress > 0) {
            handle.seekTo(initialProgress);
          }
        }}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      <QuizModal
        open={quizOpen}
        checkpoint={activeCheckpoint}
        onSubmit={handleSubmit}
        onContinue={handleContinue}
      />
    </div>
  );
}
