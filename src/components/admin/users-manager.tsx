"use client";

import { useState } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserStatusBadge } from "@/components/admin/status-badge";
import { Plus, Pencil, Trash2, Shield } from "lucide-react";
import {
  createStudent,
  updateStudent,
  deleteStudent,
} from "@/actions/admin";

interface Student {
  id: string;
  name: string;
  email: string;
  status: "ACTIVE" | "DISABLED";
}

export function UsersManager({ students: initial }: { students: Student[] }) {
  const [students, setStudents] = useState(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData(e.currentTarget);

    const result = editing
      ? await updateStudent(editing.id, formData)
      : await createStudent(formData);

    setLoading(false);
    if (result && "error" in result && result.error) {
      setError(result.error);
      return;
    }
    window.location.reload();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("確定刪除此學員？")) return;
    await deleteStudent(id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">學員管理</h1>
          <p className="text-slate-500">管理學員帳號與權限</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setError(null);
            setOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          新增學員
        </Button>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>姓名</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>狀態</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell className="font-medium">{student.name}</TableCell>
                <TableCell>{student.email}</TableCell>
                <TableCell>
                  <UserStatusBadge status={student.status} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <LinkButton
                      variant="outline"
                      size="sm"
                      href={`/admin/users/${student.id}/permissions`}
                    >
                      <Shield className="mr-1 h-4 w-4" />
                      權限
                    </LinkButton>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(student);
                        setError(null);
                        setOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(student.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {students.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-slate-500">
                  尚無學員
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "編輯學員" : "新增學員"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">姓名</Label>
              <Input
                id="name"
                name="name"
                defaultValue={editing?.name ?? ""}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={editing?.email ?? ""}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">
                密碼{editing ? "（留空則不變更）" : ""}
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                required={!editing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">狀態</Label>
              <select
                id="status"
                name="status"
                defaultValue={editing?.status ?? "ACTIVE"}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
              >
                <option value="ACTIVE">啟用</option>
                <option value="DISABLED">停用</option>
              </select>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "儲存中..." : "儲存"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
