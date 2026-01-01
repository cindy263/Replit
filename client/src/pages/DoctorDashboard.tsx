import { useState } from "react";
import { useComplaints, useUpdateComplaint } from "@/hooks/use-complaints";
import { UrgencyBadge } from "@/components/UrgencyBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { format } from "date-fns";
import { Search, Filter, Loader2, CheckCircle2, ClipboardCheck, Eye } from "lucide-react";
import type { Complaint } from "@shared/schema";

export default function DoctorDashboard() {
  const { data: complaints, isLoading } = useComplaints('reviewed');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  if (isLoading) return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const filtered = complaints?.filter(c => 
    c.patientName.toLowerCase().includes(search.toLowerCase()) ||
    c.summary?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Physician Review</h1>
          <p className="text-slate-500 mt-1">Review triaged cases and finalize intake.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search patients..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-white border-slate-200 focus:bg-white" 
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[200px]">Patient</TableHead>
              <TableHead>Clinical Summary</TableHead>
              <TableHead className="w-[150px]">Urgency</TableHead>
              <TableHead className="w-[150px]">Triage Time</TableHead>
              <TableHead className="w-[100px] text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered?.length === 0 ? (
               <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                  No reviewed cases waiting for physician sign-off.
                </TableCell>
              </TableRow>
            ) : (
              filtered?.map((complaint) => (
                <TableRow key={complaint.id} className="hover:bg-slate-50/50">
                  <TableCell className="font-medium">
                    <div className="font-bold text-slate-900">{complaint.patientName}</div>
                    <div className="text-xs text-slate-500">ID: #{complaint.id.toString().padStart(4, '0')}</div>
                  </TableCell>
                  <TableCell className="max-w-md truncate text-slate-600">
                    {complaint.summary}
                  </TableCell>
                  <TableCell>
                    <UrgencyBadge level={complaint.assignedUrgency} />
                  </TableCell>
                  <TableCell className="text-slate-500">
                    {complaint.createdAt && format(new Date(complaint.createdAt), "MMM d, h:mm a")}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => setSelectedId(complaint.id)}
                      className="gap-2"
                    >
                      <Eye className="h-4 w-4" /> Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ReviewDialog 
        complaint={complaints?.find(c => c.id === selectedId)} 
        open={!!selectedId} 
        onOpenChange={(open) => !open && setSelectedId(null)} 
      />
    </div>
  );
}

function ReviewDialog({ complaint, open, onOpenChange }: { complaint?: Complaint; open: boolean; onOpenChange: (open: boolean) => void }) {
  const updateMutation = useUpdateComplaint();
  const [notes, setNotes] = useState("");

  if (!complaint) return null;

  const handleFinalize = () => {
    updateMutation.mutate({
      id: complaint.id,
      doctorNotes: notes,
      status: "finalized"
    }, {
      onSuccess: () => {
        onOpenChange(false);
        setNotes("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <div>
              <DialogTitle className="text-2xl font-display text-slate-900">Patient Case Review</DialogTitle>
              <div className="flex items-center gap-3 mt-2">
                <h3 className="text-lg font-semibold">{complaint.patientName}</h3>
                <UrgencyBadge level={complaint.assignedUrgency} />
              </div>
            </div>
            <div className="text-right text-sm text-slate-500">
              <p>Received: {complaint.createdAt && format(new Date(complaint.createdAt), "h:mm a")}</p>
            </div>
          </div>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border">
                <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Nurse Notes</h4>
                <p className="text-sm text-slate-700">{complaint.nurseNotes || "No notes provided."}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border">
                <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Patient Vitals</h4>
                <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">Temp:</span>
                    <span className="font-medium">{complaint.temperature || "--"} °C</span>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">HR:</span>
                    <span className="font-medium">{complaint.heartRate || "--"} bpm</span>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">BP:</span>
                    <span className="font-medium">{complaint.bloodPressureSystolic || "--"}/{complaint.bloodPressureDiastolic || "--"}</span>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">SpO2:</span>
                    <span className="font-medium">{complaint.oxygenSaturation || "--"}%</span>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">Weight:</span>
                    <span className="font-medium">{complaint.weight || "--"} kg</span>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">Height:</span>
                    <span className="font-medium">{complaint.height || "--"} cm</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-xl border shadow-sm">
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Patient Intake Summary</h4>
              <p className="text-slate-900 font-medium leading-relaxed mb-4">
                {complaint.formattedSummary || `Patient ${complaint.patientName}, ${complaint.age} year old ${complaint.sex} complained of symptoms described below.`}
              </p>
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Clinical Detail</h4>
              <p className="text-slate-800 leading-relaxed">{complaint.summary}</p>
              {complaint.triageReason && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-1">Triage Classification Reason</h4>
                  <p className="text-sm text-slate-600 italic">{complaint.triageReason}</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900">Physician Notes</h4>
              <Textarea 
                placeholder="Add final clinical notes before consultation..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>
          <Button 
            onClick={handleFinalize} 
            disabled={updateMutation.isPending}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {updateMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ClipboardCheck className="mr-2 h-4 w-4" />}
            Finalize Intake
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
