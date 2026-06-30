import { getAdminDashboardStats } from "@/lib/reports";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpen, Users, ClipboardCheck, TrendingUp } from "lucide-react";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const cards = [
    {
      title: "總課程數",
      value: stats.courseCount,
      icon: BookOpen,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "總學員數",
      value: stats.studentCount,
      icon: Users,
      color: "text-green-600 bg-green-50",
    },
    {
      title: "總作答數",
      value: stats.answerCount,
      icon: ClipboardCheck,
      color: "text-orange-600 bg-orange-50",
    },
    {
      title: "平均分數",
      value: `${stats.averageScore}`,
      icon: TrendingUp,
      color: "text-purple-600 bg-purple-50",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">儀表板</h1>
        <p className="text-slate-500">O-Learning 平台總覽</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">
                  {card.title}
                </CardTitle>
                <div className={`rounded-lg p-2 ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-slate-900">
                  {card.value}
                  {card.title === "平均分數" && (
                    <span className="text-lg font-normal text-slate-500">
                      {" "}
                      分
                    </span>
                  )}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
