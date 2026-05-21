import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  MessageSquare,
  Edit,
  Trash2,
  Clock,
  DollarSign,
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { getLead, addNote, deleteLead, getSalesUsers } from "@/lib/api";
import {
  formatCurrency,
  formatDate,
  formatRelativeTime,
  getInitials,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import LeadForm from "@/components/leads/LeadForm";
import type { Lead, User, Note, StageHistory } from "@/types/index";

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

type TimelineItem =
  | (Note & { type: "note" })
  | (StageHistory & { type: "stage" });

function LeadDetailSkeleton() {
  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-28" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
      <div>
        <Skeleton className="h-8 w-64 mb-2" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function LeadDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lead, setLead] = useState<Lead | null>(null);
  const [salesUsers, setSalesUsers] = useState<User[]>([]);
  const [noteText, setNoteText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchLead = async () => {
    try {
      const { data } = await getLead(id!);
      setLead(data);
    } catch {
      toast.error("Lead not found");
      navigate("/leads");
    }
  };

  useEffect(() => {
    fetchLead().finally(() => setLoading(false));
    getSalesUsers()
      .then(({ data }) => setSalesUsers(data))
      .catch(() => {});
  }, [id]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSubmitting(true);
    try {
      await addNote(id!, noteText);
      setNoteText("");
      await fetchLead();
      toast.success("Note added");
    } catch {
      toast.error("Failed to add note");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this lead? This action cannot be undone."))
      return;
    try {
      await deleteLead(id!);
      toast.success("Lead deleted");
      navigate("/leads");
    } catch {
      toast.error("Failed to delete lead");
    }
  };

  if (loading) return <LeadDetailSkeleton />;
  if (!lead) return null;

  const isClosed = ["Won", "Lost"].includes(lead.stage);
  const timeline: TimelineItem[] = [
    ...lead.notes.map((n): TimelineItem => ({ ...n, type: "note" })),
    ...lead.stageHistory.map((s): TimelineItem => ({ ...s, type: "stage" })),
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div className="w-full min-h-screen bg-background">
      <div className="p-4 sm:p-6 space-y-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0"
        >
          <Link
            to="/leads"
            className="flex items-center gap-1.5 text-xs sm:text-sm text-text-muted hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Leads
          </Link>
          <div className="flex gap-2">
            {!isClosed && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowEdit(true)}
                className="text-xs sm:text-sm"
              >
                <Edit className="h-4 w-4" />
                Edit
              </Button>
            )}
            {!isClosed && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                className="text-xs sm:text-sm"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex flex-col sm:flex-row sm:items-start sm:gap-4 gap-2"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-text">
                {lead.clientName}
              </h1>
              <Badge
                variant={STAGE_VARIANT[lead.stage] ?? "outline"}
                className="text-xs"
              >
                {lead.stage}
              </Badge>
              {isClosed && (
                <Badge variant="secondary" className="text-xs">
                  Read-only
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              {lead.company}
            </p>
          </div>
          {(lead.estimatedDealValue ?? 0) > 0 && (
            <div className="flex items-center gap-1.5 text-lg sm:text-xl font-bold text-text shrink-0">
              <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-text-muted" />
              {formatCurrency(lead.estimatedDealValue!)}
            </div>
          )}
        </motion.div>

        <div className="grid gap-5 grid-cols-1 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1 space-y-4"
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm sm:text-base">Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs sm:text-sm">
                {[
                  { label: "Email", value: lead.contactEmail },
                  ...(lead.contactPhone
                    ? [{ label: "Phone", value: lead.contactPhone }]
                    : []),
                  { label: "Source", value: lead.source },
                  {
                    label: "Assigned To",
                    value: lead.assignedTo?.name || "Unassigned",
                  },
                ].map(({ label, value }) => (
                  <div key={label} className="overflow-hidden">
                    <span className="text-xs text-text-muted uppercase tracking-wide">
                      {label}
                    </span>
                    <p className="text-text font-medium mt-0.5 truncate">
                      {value}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm sm:text-base">
                  Requirement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs sm:text-sm text-text-subtle">
                  {lead.requirementSummary}
                </p>
                {lead.skillTags && lead.skillTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {lead.skillTags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="text-[10px] sm:text-xs"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {lead.stage === "Won" && lead.wonData && (
              <Card className="border-green-500/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-green-400">Won Deal</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div>
                    <span className="text-xs text-text-muted uppercase tracking-wide">
                      Deal Value
                    </span>
                    <p className="text-green-400 font-bold text-lg mt-0.5">
                      {formatCurrency(lead.wonData.dealValue)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-text-muted uppercase tracking-wide">
                      Success Factor
                    </span>
                    <p className="text-text mt-0.5">
                      {lead.wonData.successFactor}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-text-muted uppercase tracking-wide">
                      Closed
                    </span>
                    <p className="text-text mt-0.5">
                      {formatDate(lead.wonData.closedAt)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {lead.stage === "Lost" && lead.lostData && (
              <Card className="border-red-500/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-red-400">Lost Deal</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div>
                    <span className="text-xs text-text-muted uppercase tracking-wide">
                      Loss Reason
                    </span>
                    <p className="text-red-400 font-semibold mt-0.5">
                      {lead.lostData.reason}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-text-muted uppercase tracking-wide">
                      Closed
                    </span>
                    <p className="text-text mt-0.5">
                      {formatDate(lead.lostData.closedAt)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-2 space-y-4"
          >
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm sm:text-base">
                  Activity Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className="max-h-96 overflow-y-auto">
                <div className="space-y-0">
                  {timeline.map((item, i) => (
                    <div key={i} className="flex gap-3 pb-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${item.type === "note" ? "bg-indigo-500/20 ring-1 ring-indigo-500/30" : "bg-surface-2 ring-1 ring-border"}`}
                        >
                          {item.type === "note" ? (
                            <MessageSquare className="h-3.5 w-3.5 text-indigo-400" />
                          ) : (
                            <div className="h-1.5 w-1.5 rounded-full bg-text-muted" />
                          )}
                        </div>
                        {i < timeline.length - 1 && (
                          <div className="mt-1 w-px flex-1 bg-border min-h-[16px]" />
                        )}
                      </div>
                      <div className="flex-1 pb-2">
                        {item.type === "note" ? (
                          <>
                            <div className="flex items-center gap-2 mb-1.5">
                              <Avatar className="h-5 w-5">
                                <AvatarFallback className="text-[10px] bg-indigo-500/20 text-indigo-400">
                                  {getInitials(item.author?.name)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-xs font-medium text-text">
                                {item.author?.name || "Unknown"}
                              </span>
                              <span className="text-xs text-text-muted">
                                {formatRelativeTime(item.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm text-text-subtle bg-surface-2 rounded-lg p-3 border border-border">
                              {item.text}
                            </p>
                          </>
                        ) : (
                          <div className="flex items-center gap-2 pt-1">
                            <p className="text-xs text-text-muted">
                              Stage changed to{" "}
                              <Badge
                                variant={STAGE_VARIANT[item.stage] ?? "outline"}
                                className="text-[10px] px-1.5 py-0"
                              >
                                {item.stage}
                              </Badge>
                              {item.changedBy?.name && (
                                <span> by {item.changedBy.name}</span>
                              )}
                            </p>
                            <span className="text-xs text-text-muted ml-auto flex items-center gap-1 shrink-0">
                              <Clock className="h-3 w-3" />
                              {formatRelativeTime(item.createdAt)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {timeline.length === 0 && (
                    <p className="text-sm text-text-muted text-center py-4">
                      No activity yet
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {!isClosed && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Add Note</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddNote} className="space-y-3">
                    <Textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Add a note… (notes cannot be edited once saved)"
                      rows={3}
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={submitting || !noteText.trim()}
                    >
                      <MessageSquare className="h-4 w-4" />
                      {submitting ? "Saving…" : "Add Note"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>

        <LeadForm
          open={showEdit}
          onClose={() => setShowEdit(false)}
          lead={lead}
          salesUsers={salesUsers}
          onSaved={() => {
            setShowEdit(false);
            fetchLead();
          }}
        />
      </div>
    </div>
  );
}
