import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { XCircle } from 'lucide-react';
import type { LossReason } from '@/types/index';

const LOSS_REASONS: LossReason[] = [
  'Pricing', 'Skill Mismatch', 'Lost to Competition', 'Delayed Decision', 'Ghosted', 'Other',
];

interface LostModalProps {
  open: boolean;
  onConfirm: (data: { reason: LossReason }) => void;
  onCancel: () => void;
}

export default function LostModal({ open, onConfirm, onCancel }: LostModalProps) {
  const [reason, setReason] = useState<LossReason | ''>('');

  const handleConfirm = () => {
    if (!reason) return;
    onConfirm({ reason });
    setReason('');
  };

  const handleCancel = () => {
    setReason('');
    onCancel();
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100">
              <XCircle className="h-4 w-4 text-danger" />
            </div>
            <DialogTitle>Mark as Lost</DialogTitle>
          </div>
          <DialogDescription>Select a reason before marking this lead as lost.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Loss Reason *</Label>
            <Select value={reason} onValueChange={(v) => setReason(v as LossReason)}>
              <SelectTrigger><SelectValue placeholder="Select a reason" /></SelectTrigger>
              <SelectContent>
                {LOSS_REASONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleCancel}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirm} disabled={!reason}>Confirm Loss</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
