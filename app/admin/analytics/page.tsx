"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/kinetic/card";
import { Badge } from "@/components/kinetic/badge";
import { Button } from "@/components/kinetic/button";
import { motion } from "motion/react";
import { TrendingUp, Calendar } from "lucide-react";

type AnalyticsData = {
  dailyRevenue: Array<{ date: Date; revenue: number }>;
  dailyUsers: Array<{ date: Date; users: number }>;
  topModels: Array<{
    modelId: string;
    name: string;
    _count: { id: number };
    _sum: {
      inputTokens: number | null;
      outputTokens: number | null;
    };
  }>;
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadAnalytics();
  }, [days]);

  const loadAnalytics = () => {
    setLoading(true);
    fetch(`/api/admin/analytics?days=${days}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setData(result.data);
        }
      })
      .finally(() => setLoading(false));
  };

  const getTotalRevenue = () => {
    if (!data) return 0;
    return data.dailyRevenue.reduce((acc, day) => acc + Number(day.revenue), 0);
  };

  const getTotalUsers = () => {
    if (!data) return 0;
    return data.dailyUsers.reduce((acc, day) => acc + Number(day.users), 0);
  };

  return (
    <AdminShell
      pageTitle="Analytics"
      pageSubtitle="Platform performance and usage insights"
    >
      <div className="space-y-6">
        {/* Period Selector */}
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-kinetic-muted" />
          <span className="text-sm text-kinetic-muted mr-2">Period:</span>
          <Button
            variant={days === 7 ? "default" : "outline"}
            size="sm"
            onClick={() => setDays(7)}
          >
            7 Days
          </Button>
          <Button
            variant={days === 30 ? "default" : "outline"}
            size="sm"
            onClick={() => setDays(30)}
          >
            30 Days
          </Button>
          <Button
            variant={days === 90 ? "default" : "outline"}
            size="sm"
            onClick={() => setDays(90)}
          >
            90 Days
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-kinetic-muted">
            <div className="animate-spin h-8 w-8 border-4 border-kinetic-accent border-t-transparent rounded-full mx-auto mb-4" />
            Loading analytics...
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                }}
              >
                <Card hover>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        Total Revenue ({days} days)
                      </CardTitle>
                      <TrendingUp className="w-5 h-5 text-green-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-green-400">
                      Rp {getTotalRevenue().toLocaleString("id-ID")}
                    </div>
                    <p className="text-sm text-kinetic-muted mt-2">
                      From {data?.dailyRevenue.length || 0} days of data
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.1,
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                }}
              >
                <Card hover>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        New Users ({days} days)
                      </CardTitle>
                      <TrendingUp className="w-5 h-5 text-blue-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-blue-400">
                      {getTotalUsers()}
                    </div>
                    <p className="text-sm text-kinetic-muted mt-2">
                      Average {(getTotalUsers() / days).toFixed(1)} per day
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Daily Revenue Chart (Simplified) */}
            <Card>
              <CardHeader>
                <CardTitle>Daily Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data?.dailyRevenue.slice(-10).map((day, index) => {
                    const maxRevenue = Math.max(
                      ...data.dailyRevenue.map((d) => Number(d.revenue))
                    );
                    const percentage =
                      maxRevenue > 0
                        ? (Number(day.revenue) / maxRevenue) * 100
                        : 0;

                    return (
                      <div key={index} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-kinetic-muted">
                            {new Date(day.date).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                            })}
                          </span>
                          <span className="font-semibold">
                            Rp {Number(day.revenue).toLocaleString("id-ID")}
                          </span>
                        </div>
                        <div className="h-2 bg-kinetic-bg rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{
                              delay: index * 0.05,
                              type: "spring",
                              stiffness: 300,
                              damping: 20,
                            }}
                            className="h-full bg-gradient-to-r from-kinetic-accent to-green-400 rounded-full"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Top Models */}
            <Card>
              <CardHeader>
                <CardTitle>Top 10 Models by Usage</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data?.topModels.map((model, index) => {
                    const totalTokens =
                      (model._sum.inputTokens || 0) +
                      (model._sum.outputTokens || 0);

                    return (
                      <motion.div
                        key={model.modelId}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: index * 0.05,
                          type: "spring",
                          stiffness: 400,
                          damping: 25,
                        }}
                        className="flex items-center justify-between p-4 bg-kinetic-bg rounded-lg border border-kinetic-border"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-kinetic-accent/10 text-kinetic-accent font-bold">
                            #{index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{model.name}</p>
                            <p className="text-sm text-kinetic-muted">
                              {model._count.id.toLocaleString()} requests
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="info">
                            {(totalTokens / 1_000_000).toFixed(2)}M tokens
                          </Badge>
                          <p className="text-xs text-kinetic-muted mt-1">
                            In: {((model._sum.inputTokens || 0) / 1_000_000).toFixed(1)}M
                            {" | "}
                            Out: {((model._sum.outputTokens || 0) / 1_000_000).toFixed(1)}M
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AdminShell>
  );
}
