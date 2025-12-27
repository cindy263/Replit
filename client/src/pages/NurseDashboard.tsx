import { useState } from "react";
import { useComplaints, useUpdateComplaint } from "@/hooks/use-complaints";
import { UrgencyBadge } from "@/components/UrgencyBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { BrainCircuit, Loader2, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import type { Complaint } from "@shared/schema";

export default function NurseDashboard() {
  const { data: complaints, isLoading } = useComplaints('pending');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const selectedComplaint = complaints?.find(c => c.id === selectedId);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Nurse Triage Board</h1>
          <p className="text-slate-500 mt-1">Review AI analysis and assign urgency levels.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-3 py-1 bg-white">
            Pending: {complaints?.length || 0}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {complaints?.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-slate-300">
            <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900">All caught up!</h3>
            <p className="text-slate-500">No pending patients in the queue.</p>
          </div>
        ) : (
          complaints?.map((complaint) => (
            <ComplaintCard 
              key={complaint.id} 
              complaint={complaint} 
              onClick={() => setSelectedId(complaint.id)} 
            />
          ))
        )}
      </div>

      <TriageDialog 
        complaint={selectedComplaint} 
        open={!!selectedId} 
        onOpenChange={(open) => !open && setSelectedId(null)} 
      />
    </div>
  );
}

function ComplaintCard({ complaint, onClick }: { complaint: Complaint; onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="group bg-white rounded-2xl p-6 shadow-sm border border-slate-200 cursor-pointer transition-all hover:shadow-md hover:border-primary/50 relative overflow-hidden"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-lg text-slate-900">{complaint.patientName}</h3>
          <p className="text-xs text-slate-400 font-medium flex items-center gap-1 mt-1">
            <Clock className="h-3 w-3" />
            {complaint.createdAt ? format(new Date(complaint.createdAt), "h:mm a") : 'Just now'}
          </p>
        </div>
        {complaint.recommendedUrgency ? (
          <UrgencyBadge level={complaint.recommendedUrgency} />
        ) : (
          <Badge variant="secondary" className="animate-pulse bg-slate-100">Analyzing...</Badge>
        )}
      </div>
      
      <p className="text-slate-600 text-sm line-clamp-3 mb-4 min-h-[60px]">
        {complaint.description}
      </p>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
        <div className="flex items-center gap-2 text-primary font-medium">
          <BrainCircuit className="h-4 w-4" />
          AI Analysis Ready
        </div>
        <span className="text-xs font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-wider">
          Review Case &rarr;
        </span>
      </div>
    </div>
  );
}

function TriageDialog({ complaint, open, onOpenChange }: { complaint?: Complaint; open: boolean; onOpenChange: (open: boolean) => void }) {
  const updateMutation = useUpdateComplaint();
  const [urgency, setUrgency] = useState<string>("");
  const [summary, setSummary] = useState("");
  const [notes, setNotes] = useState("");

  if (!complaint) return null;

  // Sync state when complaint changes
  if (open && summary === "" && complaint.summary) {
    setSummary(complaint.summary);
    setUrgency(complaint.recommendedUrgency || "medium");
  }

  const handleTriage = () => {
    updateMutation.mutate({
      id: complaint.id,
      assignedUrgency: urgency as any,
      summary,
      nurseNotes: notes,
      status: "reviewed"
    }, {
      onSuccess: () => {
        onOpenChange(false);
        setSummary("");
        setNotes("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
        <DialogHeader className="p-6 pb-2 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-display">Triage Assessment</DialogTitle>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">Patient:</span>
              <span className="font-bold bg-slate-100 px-3 py-1 rounded-full">{complaint.patientName}</span>
            </div>
          </div>
          <DialogDescription>Review AI insights and finalize triage category.</DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-50/50">
          {/* Left Column: Patient Data & AI Analysis */}
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border shadow-sm">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Original Complaint</h4>
              <p className="text-slate-800 leading-relaxed">{complaint.description}</p>
            </div>

            <div className="bg-blue-50/50 p-5 rounded-xl border border-blue-100">
              <div className="flex items-center gap-2 mb-3 text-blue-700">
                <BrainCircuit className="h-5 w-5" />
                <h4 className="font-bold text-sm uppercase tracking-wider">AI Risk Analysis</h4>
              </div>
              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">
                {complaint.riskAnalysis || "Analysis pending..."}
              </p>
            </div>
          </div>

          {/* Right Column: Nurse Actions */}
          <div className="space-y-6">
             <div className="space-y-2">
              <Label className="text-slate-700 font-bold">Clinical Summary (Editable)</Label>
              <Textarea 
                value={summary} 
                onChange={(e) => setSummary(e.target.value)}
                className="bg-white min-h-[100px]"
              />
              <p className="text-xs text-slate-500">AI-generated summary. Edit if inaccurate.</p>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 font-bold">Assign Urgency</Label>
              <div className="flex items-center gap-4 p-4 bg-white rounded-xl border">
                <div className="flex-1">
                  <span className="text-xs font-semibold text-slate-500 uppercase block mb-1">AI Recommendation</span>
                  <UrgencyBadge level={complaint.recommendedUrgency} />
                </div>
                <div className="h-8 w-px bg-slate-200" />
                <div className="flex-1">
                   <Select value={urgency} onValueChange={setUrgency}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low (Green)</SelectItem>
                      <SelectItem value="medium">Medium (Yellow)</SelectItem>
                      <SelectItem value="high">High (Orange)</SelectItem>
                      <SelectItem value="critical">Critical (Red)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 font-bold">Nurse Notes</Label>
              <Textarea 
                placeholder="Add clinical observations..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="bg-white"
              />
            </div>
          </div>
        </div>

        <div className="p-6 bg-white border-t flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button 
            onClick={handleTriage} 
            disabled={updateMutation.isPending}
            className="bg-primary hover:bg-primary/90 px-8"
          >
            {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
            Confirm Triage
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
