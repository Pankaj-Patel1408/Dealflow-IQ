import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import type { DragStartEvent, DragEndEvent } from "@dnd-kit/core";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { getLeads, updateLead, addNote } from "@/lib/api";
import { formatCurrency, formatRelativeTime, isInactive } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import WonModal from "@/components/pipeline/WonModal";
import LostModal from "@/components/pipeline/LostModal";
import { SkeletonKanbanCard } from "@/components/ui/skeleton";
import { Clock, DollarSign, MessageSquare, ExternalLink } from "lucide-react";
import type { Lead, PipelineStage, WonData, LostData } from "@/types/index";

const STAGES: PipelineStage[] = [
  "Lead",
  "Qualified",
  "Proposal Sent",
  "Negotiation",
  "Won",
  "Lost",
];

const STAGE_META: Record<
  PipelineStage,
  { header: string; dot: string; badge: string }
> = {
  Lead: {
    header: "bg-slate-500/10 border-slate-500/20",
    dot: "bg-slate-400",
    badge: "secondary",
  },
  Qualified: {
    header: "bg-indigo-500/10 border-indigo-500/20",
    dot: "bg-indigo-400",
    badge: "default",
  },
  "Proposal Sent": {
    header: "bg-violet-500/10 border-violet-500/20",
    dot: "bg-violet-400",
    badge: "purple",
  },
  Negotiation: {
    header: "bg-amber-500/10 border-amber-500/20",
    dot: "bg-amber-400",
    badge: "warning",
  },
  Won: {
    header: "bg-green-500/10 border-green-500/20",
    dot: "bg-green-400",
    badge: "success",
  },
  Lost: {
    header: "bg-red-500/10 border-red-500/20",
    dot: "bg-red-400",
    badge: "danger",
  },
};

interface KanbanCardProps {
  lead: Lead;
  isDragging: boolean;
  onAddNote: (lead: Lead) => void;
  onOpen: (id: string) => void;
}

function KanbanCard({ lead, isDragging, onAddNote, onOpen }: KanbanCardProps) {
  const inactive = isInactive(lead.lastActivityAt);
  const isClosed = ["Won", "Lost"].includes(lead.stage);
  return (
    <div
      className={`group relative rounded-xl border p-3 transition-all duration-200 select-none ${isDragging ? "opacity-30 scale-95" : ""} ${inactive ? "border-amber-500/40 bg-amber-500/5" : "border-border bg-surface-2 hover:border-indigo-500/30 hover:shadow-card-hover"} ${isClosed ? "opacity-60" : ""}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text truncate">
            {lead.clientName}
          </p>
          <p className="text-xs text-text-muted truncate">{lead.company}</p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpen(lead._id);
          }}
          className="shrink-0 opacity-0 group-hover:opacity-100 text-text-muted hover:text-indigo-400 transition-all"
          title="Open lead"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
      </div>

      {(lead.estimatedDealValue ?? 0) > 0 && (
        <div className="flex items-center gap-1 mb-2">
          <DollarSign className="h-3 w-3 text-text-muted" />
          <span className="text-xs font-medium text-text-subtle">
            {formatCurrency(lead.estimatedDealValue!)}
          </span>
        </div>
      )}

      {lead.skillTags && lead.skillTags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {lead.skillTags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-white/5 border border-border px-1.5 py-0.5 text-[10px] text-text-muted"
            >
              {tag}
            </span>
          ))}
          {lead.skillTags.length > 3 && (
            <span className="text-[10px] text-text-muted">
              +{lead.skillTags.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div
          className={`flex items-center gap-1 text-[10px] ${inactive ? "text-warning" : "text-text-muted"}`}
        >
          {inactive && <Clock className="h-3 w-3" />}
          {formatRelativeTime(lead.lastActivityAt)}
        </div>
        {!isClosed && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddNote(lead);
            }}
            className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-indigo-400 transition-all"
            title="Add note"
          >
            <MessageSquare className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

function DraggableCard({
  lead,
  onAddNote,
  onOpen,
}: Omit<KanbanCardProps, "isDragging">) {
  const isClosed = ["Won", "Lost"].includes(lead.stage);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: lead._id,
    disabled: isClosed,
  });
  return (
    <div
      ref={setNodeRef}
      {...(isClosed ? {} : { ...attributes, ...listeners })}
      className={isClosed ? "" : "cursor-grab active:cursor-grabbing"}
    >
      <KanbanCard
        lead={lead}
        isDragging={isDragging}
        onAddNote={onAddNote}
        onOpen={onOpen}
      />
    </div>
  );
}

function DroppableColumn({
  stage,
  children,
}: {
  stage: PipelineStage;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl min-h-[200px] transition-all duration-200 ${isOver ? "ring-2 ring-indigo-500/40 bg-indigo-500/5" : ""}`}
    >
      {children}
    </div>
  );
}

interface PendingMove {
  leadId: string;
  stage: PipelineStage;
}

export default function Pipeline() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingMove, setPendingMove] = useState<PendingMove | null>(null);
  const [wonModalOpen, setWonModalOpen] = useState(false);
  const [lostModalOpen, setLostModalOpen] = useState(false);
  const [noteModal, setNoteModal] = useState<Lead | null>(null);
  const [noteText, setNoteText] = useState("");
  const [noteSubmitting, setNoteSubmitting] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );
  const fetchLeads = useCallback(async () => {
    const { data } = await getLeads();
    setLeads(data);
  }, []);
  useEffect(() => {
    fetchLeads().finally(() => setLoading(false));
  }, [fetchLeads]);

  const leadsByStage = STAGES.reduce<Record<string, Lead[]>>((acc, stage) => {
    acc[stage] = leads.filter((l) => l.stage === stage);
    return acc;
  }, {});
  const activeLead = leads.find((l) => l._id === activeId);

  const handleDragStart = ({ active }: DragStartEvent) =>
    setActiveId(active.id as string);

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    if (!over) return;
    const lead = leads.find((l) => l._id === active.id);
    const newStage = over.id as PipelineStage;
    if (!lead || lead.stage === newStage) return;
    if (newStage === "Won") {
      setPendingMove({ leadId: lead._id, stage: "Won" });
      setWonModalOpen(true);
      return;
    }
    if (newStage === "Lost") {
      setPendingMove({ leadId: lead._id, stage: "Lost" });
      setLostModalOpen(true);
      return;
    }
    await commitMove(lead._id, { stage: newStage });
  };

  const commitMove = async (
    leadId: string,
    payload: Partial<Lead> & { wonData?: WonData; lostData?: LostData },
  ) => {
    setLeads((prev) =>
      prev.map((l) => (l._id === leadId ? { ...l, ...payload } : l)),
    );
    try {
      await updateLead(leadId, payload);
      await fetchLeads();
      toast.success(`Moved to ${payload.stage}`);
    } catch (err: unknown) {
      await fetchLeads();
      toast.error(err instanceof Error ? err.message : "Failed to move lead");
    }
  };

  const handleWonConfirm = async (wonData: {
    dealValue: number;
    successFactor: string;
  }) => {
    setWonModalOpen(false);
    if (!pendingMove) return;
    await commitMove(pendingMove.leadId, {
      stage: "Won",
      wonData: wonData as WonData,
    });
    setPendingMove(null);
  };

  const handleLostConfirm = async (lostData: {
    reason: LostData["reason"];
  }) => {
    setLostModalOpen(false);
    if (!pendingMove) return;
    await commitMove(pendingMove.leadId, {
      stage: "Lost",
      lostData: { ...lostData, closedAt: new Date().toISOString() },
    });
    setPendingMove(null);
  };

  const handleModalCancel = () => {
    setWonModalOpen(false);
    setLostModalOpen(false);
    setPendingMove(null);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim() || !noteModal) return;
    setNoteSubmitting(true);
    try {
      await addNote(noteModal._id, noteText);
      setNoteText("");
      setNoteModal(null);
      await fetchLeads();
      toast.success("Note added");
    } catch {
      toast.error("Failed to add note");
    } finally {
      setNoteSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-background">
      <div className="p-4 sm:p-6 space-y-5">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-text">Pipeline</h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Drag &amp; drop leads between stages
          </p>
        </motion.div>

        {loading ? (
          <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-4">
            {STAGES.map((stage) => (
              <div
                key={stage}
                className="flex flex-col w-48 sm:w-56 lg:w-64 shrink-0"
              >
                <div className="flex items-center justify-between rounded-t-xl px-3 py-2.5 border border-border bg-surface-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-text-muted" />
                    <span className="text-xs font-semibold text-text-muted truncate">
                      {stage}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  {[0, 1, 2].map((i) => (
                    <SkeletonKanbanCard key={i} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            {/* Mobile/Tablet View - Grid with horizontal scroll */}
            <div className="md:hidden flex gap-2 overflow-x-auto pb-4 scrollbar-thin">
              {STAGES.map((stage) => {
                const meta = STAGE_META[stage];
                const stageLeads = leadsByStage[stage] ?? [];
                const totalValue = stageLeads.reduce(
                  (sum, l) => sum + (l.estimatedDealValue ?? 0),
                  0,
                );
                return (
                  <motion.div
                    key={stage}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: STAGES.indexOf(stage) * 0.05 }}
                    className="flex flex-col w-48 shrink-0"
                  >
                    <div
                      className={`flex items-center justify-between rounded-t-xl px-3 py-2 border ${meta.header} mb-0`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`h-2 w-2 rounded-full shrink-0 ${meta.dot}`}
                        />
                        <span className="text-xs font-semibold text-text truncate">
                          {stage}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {totalValue > 0 && (
                          <span className="text-[10px] text-text-muted whitespace-nowrap">
                            ${Math.round(totalValue / 1000)}k
                          </span>
                        )}
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-text">
                          {stageLeads.length}
                        </span>
                      </div>
                    </div>
                    <DroppableColumn stage={stage}>
                      <div className="flex flex-col gap-2 p-2 pt-2 flex-1 border-x border-b border-border rounded-b-xl bg-surface/30">
                        {stageLeads.map((lead) => (
                          <DraggableCard
                            key={lead._id}
                            lead={lead}
                            onAddNote={(l) => {
                              setNoteModal(l);
                              setNoteText("");
                            }}
                            onOpen={(id) => navigate(`/leads/${id}`)}
                          />
                        ))}
                        {stageLeads.length === 0 && (
                          <div className="flex items-center justify-center h-12 rounded-lg border-2 border-dashed border-border/50 text-[10px] text-text-muted">
                            Drop here
                          </div>
                        )}
                      </div>
                    </DroppableColumn>
                  </motion.div>
                );
              })}
            </div>

            {/* Desktop View */}
            <div className="hidden md:flex gap-3 overflow-x-auto pb-4 scrollbar-thin max-w-7xl mx-auto">
              {STAGES.map((stage) => {
                const meta = STAGE_META[stage];
                const stageLeads = leadsByStage[stage] ?? [];
                const totalValue = stageLeads.reduce(
                  (sum, l) => sum + (l.estimatedDealValue ?? 0),
                  0,
                );
                return (
                  <motion.div
                    key={stage}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: STAGES.indexOf(stage) * 0.05 }}
                    className="flex flex-col w-64 lg:w-72 shrink-0"
                  >
                    <div
                      className={`flex items-center justify-between rounded-t-xl px-3 py-2.5 border ${meta.header} mb-0`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${meta.dot}`} />
                        <span className="text-xs font-semibold text-text">
                          {stage}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {totalValue > 0 && (
                          <span className="text-[10px] text-text-muted">
                            ${Math.round(totalValue / 1000)}k
                          </span>
                        )}
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-text">
                          {stageLeads.length}
                        </span>
                      </div>
                    </div>
                    <DroppableColumn stage={stage}>
                      <div className="flex flex-col gap-2 p-2 pt-2 flex-1 border-x border-b border-border rounded-b-xl bg-surface/30">
                        {stageLeads.map((lead) => (
                          <DraggableCard
                            key={lead._id}
                            lead={lead}
                            onAddNote={(l) => {
                              setNoteModal(l);
                              setNoteText("");
                            }}
                            onOpen={(id) => navigate(`/leads/${id}`)}
                          />
                        ))}
                        {stageLeads.length === 0 && (
                          <div className="flex items-center justify-center h-16 rounded-lg border-2 border-dashed border-border/50 text-xs text-text-muted">
                            Drop here
                          </div>
                        )}
                      </div>
                    </DroppableColumn>
                  </motion.div>
                );
              })}
            </div>

            <DragOverlay dropAnimation={null}>
              {activeLead && (
                <div className="w-48 sm:w-56 lg:w-64 rotate-2 scale-105 opacity-95 shadow-glow">
                  <KanbanCard
                    lead={activeLead}
                    isDragging={false}
                    onAddNote={() => {}}
                    onOpen={() => {}}
                  />
                </div>
              )}
            </DragOverlay>
          </DndContext>
        )}

        <WonModal
          open={wonModalOpen}
          onConfirm={handleWonConfirm}
          onCancel={handleModalCancel}
        />
        <LostModal
          open={lostModalOpen}
          onConfirm={handleLostConfirm}
          onCancel={handleModalCancel}
        />

        <Dialog open={!!noteModal} onOpenChange={() => setNoteModal(null)}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-base sm:text-lg">
                Add Note — {noteModal?.clientName}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddNote} className="space-y-3 mt-2">
              <Textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Note… (cannot be edited once saved)"
                rows={4}
                autoFocus
                className="text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setNoteModal(null)}
                  className="text-sm"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={noteSubmitting || !noteText.trim()}
                  className="text-sm"
                >
                  <MessageSquare className="h-4 w-4" />
                  {noteSubmitting ? "Saving…" : "Add Note"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
