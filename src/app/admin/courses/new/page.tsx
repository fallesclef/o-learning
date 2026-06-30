import { createCourse } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export default function NewCoursePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <LinkButton variant="ghost" size="sm" href="/admin/courses">
        <ArrowLeft className="mr-2 h-4 w-4" />
        返回列表
      </LinkButton>
      <Card>
        <CardHeader>
          <CardTitle>新增課程</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createCourse} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">課程名稱</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">課程描述</Label>
              <Textarea id="description" name="description" rows={4} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="thumbnailUrl">縮圖 URL（選填）</Label>
              <Input id="thumbnailUrl" name="thumbnailUrl" type="url" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">狀態</Label>
              <select
                id="status"
                name="status"
                defaultValue="DRAFT"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
              >
                <option value="DRAFT">草稿</option>
                <option value="PUBLISHED">已發布</option>
              </select>
            </div>
            <Button type="submit">建立課程</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
