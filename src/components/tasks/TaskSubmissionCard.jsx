import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Paperclip, Link as LinkIcon, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

const ALLOWED_EXT = [".zip", ".doc", ".docx", ".pdf", ".txt", ".ppt", ".pptx", ".xls", ".xlsx", ".rar"];
const MAX_SIZE = 25 * 1024 * 1024;

export default function TaskSubmissionCard({ task, submission, userId, onSaved }) {
  const [notes, setNotes] = useState(submission?.notes || "");
  const [link, setLink] = useState(submission?.link || "");
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const ext = "." + f.name.split(".").pop().toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      toast({ title: "Unsupported file type", description: `Allowed: ${ALLOWED_EXT.join(", ")}`, variant: "destructive" });
      return;
    }
    if (f.size > MAX_SIZE) {
      toast({ title: "File too large", description: "Maximum size is 25MB", variant: "destructive" });
      return;
    }
    setFile(f);
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      let file_url = submission?.file_url;
      let file_name = submission?.file_name;
      if (file) {
        const res = await base44.integrations.Core.UploadFile({ file });
        file_url = res.file_url;
        file_name = file.name;
      }
      const payload = { notes, link, file_url, file_name, status: "submitted" };
      if (submission) {
        await base44.entities.Submission.update(submission.id, payload);
      } else {
        await base44.entities.Submission.create({ task_id: task.id, course_id: task.course_id, user_id: userId, ...payload });
      }
      toast({ title: "Submission saved" });
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-heading font-bold">{task.title}</h3>
        {submission?.status === "submitted" && (
          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Submitted
          </Badge>
        )}
      </div>
      <p className="text-sm text-muted-foreground mb-4">{task.instructions}</p>
      <div className="space-y-3">
        <Textarea placeholder="Notes about your submission..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
        <div className="relative">
          <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-10" placeholder="https://... (optional link)" value={link} onChange={(e) => setLink(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm px-3 py-2 border border-dashed border-border rounded-lg cursor-pointer hover:bg-secondary transition-colors w-fit">
          <Paperclip className="w-4 h-4" />
          {file ? file.name : submission?.file_name || "Attach file (.zip/.doc/.pdf, max 25MB)"}
          <input type="file" className="hidden" onChange={handleFileChange} />
        </label>
        <Button onClick={handleSubmit} disabled={saving} className="font-medium">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : submission ? (
            "Update Submission"
          ) : (
            "Submit Task"
          )}
        </Button>
      </div>
    </div>
  );
}