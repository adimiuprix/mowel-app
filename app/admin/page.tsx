"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/kinetic/card";
import { Badge } from "@/components/kinetic/badge";
import { Button } from "@/components/kinetic/button";
import { motion } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import AdminShell from "@/components/AdminShell"

/* ---------- Data (example) ---------- */
const stats = [
  {
    label: "Revenue",
    value: 125_000,
    icon: (
      <div className="w-10 h-10 rounded-full bg-kinetic-accent/10 text-kinetic-accent font-bold">📈</div>
    ),
  },
  {
    label: "Users",
    value: 4_500,
    icon: (
      <div className="w-10 h-10 rounded-full bg-kinetic-accent/10 text-kinetic-accent font-bold">👥</div>
    ),
  },
  {
    label: "Models",
    value: 300,
    icon: (
      <div className="w-10 h-10 rounded-full bg-kinetic-accent/10 text-kinetic-accent font-bold">🤖</div>
    ),
  },
  {
    label: "Packages",
    value: 120,
    icon: (
      <div className="w-10 h-10 rounded-full bg-kinetic-accent/10 text-kinetic-accent font-bold">📦</div>
    ),
  },
];

const transactions = [
  {
    date: "2025-10-30",
    desc: "Payment received",
    amount: 150_000,
    status: "success",
  },
  {
    date: "2025-10-29",
    desc: "Refund processed",
    amount: -25_000,
    status: "destructive",
  },
  {
    date: "2025-10-28",
    desc: "Subscription renewal",
    amount: 9_999,
    status: "success",
  },
];

/* ---------- AdminDashboard component ---------- */
export default function AdminDashboard() {
  return (
    <AdminShell pageTitle="Dashboard" pageSubtitle="Ringkasan performa">
      <div className="flex-1 px-5 sm:px-8 py-8 max-w-7xl w-full mx-auto space-y-8">
        {/* Action button */}
        <div className="flex items-center gap-2 mb-6">
          <Button variant="default" size="lg">
            Create New
          </Button>
        </div>

        {/* Statistic cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              <Card hover>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{s.label}</CardTitle>
                    <div className="w-10 h-10">{s.icon}</div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold text-kinetic-accent">{s.value.toLocaleString()}</div>
                  <p className="text-sm text-kinetic-muted">{s.label} today</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Recent transactions table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {transactions.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1, type: "spring", stiffness: 400, damping: 25 }}
                  className="flex items-center justify-between p-4 bg-kinetic-surface rounded-lg border border-kinetic-border"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-sm text-kinetic-muted">{t.date}</div>
                    <div className="font-medium">{t.desc}</div>
                  </div>
                  <div className={`px-3 py-1 rounded ${t.status === "success" ? "bg-kinetic-success" : "bg-kinetic-destructive"}`}>
                    {t.amount > 0 ? (
                      <span className="text-kinetic-accent">+Rp {t.amount.toLocaleString()}</span>
                    ) : (
                      <span className="text-kinetic-destructive">-Rp {Math.abs(t.amount).toLocaleString()}</span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
