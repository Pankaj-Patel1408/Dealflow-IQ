import { Response } from 'express';
import Lead, { LOSS_REASONS, PIPELINE_STAGES } from '../models/Lead.js';
import { AuthRequest, PipelineStage, LossReason } from '../types/index.js';

const CLOSED_STAGES: PipelineStage[] = ['Won', 'Lost'];
const EDITABLE_LEAD_FIELDS = [
  'clientName',
  'company',
  'contactEmail',
  'contactPhone',
  'source',
  'requirementSummary',
  'skillTags',
  'estimatedDealValue',
  'assignedTo',
] as const;

const isClosedStage = (stage: PipelineStage): boolean => CLOSED_STAGES.includes(stage);

const isPipelineStage = (stage: unknown): stage is PipelineStage =>
  typeof stage === 'string' && PIPELINE_STAGES.includes(stage as PipelineStage);

const editableLeadPayload = (body: Record<string, unknown>): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};
  for (const field of EDITABLE_LEAD_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      payload[field] = body[field];
    }
  }

  if (
    payload.assignedTo === '' ||
    payload.assignedTo === 'unassigned' ||
    payload.assignedTo === null
  ) {
    payload.assignedTo = null;
  }

  return payload;
};

const disallowedFields = (body: Record<string, unknown>, extras: string[] = []): string[] => {
  const allowed = new Set<string>([...EDITABLE_LEAD_FIELDS, ...extras]);
  return Object.keys(body).filter((field) => !allowed.has(field));
};

export const getLeads = async (req: AuthRequest, res: Response): Promise<void> => {
  const { stage, search } = req.query as { stage?: string; search?: string };
  const filter: Record<string, unknown> = {};
  if (stage) filter.stage = stage;
  if (search) {
    filter.$or = [
      { clientName: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
    ];
  }

  const leads = await Lead.find(filter)
    .populate('assignedTo', 'name email')
    .populate('notes.author', 'name')
    .sort({ lastActivityAt: -1 });

  res.json(leads);
};

export const getLead = async (req: AuthRequest, res: Response): Promise<void> => {
  const lead = await Lead.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('notes.author', 'name')
    .populate('stageHistory.changedBy', 'name');

  if (!lead) {
    res.status(404).json({ message: 'Lead not found' });
    return;
  }
  res.json(lead);
};

export const createLead = async (req: AuthRequest, res: Response): Promise<void> => {
  const blocked = disallowedFields(req.body as Record<string, unknown>);
  if (blocked.length > 0) {
    res.status(400).json({ message: `Read-only lead fields cannot be set: ${blocked.join(', ')}` });
    return;
  }

  const lead = await Lead.create({
    ...editableLeadPayload(req.body as Record<string, unknown>),
    stageHistory: [{ stage: 'Lead', changedBy: req.user!._id }],
    lastActivityAt: new Date(),
  });
  await lead.populate('assignedTo', 'name email');
  res.status(201).json(lead);
};

export const updateLead = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = req.body as Record<string, unknown>;
  const stage = body.stage as PipelineStage | undefined;
  const wonData = body.wonData as { dealValue?: number | string; successFactor?: string } | undefined;
  const lostData = body.lostData as { reason?: LossReason } | undefined;

  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    res.status(404).json({ message: 'Lead not found' });
    return;
  }

  if (isClosedStage(lead.stage)) {
    res.status(400).json({ message: 'Closed deals are read-only' });
    return;
  }

  const blocked = disallowedFields(body, ['stage', 'wonData', 'lostData']);
  if (blocked.length > 0) {
    res.status(400).json({ message: `Read-only lead fields cannot be updated: ${blocked.join(', ')}` });
    return;
  }

  if (stage !== undefined && !isPipelineStage(stage)) {
    res.status(400).json({ message: 'Invalid pipeline stage' });
    return;
  }

  if (stage && stage !== lead.stage) {
    if (stage === 'Won') {
      const dealValue = Number(wonData?.dealValue);
      const successFactor = wonData?.successFactor?.trim();
      if (!Number.isFinite(dealValue) || dealValue <= 0 || !successFactor) {
        res.status(400).json({ message: 'Deal value and success factor required to mark as Won' });
        return;
      }
      lead.wonData = { dealValue, successFactor, closedAt: new Date() };
    }
    if (stage === 'Lost') {
      const reason = lostData?.reason;
      if (!reason || !LOSS_REASONS.includes(reason)) {
        res.status(400).json({ message: 'A valid loss reason is required to mark as Lost' });
        return;
      }
      lead.lostData = { reason, closedAt: new Date() };
    }

    lead.stageHistory.push({ stage, changedBy: req.user!._id } as typeof lead.stageHistory[0]);
    lead.stage = stage;
  }

  lead.set(editableLeadPayload(body));
  if (stage || Object.keys(editableLeadPayload(body)).length > 0) {
    lead.lastActivityAt = new Date();
  }
  await lead.save();
  await lead.populate('assignedTo', 'name email');
  await lead.populate('notes.author', 'name');
  res.json(lead);
};

export const deleteLead = async (req: AuthRequest, res: Response): Promise<void> => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    res.status(404).json({ message: 'Lead not found' });
    return;
  }
  if (isClosedStage(lead.stage)) {
    res.status(400).json({ message: 'Closed deals are read-only and cannot be deleted' });
    return;
  }
  await lead.deleteOne();
  res.json({ message: 'Lead deleted' });
};

export const addNote = async (req: AuthRequest, res: Response): Promise<void> => {
  const { text } = req.body as { text: string };
  if (!text?.trim()) {
    res.status(400).json({ message: 'Note text is required' });
    return;
  }

  const lead = await Lead.findById(req.params.id);
  if (!lead) {
    res.status(404).json({ message: 'Lead not found' });
    return;
  }
  if (isClosedStage(lead.stage)) {
    res.status(400).json({ message: 'Closed deals are read-only' });
    return;
  }

  lead.notes.push({ text: text.trim(), author: req.user!._id } as typeof lead.notes[0]);
  lead.lastActivityAt = new Date();
  await lead.save();
  await lead.populate('notes.author', 'name');
  res.status(201).json(lead.notes[lead.notes.length - 1]);
};
