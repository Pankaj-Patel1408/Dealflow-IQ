import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Trophy } from 'lucide-react';

interface WonData {
  dealValue: number;
  successFactor: string;
}

interface WonModalProps {
  open: boolean;
  onConfirm: (data: WonData) => void;
  onCancel: () => void;
}

export default function WonModal({ open, onConfirm, onCancel }: WonModalProps) {
  const [dealValue, setDealValue] = useState('');
  const [successFactor, setSuccessFactor] = useState('');

  const handleConfirm = () => {
    if (!dealValue || !successFactor.trim()) return;
    onConfirm({ dealValue: Number(dealValue), successFactor: successFactor.trim() });
    setDealValue('');
    setSuccessFactor('');
  };

  const handleCancel = () => {
    setDealValue('');
    setSuccessFactor('');
    onCancel();
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100">
              <Trophy className="h-4 w-4 text-success" />
            </div>
            <DialogTitle>Mark as Won</DialogTitle>
          </div>
          <DialogDescription>Record deal details before marking this lead as won.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Deal Value ($) *</Label>
            <Input type="number" placeholder="Enter final deal value" value={dealValue} onChange={(e) => setDealValue(e.target.value)} min="0" autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label>What made it successful? *</Label>
            <Textarea placeholder="e.g. Strong technical expertise, competitive pricing…" value={successFactor} onChange={(e) => setSuccessFactor(e.target.value)} rows={3} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleCancel}>Cancel</Button>
            <Button className="bg-success hover:bg-green-700" onClick={handleConfirm} disabled={!dealValue || !successFactor.trim()}>
              Confirm Win
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
