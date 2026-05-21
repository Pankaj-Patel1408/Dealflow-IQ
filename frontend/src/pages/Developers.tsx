import React, { useEffect, useState, useCallback } from "react";
import { Plus, Search, Briefcase, Calendar } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { getDevelopers } from "@/lib/api";
import { formatDate, getInitials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SkeletonDevCard } from "@/components/ui/skeleton";
import DeveloperForm from "@/components/developers/DeveloperForm";
import type { Developer, Credentials, AvailabilityStatus } from "@/types/index";

const AVAILABILITY_META: Record<
  AvailabilityStatus,
  {
    variant: "success" | "default" | "warning" | "danger";
    dot: string;
    glow: string;
  }
> = {
  Free: { variant: "success", dot: "bg-green-400", glow: "ring-green-500/30" },
  "In Project": {
    variant: "default",
    dot: "bg-indigo-400",
    glow: "ring-indigo-500/30",
  },
  "Notice Period": {
    variant: "warning",
    dot: "bg-amber-400",
    glow: "ring-amber-500/30",
  },
  Unavailable: {
    variant: "danger",
    dot: "bg-red-400",
    glow: "ring-red-500/30",
  },
};

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  "Free",
  "In Project",
  "Notice Period",
  "Unavailable",
];

export default function Developers() {
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [availFilter, setAvailFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [newCreds, setNewCreds] = useState<Credentials | null>(null);

  const fetchDevelopers = useCallback(async () => {
    const params: Record<string, string> = {};
    if (availFilter) params.availability = availFilter;
    if (search) params.skill = search;
    try {
      const { data } = await getDevelopers(params);
      setDevelopers(data);
    } catch {
      toast.error("Failed to load developers");
    }
  }, [availFilter, search]);

  useEffect(() => {
    setLoading(true);
    fetchDevelopers().finally(() => setLoading(false));
  }, [fetchDevelopers]);

  const counts = AVAILABILITY_OPTIONS.reduce<Record<string, number>>(
    (acc, s) => {
      acc[s] = developers.filter((d) => d.availability === s).length;
      return acc;
    },
    {},
  );

  return (
    <div className="w-full min-h-screen bg-background">
      <div className="p-4 sm:p-6 space-y-5 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-text">Team</h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              {developers.length} developers
            </p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Add Team Member
          </Button>
        </motion.div>

        {/* Availability Filters */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex gap-2 flex-wrap"
        >
          {AVAILABILITY_OPTIONS.map((status) => {
            const meta = AVAILABILITY_META[status];
            return (
              <button
                key={status}
                onClick={() =>
                  setAvailFilter(availFilter === status ? "" : status)
                }
                className={`flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1 text-xs font-medium transition-all ${availFilter === status ? `border-indigo-500/50 bg-indigo-500/10 text-indigo-300 ring-1 ${meta.glow}` : "border-border bg-surface-2 text-text-muted hover:border-border-strong hover:text-text"}`}
              >
                <div className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                <span className="hidden sm:inline">{status}</span>
                <span className="sm:hidden">{status.split(" ")[0]}</span>
                <span className="font-bold ml-0.5">{counts[status] ?? 0}</span>
              </button>
            );
          })}
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="flex gap-3"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <Input
              placeholder="Filter by skill…"
              className="pl-9 text-xs sm:text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </motion.div>

        {/* Content */}
        {loading ? (
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <SkeletonDevCard key={i} />
            ))}
          </div>
        ) : developers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-16 sm:py-20 text-center"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10">
              <Briefcase className="h-8 w-8 text-indigo-400 opacity-50" />
            </div>
            <p className="text-xs sm:text-sm text-text-muted mb-3">
              No developers found
            </p>
            <Button size="sm" onClick={() => setShowForm(true)}>
              Add first team member
            </Button>
          </motion.div>
        ) : (
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {developers.map((dev, i) => {
              const meta = AVAILABILITY_META[dev.availability] ?? {
                variant: "secondary" as const,
                dot: "bg-slate-400",
                glow: "",
              };
              return (
                <motion.div
                  key={dev._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <Card className="hover:shadow-card-hover h-full">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="relative shrink-0">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="text-sm font-semibold bg-gradient-primary text-white">
                              {getInitials(dev.userId?.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div
                            className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface ${meta.dot}`}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="min-w-0">
                              <p className="font-semibold text-sm sm:text-base text-text truncate">
                                {dev.userId?.name}
                              </p>
                              <p className="text-xs text-text-muted truncate">
                                {dev.jobTitle}
                              </p>
                            </div>
                            <Badge
                              variant={meta.variant}
                              className="shrink-0 text-[10px]"
                            >
                              {dev.availability}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-text-muted mb-1">
                            <Briefcase className="h-3 w-3" />
                            {dev.experienceYears}y exp
                          </div>
                          {dev.availableFrom && dev.availability !== "Free" && (
                            <div className="flex items-center gap-1 text-xs text-text-muted mb-2">
                              <Calendar className="h-3 w-3" />
                              Available {formatDate(dev.availableFrom)}
                            </div>
                          )}
                          {dev.skills && dev.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-2">
                              {dev.skills.slice(0, 3).map((skill) => (
                                <span
                                  key={skill}
                                  className="rounded-full bg-white/5 border border-border px-1.5 py-0.5 text-[10px] text-text-muted"
                                >
                                  {skill}
                                </span>
                              ))}
                              {dev.skills.length > 3 && (
                                <span className="text-[10px] text-text-muted">
                                  +{dev.skills.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                          <p className="text-xs text-text-muted truncate">
                            {dev.userId?.email}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        <DeveloperForm
          open={showForm}
          onClose={() => {
            setShowForm(false);
            setNewCreds(null);
          }}
          onSaved={(creds) => {
            setShowForm(false);
            setNewCreds(creds);
            fetchDevelopers();
          }}
        />

        {newCreds && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-w-sm w-full gradient-border shadow-glass"
            >
              <div className="rounded-xl p-4 sm:p-6 bg-surface">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-success mb-3 shadow-glow-sm">
                  <Plus className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-semibold text-text text-sm sm:text-base mb-1">
                  Team Member Added
                </h3>
                <p className="text-xs sm:text-sm text-text-muted mb-4">
                  Share these login credentials with the team member.
                </p>
                <div className="space-y-2 rounded-lg bg-surface-2 border border-border p-3 sm:p-4 text-xs sm:text-sm font-mono overflow-x-auto">
                  <div>
                    <span className="text-text-muted">Email: </span>
                    <span className="text-indigo-400 break-all">
                      {newCreds.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted">Password: </span>
                    <span className="text-indigo-400 break-all">
                      {newCreds.password}
                    </span>
                  </div>
                </div>
                <Button
                  className="w-full mt-4 text-sm"
                  onClick={() => setNewCreds(null)}
                >
                  Done
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
