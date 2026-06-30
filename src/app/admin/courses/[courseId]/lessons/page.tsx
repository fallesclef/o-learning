import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { createLesson, deleteLesson } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { ArrowLeft, ClipboardList, Trash2, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default async function CourseLessonsPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      lessons: {
        orderBy: { orderIndex: "asc" },
        include: { _count: { select: { checkpoints: true } } },
      },
    },
  });
  if (!course) notFound();

  const createBound = createLesson.bind(null, courseId);

  return (
    <div className="space-y-6">
      <LinkButton variant="ghost" size="sm" href="/admin/courses">
        <ArrowLeft className="mr-2 h-4 w-4" />
        返回課程列表
      </LinkButton>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">{course.title}</h1>
        <p className="text-slate-500">管理課程影片與互動出題時間</p>
      </div>

      <Card className="border-slate-200">
        <CardContent className="flex items-start gap-3 pt-6">
          <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
          <p className="text-sm text-slate-600">
            點選影片旁的「<strong>互動題目</strong>」可設定該影片在第幾秒出題，
            並編輯題目與 A、B、C、D 四個選擇題選項。
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">新增影片</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createBound} className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="title">影片標題</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="youtubeVideoId">YouTube Video ID</Label>
              <Input id="youtubeVideoId" name="youtubeVideoId" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="orderIndex">排序</Label>
              <Input
                id="orderIndex"
                name="orderIndex"
                type="number"
                min={1}
                defaultValue={course.lessons.length + 1}
                required
              />
            </div>
            <Button type="submit" className="sm:col-span-4 sm:w-auto">
              新增影片
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>排序</TableHead>
              <TableHead>標題</TableHead>
              <TableHead>Video ID</TableHead>
              <TableHead>互動題數</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {course.lessons.map((lesson) => (
              <TableRow key={lesson.id}>
                <TableCell>{lesson.orderIndex}</TableCell>
                <TableCell className="font-medium">{lesson.title}</TableCell>
                <TableCell className="font-mono text-sm">
                  {lesson.youtubeVideoId}
                </TableCell>
                <TableCell>
                  <Badge variant={lesson._count.checkpoints > 0 ? "default" : "secondary"}>
                    {lesson._count.checkpoints} 題
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <LinkButton
                      variant="outline"
                      size="sm"
                      href={`/admin/lessons/${lesson.id}/checkpoints`}
                    >
                      <ClipboardList className="mr-1 h-4 w-4" />
                      互動題目
                    </LinkButton>
                    <form
                      action={deleteLesson.bind(null, lesson.id, courseId)}
                    >
                      <Button variant="destructive" size="sm" type="submit">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {course.lessons.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-500">
                  尚無影片
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
