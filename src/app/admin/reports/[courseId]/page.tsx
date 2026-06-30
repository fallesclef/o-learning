import { notFound } from "next/navigation";
import { getCourseDetailReport } from "@/lib/reports";
import { LinkButton } from "@/components/ui/link-button";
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
import { ScoreBadge } from "@/components/admin/status-badge";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";

export default async function CourseReportPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const data = await getCourseDetailReport(courseId);
  if (!data) notFound();

  const { course, totalQuestions, studentReports } = data;

  return (
    <div className="space-y-6">
      <LinkButton variant="ghost" size="sm" href="/admin/reports">
        <ArrowLeft className="mr-2 h-4 w-4" />
        返回總覽
      </LinkButton>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">{course.title}</h1>
        <p className="text-slate-500">
          課程成績報表 · 共 {totalQuestions} 題
        </p>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>學員</TableHead>
              <TableHead>完成率</TableHead>
              <TableHead>分數</TableHead>
              <TableHead>作答數</TableHead>
              <TableHead>狀態</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {studentReports.map((sr) => (
              <TableRow key={sr.userId}>
                <TableCell>
                  <div>
                    <p className="font-medium">{sr.userName}</p>
                    <p className="text-xs text-slate-500">{sr.userEmail}</p>
                  </div>
                </TableCell>
                <TableCell>{sr.completionRate}%</TableCell>
                <TableCell>
                  <ScoreBadge score={sr.score} />
                </TableCell>
                <TableCell>
                  {sr.answeredCount} / {totalQuestions}
                </TableCell>
                <TableCell>
                  <Badge variant={sr.isCompleted ? "default" : "secondary"}>
                    {sr.isCompleted ? "已完成" : "進行中"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {studentReports.map((sr) => (
        <Card key={sr.userId}>
          <CardHeader>
            <CardTitle className="text-base">
              {sr.userName} — 作答紀錄
            </CardTitle>
          </CardHeader>
          <CardContent>
            {sr.answers.length === 0 ? (
              <p className="text-sm text-slate-500">尚無作答紀錄</p>
            ) : (
              <div className="space-y-3">
                {sr.answers.map((a) => (
                  <div
                    key={a.checkpointId}
                    className="flex items-start gap-3 rounded-lg border p-3"
                  >
                    {a.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    )}
                    <div>
                      <p className="text-sm font-medium">{a.question}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        選擇：{a.selectedOption} ·{" "}
                        {new Date(a.answeredAt).toLocaleString("zh-TW")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
