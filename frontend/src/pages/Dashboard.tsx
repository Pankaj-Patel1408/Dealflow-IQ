import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  Users,
  AlertCircle,
  Trophy,
  XCircle,
  Clock,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { getDashboardStats } from "@/lib/api";
import type { DashboardStats } from "@/types/index";
import { formatRelativeTime } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/ui/skeleton";
import type { LucideIcon } from "lucide-react";

const STAGE_COLORS: Record<string, string> = {
  Lead: "#64748B",
  Qualified: "#6366F1",
  "Proposal Sent": "#8B5CF6",
  Negotiation: "#F59E0B",
  Won: "#22C55E",
  Lost: "#EF4444",
};

const AVAILABILITY_COLORS: Record<string, string> = {
  Free: "#22C55E",
  "In Project": "#6366F1",
  "Notice Period": "#F59E0B",
  Unavailable: "#EF4444",
};

const STAGE_VARIANT: Record<
  string,
  "secondary" | "default" | "purple" | "warning" | "success" | "danger"
> = {
  Won: "success",
  Lost: "danger",
  Negotiation: "warning",
  "Proposal Sent": "purple",
  Qualified: "default",
  Lead: "secondary",
};

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  gradient: string;
  delay?: number;
}

function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  gradient,
  delay = 0,
}: KPICardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className="stat-card">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
                {title}
              </p>
              <p className="mt-2 text-3xl font-bold text-text">{value}</p>
              {subtitle && (
                <p className="mt-1 text-xs text-text-muted">{subtitle}</p>
              )}
            </div>
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${gradient} shadow-glow-sm`}
            >
              <Icon className="h-5 w-5 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <div className="h-7 w-32 bg-white/5 rounded-lg mb-2 animate-pulse" />
        <div className="h-4 w-48 bg-white/5 rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="glass rounded-xl p-5 h-52 animate-pulse" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="glass rounded-xl p-5 h-48 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-lg px-3 py-2 border border-border shadow-glass text-xs">
      {label && <p className="text-text-muted mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="text-text font-semibold">
          {p.name}: <span className="text-indigo-400">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (!stats) return null;

  const stageData = Object.entries(stats.stageDistribution).map(
    ([name, value]) => ({ name, value }),
  );
  const totalStage = stageData.reduce((a, d) => a + d.value, 0);
  const winLossData = [
    { name: "Won", value: stats.wonLeads, fill: "#22C55E" },
    { name: "Lost", value: stats.lostLeads, fill: "#EF4444" },
  ];
  const lossReasonData = stats.lossReasons.map((r) => ({
    name: r.reason,
    value: r.count,
  }));
  const successFactorData = stats.successFactors.map((f) => ({
    name: f.factor,
    value: f.count,
  }));
  const maxSuccessFactors = successFactorData.reduce(
    (max, factor) => Math.max(max, factor.value),
    0,
  );
  const devAvailData = Object.entries(stats.developerAvailability).map(
    ([name, value]) => ({
      name,
      value,
      fill: AVAILABILITY_COLORS[name] ?? "#64748B",
    }),
  );
  const totalDevs = devAvailData.reduce((a, d) => a + d.value, 0);

  return (
    <div className="w-full min-h-screen bg-background">
      <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-text">
            Dashboard
          </h1>
          <p className="text-sm text-text-muted mt-1 sm:mt-0.5">
            Sales pipeline overview &amp; team status
          </p>
        </motion.div>

        {/* KPI Cards - Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KPICard
            title="Active Leads"
            value={stats.activeLeads}
            subtitle="In pipeline"
            icon={Users}
            gradient="bg-gradient-primary"
            delay={0.05}
          />
          <KPICard
            title="Conversion Rate"
            value={`${stats.conversionRate}%`}
            subtitle={`${stats.wonLeads} won / ${stats.lostLeads} lost`}
            icon={TrendingUp}
            gradient="bg-gradient-success"
            delay={0.1}
          />
          <KPICard
            title="Deals Won"
            value={stats.wonLeads}
            subtitle="Total closed won"
            icon={Trophy}
            gradient="bg-gradient-success"
            delay={0.15}
          />
          <KPICard
            title="Deals Lost"
            value={stats.lostLeads}
            subtitle="Total closed lost"
            icon={XCircle}
            gradient="bg-gradient-danger"
            delay={0.2}
          />
        </div>

        {/* Charts Section — top row: Pipeline Stages + Win vs Loss */}
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {/* Pipeline Stages */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">
                  Pipeline Stages
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stageData.map(({ name, value }) => (
                    <div key={name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ background: STAGE_COLORS[name] }}
                          />
                          <span className="text-text truncate">{name}</span>
                        </div>
                        <span className="font-semibold text-text shrink-0 ml-2">
                          {value}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: STAGE_COLORS[name] }}
                          initial={{ width: 0 }}
                          animate={{
                            width: `${totalStage > 0 ? (value / totalStage) * 100 : 0}%`,
                          }}
                          transition={{
                            duration: 0.8,
                            delay: 0.3,
                            ease: "easeOut",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  {stageData.length === 0 && (
                    <p className="text-xs sm:text-sm text-text-muted">
                      No data yet
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Win vs Loss */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">
                  Win vs Loss
                </CardTitle>
              </CardHeader>
              <CardContent>
                {stats.wonLeads === 0 && stats.lostLeads === 0 ? (
                  <p className="text-xs sm:text-sm text-text-muted">
                    No closed deals yet
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={winLossData}
                        cx="50%"
                        cy="45%"
                        innerRadius={55}
                        outerRadius={80}
                        dataKey="value"
                        paddingAngle={4}
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                        labelLine={false}
                      >
                        {winLossData.map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        iconType="circle"
                        iconSize={8}
                        wrapperStyle={{ fontSize: "12px", color: "#64748B" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Charts Section — bottom row: Loss Reasons + Success Factors */}
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {/* Loss Reasons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">
                  Loss Reasons
                </CardTitle>
              </CardHeader>
              <CardContent>
                {lossReasonData.length === 0 ? (
                  <p className="text-xs sm:text-sm text-text-muted">
                    No lost deals yet
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart
                      data={lossReasonData}
                      layout="vertical"
                      margin={{ left: 0, right: 16, top: 4, bottom: 4 }}
                    >
                      <XAxis
                        type="number"
                        hide
                        domain={[0, "dataMax"]}
                        allowDataOverflow={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={110}
                        tick={{ fontSize: 11, fill: "#94a3b8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar
                        dataKey="value"
                        fill="#EF4444"
                        radius={[0, 4, 4, 0]}
                        maxBarSize={24}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Success Factors */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38 }}
          >
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">
                  Success Factors
                </CardTitle>
              </CardHeader>
              <CardContent>
                {successFactorData.length === 0 ? (
                  <p className="text-xs sm:text-sm text-text-muted">
                    No won deals yet
                  </p>
                ) : (
                  <div className="space-y-4">
                    {successFactorData.map(({ name, value }) => (
                      <div key={name} className="space-y-1.5">
                        <div className="flex items-start justify-between gap-3 text-xs sm:text-sm">
                          <span className="text-text leading-snug">{name}</span>
                          <span className="font-semibold text-text shrink-0">
                            {value}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-success"
                            initial={{ width: 0 }}
                            animate={{
                              width: `${maxSuccessFactors > 0 ? (value / maxSuccessFactors) * 100 : 0}%`,
                            }}
                            transition={{
                              duration: 0.8,
                              delay: 0.4,
                              ease: "easeOut",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Bottom Section - Responsive */}
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          {/* Inactive Leads */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 shrink-0">
                    <AlertCircle className="h-4 w-4 text-amber-400" />
                  </div>
                  <CardTitle className="text-base sm:text-lg">
                    Inactive Leads{" "}
                    <span className="text-text-muted font-normal text-xs sm:text-sm">
                      (7+ days)
                    </span>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {stats.inactiveLeads.length === 0 ? (
                  <p className="text-xs sm:text-sm text-text-muted">
                    All leads have recent activity
                  </p>
                ) : (
                  <div className="space-y-1 max-h-96 overflow-y-auto">
                    {stats.inactiveLeads.map((lead, i) => (
                      <motion.div
                        key={lead._id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 * i }}
                      >
                        <Link
                          to={`/leads/${lead._id}`}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg p-2.5 hover:bg-white/3 transition-colors group"
                        >
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-text group-hover:text-indigo-400 transition-colors truncate">
                              {lead.clientName}
                            </p>
                            <p className="text-xs text-text-muted truncate">
                              {lead.company}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge
                              variant={STAGE_VARIANT[lead.stage] ?? "outline"}
                              className="text-xs"
                            >
                              {lead.stage}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-amber-400 whitespace-nowrap">
                              <Clock className="h-3 w-3" />
                              {formatRelativeTime(lead.lastActivityAt)}
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Team Availability */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/15 shrink-0">
                    <Users className="h-4 w-4 text-indigo-400" />
                  </div>
                  <CardTitle className="text-base sm:text-lg">
                    Team Availability
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {devAvailData.length === 0 ? (
                  <p className="text-xs sm:text-sm text-text-muted">
                    No developers added yet
                  </p>
                ) : (
                  <div className="space-y-4">
                    {devAvailData.map(({ name, value, fill }, i) => (
                      <div key={name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ background: fill }}
                            />
                            <span className="text-text truncate">{name}</span>
                          </div>
                          <span className="font-semibold text-text shrink-0">
                            {value}{" "}
                            <span className="text-text-muted font-normal">
                              / {totalDevs}
                            </span>
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: fill }}
                            initial={{ width: 0 }}
                            animate={{
                              width: `${totalDevs > 0 ? (value / totalDevs) * 100 : 0}%`,
                            }}
                            transition={{
                              duration: 0.8,
                              delay: 0.5 + i * 0.1,
                              ease: "easeOut",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
