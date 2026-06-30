"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { updateEnrollments } from "@/actions/admin";

interface Course {
  id: string;
  title: string;
}

interface PermissionsFormProps {
  userId: string;
  userName: string;
  courses: Course[];
  enrolledIds: string[];
}

export function PermissionsForm({
  userId,
  userName,
  courses,
  enrolledIds: initial,
}: PermissionsFormProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(initial));
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggle = (courseId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) next.delete(courseId);
      else next.add(courseId);
      return next;
    });
    setSaved(false);
  };

  const handleSave = async () => {
    setLoading(true);
    await updateEnrollments(userId, [...selected]);
    setLoading(false);
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <LinkButton variant="ghost" size="sm" href="/admin/users">
        <ArrowLeft className="mr-2 h-4 w-4" />
        返回學員列表
      </LinkButton>

      <Card>
        <CardHeader>
          <CardTitle>{userName} — 課程觀看權限</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-500">
            勾選學員可觀看的已發布課程
          </p>
          {courses.length === 0 ? (
            <p className="text-slate-500">目前無已發布課程</p>
          ) : (
            <div className="space-y-3">
              {courses.map((course) => (
                <div
                  key={course.id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <Checkbox
                    id={course.id}
                    checked={selected.has(course.id)}
                    onCheckedChange={() => toggle(course.id)}
                  />
                  <Label htmlFor={course.id} className="flex-1 cursor-pointer">
                    {course.title}
                  </Label>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center gap-4">
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "儲存中..." : "儲存權限"}
            </Button>
            {saved && (
              <span className="text-sm text-green-600">已儲存</span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
