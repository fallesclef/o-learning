import { Badge } from "@/components/ui/badge";
import type { CourseStatus } from "@/generated/prisma/client";

const statusMap: Record<CourseStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
  DRAFT: { label: "草稿", variant: "secondary" },
  PUBLISHED: { label: "已發布", variant: "default" },
};

export function StatusBadge({ status }: { status: CourseStatus }) {
  const config = statusMap[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

export function UserStatusBadge({ status }: { status: "ACTIVE" | "DISABLED" }) {
  return (
    <Badge variant={status === "ACTIVE" ? "default" : "destructive"}>
      {status === "ACTIVE" ? "啟用" : "停用"}
    </Badge>
  );
}

export function ScoreBadge({ score }: { score: number }) {
  const variant =
    score >= 80 ? "default" : score >= 60 ? "secondary" : "destructive";
  return <Badge variant={variant}>{score} 分</Badge>;
}
