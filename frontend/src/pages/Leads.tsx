import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, ChevronRight, Clock, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { getLeads, getSalesUsers } from "@/lib/api";
import { formatCurrency, formatRelativeTime, isInactive } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SkeletonTable } from "@/components/ui/skeleton";
import LeadForm from "@/components/leads/LeadForm";
import type { Lead, User } from "@/types/index";

const STAGE_VARIANT: Record<
  string,
  "secondary" | "default" | "purple" | "warning" | "success" | "danger"
> = {
  Lead: "secondary",
  Qualified: "default",
  "Proposal Sent": "purple",
  Negotiation: "warning",
  Won: "success",
  Lost: "danger",
};
const STAGES = [
  "",
  "Lead",
  "Qualified",
  "Proposal Sent",
  "Negotiation",
  "Won",
  "Lost",
];

export default function Leads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [salesUsers, setSalesUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [showForm, setShowForm] = useState(false);

  const fetchLeads = useCallback(async () => {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (stageFilter) params.stage = stageFilter;
    try {
      const { data } = await getLeads(params);
      setLeads(data);
    } catch {
      toast.error("Failed to load leads");
    }
  }, [search, stageFilter]);

  useEffect(() => {
    setLoading(true);
    fetchLeads().finally(() => setLoading(false));
  }, [fetchLeads]);
  useEffect(() => {
    getSalesUsers()
      .then(({ data }) => setSalesUsers(data))
      .catch(() => {});
  }, []);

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
            <h1 className="text-2xl sm:text-3xl font-bold text-text">Leads</h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              {leads.length} leads total
            </p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" /> New Lead
          </Button>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
            <Input
              placeholder="Search leads…"
              className="pl-9 text-xs sm:text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface-2 px-3 text-xs sm:text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all min-w-fit"
          >
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s || "All stages"}
              </option>
            ))}
          </select>
        </motion.div>

        {/* Content */}
        {loading ? (
          <SkeletonTable rows={6} />
        ) : leads.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-16 sm:py-20 text-center"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10">
              <Search className="h-8 w-8 text-indigo-400 opacity-50" />
            </div>
            <p className="text-xs sm:text-sm text-text-muted mb-3">
              No leads found
            </p>
            <Button size="sm" onClick={() => setShowForm(true)}>
              Add your first lead
            </Button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            {/* Desktop Table View */}
            <div className="hidden md:block glass rounded-xl overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border">
                  <tr>
                    {[
                      "Client",
                      "Source",
                      "Stage",
                      "Value",
                      "Assigned",
                      "Activity",
                      "",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-text-muted whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {leads.map((lead, i) => {
                    const inactive = isInactive(lead.lastActivityAt);
                    return (
                      <motion.tr
                        key={lead._id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 * i }}
                        className="hover:bg-white/3 transition-colors group"
                      >
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-text group-hover:text-indigo-400 transition-colors truncate">
                            {lead.clientName}
                          </div>
                          <div className="text-xs text-text-muted truncate">
                            {lead.company}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-text-muted text-xs whitespace-nowrap">
                          {lead.source}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={STAGE_VARIANT[lead.stage] ?? "outline"}
                            className="text-xs"
                          >
                            {lead.stage}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1 text-text text-sm">
                            <DollarSign className="h-3.5 w-3.5 text-text-muted" />
                            {lead.estimatedDealValue
                              ? formatCurrency(lead.estimatedDealValue)
                              : "—"}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-text-muted text-xs whitespace-nowrap">
                          {lead.assignedTo?.name || "—"}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div
                            className={`flex items-center gap-1 text-xs ${inactive ? "text-warning" : "text-text-muted"}`}
                          >
                            {inactive && <Clock className="h-3 w-3" />}
                            {formatRelativeTime(lead.lastActivityAt)}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <Link
                            to={`/leads/${lead._id}`}
                            className="text-text-muted hover:text-indigo-400 transition-colors"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile/Tablet Card View */}
            <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
              {leads.map((lead, i) => {
                const inactive = isInactive(lead.lastActivityAt);
                return (
                  <motion.div
                    key={lead._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i }}
                  >
                    <Link
                      to={`/leads/${lead._id}`}
                      className="glass border border-border rounded-xl p-4 hover:border-indigo-500/30 hover:shadow-card-hover transition-all group block"
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-text group-hover:text-indigo-400 transition-colors truncate">
                            {lead.clientName}
                          </p>
                          <p className="text-xs text-text-muted truncate">
                            {lead.company}
                          </p>
                        </div>
                        <Badge
                          variant={STAGE_VARIANT[lead.stage] ?? "outline"}
                          className="text-xs shrink-0"
                        >
                          {lead.stage}
                        </Badge>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-text-muted">Source:</span>
                          <span className="text-text font-medium">
                            {lead.source}
                          </span>
                        </div>
                        {lead.estimatedDealValue && (
                          <div className="flex items-center justify-between">
                            <span className="text-text-muted">Value:</span>
                            <span className="text-text font-medium flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              {formatCurrency(lead.estimatedDealValue)}
                            </span>
                          </div>
                        )}
                        {lead.assignedTo && (
                          <div className="flex items-center justify-between">
                            <span className="text-text-muted">Assigned:</span>
                            <span className="text-text font-medium">
                              {lead.assignedTo.name}
                            </span>
                          </div>
                        )}
                        <div
                          className={`flex items-center justify-between pt-1 border-t border-border/30 ${inactive ? "text-warning" : "text-text-muted"}`}
                        >
                          <span>Activity:</span>
                          <span className="flex items-center gap-1">
                            {inactive && <Clock className="h-3 w-3" />}
                            {formatRelativeTime(lead.lastActivityAt)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        <LeadForm
          open={showForm}
          onClose={() => setShowForm(false)}
          salesUsers={salesUsers}
          onSaved={() => {
            setShowForm(false);
            fetchLeads();
          }}
        />
      </div>
    </div>
  );
}
