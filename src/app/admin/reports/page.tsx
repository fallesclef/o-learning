import { getAllReports } from "@/lib/reports";
import { LinkButton } from "@/components/ui/link-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScoreBadge } from "@/components/admin/status-badge";
import { Badge } from "@/components/ui/badge";
import { Eye } from "lucide-react";

export default async function ReportsPage() {
  const reports = await getAllReports();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">成績評量總覽</h1>
        <p className="text-slate-500">所有學員的課程學習成效</p>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>學員</TableHead>
              <TableHead>課程</TableHead>
              <TableHead>題目總數</TableHead>
              <TableHead>已作答</TableHead>
              <TableHead>答對</TableHead>
              <TableHead>分數</TableHead>
              <TableHead>觀看進度</TableHead>
              <TableHead>完成</TableHead>
              <TableHead className="text-right">詳情</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((r) => (
              <TableRow key={`${r.userId}-${r.courseId}`}>
                <TableCell className="font-medium">{r.userName}</TableCell>
                <TableCell>{r.courseName}</TableCell>
                <TableCell>{r.totalQuestions}</TableCell>
                <TableCell>{r.answeredCount}</TableCell>
                <TableCell>{r.correctCount}</TableCell>
                <TableCell>
                  <ScoreBadge score={r.score} />
                </TableCell>
                <TableCell>{r.watchProgress}%</TableCell>
                <TableCell>
                  <Badge variant={r.isCompleted ? "default" : "secondary"}>
                    {r.isCompleted ? "已完成" : "進行中"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <LinkButton
                    variant="outline"
                    size="sm"
                    href={`/admin/reports/${r.courseId}`}
                  >
                    <Eye className="mr-1 h-4 w-4" />
                    課程報表
                  </LinkButton>
                </TableCell>
              </TableRow>
            ))}
            {reports.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-slate-500">
                  尚無學習紀錄
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
