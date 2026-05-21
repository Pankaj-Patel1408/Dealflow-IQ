import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Briefcase, Calendar, Check, Edit2 } from "lucide-react";
import { motion } from "framer-motion";
import { getMyProfile, updateAvailability } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { formatDate, getInitials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { Developer, AvailabilityStatus } from "@/types/index";

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  "Free",
  "In Project",
  "Notice Period",
  "Unavailable",
];

const AVAILABILITY_META: Record<
  AvailabilityStatus,
  {
    variant: "success" | "default" | "warning" | "danger";
    description: string;
    dot: string;
  }
> = {
  Free: {
    variant: "success",
    description: "Available for new projects",
    dot: "bg-green-400",
  },
  "In Project": {
    variant: "default",
    description: "Currently engaged on a project",
    dot: "bg-indigo-400",
  },
  "Notice Period": {
    variant: "warning",
    description: "Serving notice, available soon",
    dot: "bg-amber-400",
  },
  Unavailable: {
    variant: "danger",
    description: "Not available at this time",
    dot: "bg-red-400",
  },
};

function ProfileSkeleton() {
  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <div>
        <Skeleton className="h-7 w-32 mb-2" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="glass rounded-xl p-6">
        <div className="flex items-start gap-4">
          <Skeleton className="h-16 w-16 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-36" />
            <Skeleton className="h-6 w-20 rounded-full mt-2" />
          </div>
        </div>
      </div>
      <div className="glass rounded-xl p-5 space-y-4">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-48" />
        <div className="flex gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-5 w-12 rounded-full" />
          ))}
        </div>
      </div>
      <div className="glass rounded-xl p-5 space-y-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    </div>
  );
}

export default function MyProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Developer | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [availability, setAvailability] = useState<AvailabilityStatus>("Free");
  const [availableFrom, setAvailableFrom] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchProfile = async () => {
    try {
      const { data } = await getMyProfile();
      setProfile(data);
      setAvailability(data.availability);
      setAvailableFrom(
        data.availableFrom ? data.availableFrom.split("T")[0] : "",
      );
    } catch {
      toast.error("Failed to load profile");
    }
  };

  useEffect(() => {
    fetchProfile().finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await updateAvailability(profile._id, {
        availability,
        availableFrom: availableFrom || null,
      });
      await fetchProfile();
      setEditing(false);
      toast.success("Availability updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <ProfileSkeleton />;
  if (!profile) return null;

  const meta = AVAILABILITY_META[profile.availability] ?? {
    variant: "secondary" as const,
    description: "",
    dot: "bg-slate-400",
  };

  return (
    <div className="w-full min-h-screen bg-background">
      <div className="p-4 sm:p-6 space-y-6 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-text">
            My Profile
          </h1>
          <p className="text-xs sm:text-sm text-text-muted mt-1">
            Manage your availability status
          </p>
        </motion.div>

        {/* Profile hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="relative shrink-0">
                  <Avatar className="h-12 w-12 sm:h-16 sm:w-16">
                    <AvatarFallback className="text-sm sm:text-xl font-bold bg-gradient-primary text-white">
                      {getInitials(user?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div
                    className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-background ${meta.dot}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-text">
                    {user?.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-text-muted truncate">
                    {profile.jobTitle}
                  </p>
                  <p className="text-xs text-text-muted mt-0.5 truncate">
                    {user?.email}
                  </p>
                  <div className="mt-2 sm:mt-3 flex items-start gap-2 flex-wrap">
                    <Badge variant={meta.variant} className="text-xs">
                      {profile.availability}
                    </Badge>
                    <p className="text-xs text-text-muted">
                      {meta.description}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Skills */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm sm:text-base">
                Skills &amp; Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-text-subtle">
                <Briefcase className="h-4 w-4 text-text-muted" />
                <span>{profile.experienceYears} years of experience</span>
              </div>
              {profile.skills && profile.skills.length > 0 && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-text-muted mb-2">
                    Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="text-[10px] sm:text-xs"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {profile.bio && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-text-muted mb-1">
                    About
                  </p>
                  <p className="text-xs sm:text-sm text-text-subtle">
                    {profile.bio}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Availability editor */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm sm:text-base">
                  Availability
                </CardTitle>
                {!editing && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditing(true)}
                    className="text-xs sm:text-sm"
                  >
                    <Edit2 className="h-4 w-4" />
                    Update
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {editing ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs uppercase tracking-wider text-text-muted">
                      Status
                    </Label>
                    <Select
                      value={availability}
                      onValueChange={(v) =>
                        setAvailability(v as AvailabilityStatus)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AVAILABILITY_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            <div className="flex items-center gap-2">
                              <div
                                className={`h-2 w-2 rounded-full ${AVAILABILITY_META[opt].dot}`}
                              />
                              {opt}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-text-muted">
                      {AVAILABILITY_META[availability]?.description}
                    </p>
                  </div>
                  {availability !== "Free" && (
                    <div className="space-y-1.5">
                      <Label className="text-xs uppercase tracking-wider text-text-muted">
                        Available From (optional)
                      </Label>
                      <Input
                        type="date"
                        value={availableFrom}
                        onChange={(e) => setAvailableFrom(e.target.value)}
                        min={new Date().toISOString().split("T")[0]}
                      />
                      <p className="text-xs text-text-muted">
                        Leave blank if not known
                      </p>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button onClick={handleSave} disabled={saving}>
                      <Check className="h-4 w-4" />
                      {saving ? "Saving…" : "Save Changes"}
                    </Button>
                    <Button variant="outline" onClick={() => setEditing(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                    <Badge variant={meta.variant} className="text-xs">
                      {profile.availability}
                    </Badge>
                  </div>
                  {profile.availableFrom && profile.availability !== "Free" && (
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm text-text-muted">
                      <Calendar className="h-4 w-4" />
                      Available from {formatDate(profile.availableFrom)}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
