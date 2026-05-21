import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { createLead, updateLead } from '@/lib/api';
import type { Lead, User, LeadSource } from '@/types/index';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const SOURCES: LeadSource[] = ['LinkedIn', 'Referral', 'Cold Outreach', 'Inbound', 'Other'];
const SKILL_SUGGESTIONS = ['React', 'Node.js', 'Java', 'Python', 'AWS', 'MongoDB', 'PostgreSQL', 'TypeScript', 'Vue.js', 'Docker'];

interface FormState {
  clientName: string;
  company: string;
  contactEmail: string;
  contactPhone: string;
  source: string;
  requirementSummary: string;
  skillTags: string[];
  estimatedDealValue: string;
  assignedTo: string;
}

const empty: FormState = {
  clientName: '', company: '', contactEmail: '', contactPhone: '',
  source: '', requirementSummary: '', skillTags: [], estimatedDealValue: '', assignedTo: '',
};

interface LeadFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  salesUsers?: User[];
  lead?: Lead | null;
}

export default function LeadForm({ open, onClose, onSaved, salesUsers = [], lead = null }: LeadFormProps) {
  const [form, setForm] = useState<FormState>(empty);
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (lead) {
      setForm({
        clientName: lead.clientName ?? '',
        company: lead.company ?? '',
        contactEmail: lead.contactEmail ?? '',
        contactPhone: lead.contactPhone ?? '',
        source: lead.source ?? '',
        requirementSummary: lead.requirementSummary ?? '',
        skillTags: lead.skillTags ?? [],
        estimatedDealValue: lead.estimatedDealValue?.toString() ?? '',
        assignedTo: lead.assignedTo?._id ?? '',
      });
    } else {
      setForm(empty);
    }
    setTagInput('');
  }, [lead, open]);

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const addTag = (tag: string) => {
    const t = tag.trim();
    if (t && !form.skillTags.includes(t)) setForm((f) => ({ ...f, skillTags: [...f.skillTags, t] }));
    setTagInput('');
  };

  const removeTag = (tag: string) => setForm((f) => ({ ...f, skillTags: f.skillTags.filter((t) => t !== tag) }));

  const handleTagKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientName || !form.company || !form.contactEmail || !form.source || !form.requirementSummary) {
      return toast.error('Please fill in all required fields');
    }
    setLoading(true);
    try {
      const payload: Record<string, unknown> = { ...form, estimatedDealValue: Number(form.estimatedDealValue) || 0 };
      if (!payload.assignedTo || payload.assignedTo === 'unassigned') {
        if (lead) payload.assignedTo = null;
        else delete payload.assignedTo;
      }
      if (lead) {
        await updateLead(lead._id, payload);
        toast.success('Lead updated');
      } else {
        await createLead(payload);
        toast.success('Lead created');
      }
      onSaved();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save lead';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{lead ? 'Edit Lead' : 'New Lead'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Client Name *</Label>
              <Input value={form.clientName} onChange={set('clientName')} placeholder="Jane Doe" />
            </div>
            <div className="space-y-1.5">
              <Label>Company *</Label>
              <Input value={form.company} onChange={set('company')} placeholder="Acme Corp" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" value={form.contactEmail} onChange={set('contactEmail')} placeholder="jane@acme.com" />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.contactPhone} onChange={set('contactPhone')} placeholder="+1-555-0000" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Source *</Label>
              <Select value={form.source} onValueChange={(v) => setForm((f) => ({ ...f, source: v }))}>
                <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                <SelectContent>
                  {SOURCES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Est. Deal Value ($)</Label>
              <Input type="number" value={form.estimatedDealValue} onChange={set('estimatedDealValue')} placeholder="50000" min="0" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Requirement Summary *</Label>
            <Textarea value={form.requirementSummary} onChange={set('requirementSummary')} placeholder="What does the client need?" rows={3} />
          </div>
          <div className="space-y-1.5">
            <Label>Skill Tags</Label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.skillTags.map((tag) => (
                <span key={tag} className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="hover:text-danger"><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
            <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={handleTagKey} placeholder="Type a skill and press Enter" />
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {SKILL_SUGGESTIONS.filter((s) => !form.skillTags.includes(s)).map((s) => (
                <button key={s} type="button" onClick={() => addTag(s)} className="rounded-full border border-border px-2 py-0.5 text-xs text-text-muted hover:border-primary hover:text-primary transition-colors">
                  + {s}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Assigned Sales Rep</Label>
            <Select value={form.assignedTo || 'unassigned'} onValueChange={(v) => setForm((f) => ({ ...f, assignedTo: v === 'unassigned' ? '' : v }))}>
              <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {salesUsers.map((u) => <SelectItem key={u._id} value={u._id}>{u.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Saving…' : lead ? 'Update Lead' : 'Create Lead'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
