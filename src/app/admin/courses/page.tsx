import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/admin/status-badge";
import { Plus, Pencil, Film, Trash2 } from "lucide-react";
import { deleteCourse } from "@/actions/admin";

export default async function CoursesPage() {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { lessons: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">課程管理</h1>
          <p className="text-slate-500">管理所有線上課程</p>
        </div>
        <LinkButton href="/admin/courses/new">
          <Plus className="mr-2 h-4 w-4" />
          新增課程
        </LinkButton>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>課程名稱</TableHead>
              <TableHead>狀態</TableHead>
              <TableHead>影片數</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.map((course) => (
              <TableRow key={course.id}>
                <TableCell className="font-medium">{course.title}</TableCell>
                <TableCell>
                  <StatusBadge status={course.status} />
                </TableCell>
                <TableCell>{course._count.lessons}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <LinkButton
                      variant="outline"
                      size="sm"
                      href={`/admin/courses/${course.id}/lessons`}
                    >
                      <Film className="mr-1 h-4 w-4" />
                      影片
                    </LinkButton>
                    <LinkButton
                      variant="outline"
                      size="sm"
                      href={`/admin/courses/${course.id}/edit`}
                    >
                      <Pencil className="mr-1 h-4 w-4" />
                      編輯
                    </LinkButton>
                    <form action={deleteCourse.bind(null, course.id)}>
                      <Button variant="destructive" size="sm" type="submit">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {courses.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-slate-500">
                  尚無課程
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
