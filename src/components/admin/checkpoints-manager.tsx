"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, Clock, Pencil, Plus, Trash2, Video } from "lucide-react";
import {
  createCheckpoint,
  updateCheckpoint,
  deleteCheckpoint,
} from "@/actions/admin";
import {
  AdminYouTubePreview,
  type AdminYouTubePreviewHandle,
} from "@/components/admin/admin-youtube-preview";

interface Checkpoint {
  id: string;
  pauseTimeSeconds: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: string;
  explanation: string | null;
}

interface CheckpointsManagerProps {
  lessonId: string;
  lessonTitle: string;
  courseId: string;
  youtubeVideoId: string;
  checkpoints: Checkpoint[];
}

function formatSecondLabel(seconds: number) {
  if (seconds < 60) return `第 ${seconds} 秒`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `第 ${m} 分鐘` : `第 ${m} 分 ${s} 秒`;
}

const emptyForm = {
  triggerAtSecond: 10,
  question: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctOption: "A",
  explanation: "",
};

export function CheckpointsManager({
  lessonId,
  lessonTitle,
  courseId,
  youtubeVideoId,
  checkpoints: initial,
}: CheckpointsManagerProps) {
  const [checkpoints, setCheckpoints] = useState(
    [...initial].sort((a, b) => a.pauseTimeSeconds - b.pauseTimeSeconds)
  );
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Checkpoint | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [previewSeekTo, setPreviewSeekTo] = useState<number | undefined>();
  const playerRef = useRef<AdminYouTubePreviewHandle | null>(null);

  const markerSeconds = checkpoints.map((c) => c.pauseTimeSeconds);

  const resetForm = (cp?: Checkpoint | null) => {
    if (cp) {
      setForm({
        triggerAtSecond: cp.pauseTimeSeconds,
        question: cp.question,
        optionA: cp.optionA,
        optionB: cp.optionB,
        optionC: cp.optionC,
        optionD: cp.optionD,
        correctOption: cp.correctOption,
        explanation: cp.explanation ?? "",
      });
      setPreviewSeekTo(cp.pauseTimeSeconds);
    } else {
      const t = playerRef.current?.getCurrentTime() ?? 10;
      setForm({ ...emptyForm, triggerAtSecond: t });
      setPreviewSeekTo(t);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.set("triggerAtSecond", String(form.triggerAtSecond));
    formData.set("question", form.question);
    formData.set("optionA", form.optionA);
    formData.set("optionB", form.optionB);
    formData.set("optionC", form.optionC);
    formData.set("optionD", form.optionD);
    formData.set("correctOption", form.correctOption);
    formData.set("explanation", form.explanation);

    const result = editing
      ? await updateCheckpoint(editing.id, lessonId, formData)
      : await createCheckpoint(lessonId, formData);

    setLoading(false);
    if (result && "error" in result && result.error) {
      setError(result.error);
      return;
    }

    window.location.reload();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("確定刪除此互動題目？")) return;
    await deleteCheckpoint(id, lessonId);
    setCheckpoints((prev) => prev.filter((c) => c.id !== id));
  };

  const openCreate = () => {
    setEditing(null);
    setError(null);
    resetForm(null);
    setOpen(true);
  };

  const openEdit = (cp: Checkpoint) => {
    setEditing(cp);
    setError(null);
    resetForm(cp);
    setOpen(true);
  };

  const jumpToCheckpoint = (seconds: number) => {
    setPreviewSeekTo(seconds);
    playerRef.current?.seekTo(seconds);
  };

  const handlePickSecond = (seconds: number) => {
    setForm((prev) => ({ ...prev, triggerAtSecond: seconds }));
    setPreviewSeekTo(seconds);
  };

  return (
    <div className="space-y-6">
      <LinkButton
        variant="ghost"
        size="sm"
        href={`/admin/courses/${courseId}/lessons`}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        返回影片列表
      </LinkButton>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">影片互動題目</h1>
          <p className="mt-1 text-slate-500">{lessonTitle}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          新增互動題目
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Video className="h-4 w-4" />
            影片預覽 — 播放到要出題的位置後，點「設為出題秒數」
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <AdminYouTubePreview
            videoId={youtubeVideoId}
            seekToSecond={previewSeekTo}
            markerSeconds={markerSeconds}
            onPickSecond={(sec) => {
              handlePickSecond(sec);
              if (!open) {
                setEditing(null);
                setError(null);
                setOpen(true);
              }
            }}
            onReady={(handle) => {
              playerRef.current = handle;
            }}
          />
          {markerSeconds.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <span className="text-xs text-slate-500 self-center">已設題目：</span>
              {checkpoints.map((cp) => (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => jumpToCheckpoint(cp.pauseTimeSeconds)}
                  className="rounded-full border px-2.5 py-0.5 text-xs font-mono text-slate-600 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                >
                  {formatSecondLabel(cp.pauseTimeSeconds)}
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-blue-100 bg-blue-50/50">
        <CardContent className="flex items-start gap-3 pt-6 text-sm text-blue-800">
          <Clock className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>建議流程：</strong>播放影片 → 到達要出題的畫面時暫停 →
            點「設為出題秒數」自動帶入秒數 → 填寫題目與四個選項 → 儲存。
            時間軸上的黃色標記代表已有題目的秒數。
          </p>
        </CardContent>
      </Card>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-28">出題時間</TableHead>
              <TableHead>題目</TableHead>
              <TableHead>四個選項</TableHead>
              <TableHead className="w-16">答案</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {checkpoints.map((cp) => (
              <TableRow key={cp.id}>
                <TableCell>
                  <button
                    type="button"
                    onClick={() => jumpToCheckpoint(cp.pauseTimeSeconds)}
                    className="cursor-pointer"
                  >
                    <Badge variant="secondary" className="font-mono hover:bg-slate-200">
                      {formatSecondLabel(cp.pauseTimeSeconds)}
                    </Badge>
                  </button>
                </TableCell>
                <TableCell className="max-w-[200px]">
                  <p className="line-clamp-2 text-sm font-medium">{cp.question}</p>
                </TableCell>
                <TableCell>
                  <div className="space-y-0.5 text-xs text-slate-600">
                    <p><span className="font-semibold">A.</span> {cp.optionA}</p>
                    <p><span className="font-semibold">B.</span> {cp.optionB}</p>
                    <p><span className="font-semibold">C.</span> {cp.optionC}</p>
                    <p><span className="font-semibold">D.</span> {cp.optionD}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge>{cp.correctOption}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(cp)}
                    >
                      <Pencil className="mr-1 h-4 w-4" />
                      編輯
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(cp.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {checkpoints.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center">
                  <p className="text-slate-500">尚無互動題目</p>
                  <Button variant="outline" size="sm" className="mt-3" onClick={openCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    新增第一題
                  </Button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[95vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? "編輯互動題目" : "新增互動題目"}
            </DialogTitle>
            <DialogDescription>
              左側播放影片並擷取秒數，右側填寫題目與答案
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-xs text-slate-500">影片預覽</Label>
              <AdminYouTubePreview
                videoId={youtubeVideoId}
                seekToSecond={previewSeekTo}
                markerSeconds={markerSeconds}
                onPickSecond={handlePickSecond}
                compact
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="triggerAtSecond">出題秒數</Label>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-slate-500">第</span>
                  <Input
                    id="triggerAtSecond"
                    type="number"
                    min={0}
                    step={1}
                    className="w-28 font-mono"
                    value={form.triggerAtSecond}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        triggerAtSecond: parseInt(e.target.value, 10) || 0,
                      }))
                    }
                    required
                  />
                  <span className="text-sm text-slate-500">秒時出題</span>
                </div>
                <p className="text-xs text-slate-400">
                  也可手動輸入，或從左側影片點「設為出題秒數」自動帶入
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="question">題目</Label>
                <Textarea
                  id="question"
                  placeholder="請輸入題目內容..."
                  value={form.question}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, question: e.target.value }))
                  }
                  rows={3}
                  required
                />
              </div>

              <div className="rounded-lg border bg-slate-50 p-4 space-y-3">
                <p className="text-sm font-medium text-slate-700">四個選擇題選項</p>
                {(["A", "B", "C", "D"] as const).map((opt) => (
                  <div key={opt} className="space-y-1">
                    <Label htmlFor={`option${opt}`} className="text-xs">
                      選項 {opt}
                    </Label>
                    <Input
                      id={`option${opt}`}
                      placeholder={`選項 ${opt} 的內容`}
                      value={form[`option${opt}`]}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          [`option${opt}`]: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="correctOption">正確答案</Label>
                <select
                  id="correctOption"
                  value={form.correctOption}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      correctOption: e.target.value,
                    }))
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                  required
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="explanation">解析（選填）</Label>
                <Textarea
                  id="explanation"
                  placeholder="答題後顯示給學員的解析說明..."
                  value={form.explanation}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      explanation: e.target.value,
                    }))
                  }
                  rows={2}
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "儲存中..." : "儲存題目"}
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
