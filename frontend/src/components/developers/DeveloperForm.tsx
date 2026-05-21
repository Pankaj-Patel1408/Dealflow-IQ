import React, { useState } from 'react';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { createUser } from '@/lib/api';
import type { Credentials, UserRole } from '@/types/index';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const SKILL_SUGGESTIONS = ['React', 'Node.js', 'Java', 'Python', 'AWS', 'MongoDB', 'TypeScript', 'Vue.js', 'Docker', 'Kubernetes', 'Flutter'];

interface FormState {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  jobTitle: string;
  skills: string[];
  experienceYears: string;
  bio: string;
}

const empty: FormState = {
  name: '', email: '', password: '', role: 'developer', jobTitle: 'Software Developer',
  skills: [], experienceYears: '', bio: '',
};

interface DeveloperFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: (credentials: Credentials) => void;
}

export default function DeveloperForm({ open, onClose, onSaved }: DeveloperFormProps) {
  const [form, setForm] = useState<FormState>(empty);
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);

  const reset = () => { setForm(empty); setTagInput(''); };

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const addSkill = (skill: string) => {
    const s = skill.trim();
    if (s && !form.skills.includes(s)) setForm((f) => ({ ...f, skills: [...f.skills, s] }));
    setTagInput('');
  };

  const removeSkill = (s: string) => setForm((f) => ({ ...f, skills: f.skills.filter((x) => x !== s) }));

  const handleTagKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill(tagInput); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) return toast.error('Name and email are required');
    setLoading(true);
    try {
      const payload =
        form.role === 'developer'
          ? { ...form, experienceYears: Number(form.experienceYears) || 0 }
          : { name: form.name, email: form.email, password: form.password, role: form.role };
      const { data } = await createUser(payload);
      toast.success(form.role === 'developer' ? 'Developer account added' : 'Sales account added');
      reset();
      onSaved(data.credentials);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to add team member';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => { onClose(); reset(); }}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Team Member</DialogTitle>
          <DialogDescription>Creates login credentials and assigns the account role.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input value={form.name} onChange={set('name')} placeholder="Priya Sharma" />
            </div>
            <div className="space-y-1.5">
              <Label>Role *</Label>
              <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v as UserRole }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="developer">Developer</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" value={form.email} onChange={set('email')} placeholder="priya@company.com" />
            </div>
            <div className="space-y-1.5">
              <Label>Password (optional)</Label>
              <Input type="text" value={form.password} onChange={set('password')} placeholder="Auto-generated if blank" />
            </div>
          </div>

          {form.role === 'developer' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Job Title</Label>
                  <Input value={form.jobTitle} onChange={set('jobTitle')} placeholder="Full Stack Developer" />
                </div>
                <div className="space-y-1.5">
                  <Label>Experience (years)</Label>
                  <Input type="number" value={form.experienceYears} onChange={set('experienceYears')} placeholder="3" min="0" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Skills</Label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {form.skills.map((s) => (
                    <span key={s} className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                      {s}
                      <button type="button" onClick={() => removeSkill(s)} className="hover:text-danger"><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                </div>
                <Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={handleTagKey} placeholder="Type a skill and press Enter" />
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {SKILL_SUGGESTIONS.filter((s) => !form.skills.includes(s)).map((s) => (
                    <button key={s} type="button" onClick={() => addSkill(s)} className="rounded-full border border-border px-2 py-0.5 text-xs text-text-muted hover:border-primary hover:text-primary transition-colors">
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Bio</Label>
                <Textarea value={form.bio} onChange={set('bio')} placeholder="Brief description…" rows={2} />
              </div>
            </>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => { onClose(); reset(); }}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Adding…' : 'Add Team Member'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
