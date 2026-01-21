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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { format } from "date-fns";
import { BrainCircuit, Loader2, CheckCircle, Clock, AlertTriangle, ChevronDown, AlertCircle } from "lucide-react";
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
  const isPriority = complaint.recommendedUrgency === 'critical' || complaint.recommendedUrgency === 'high';

  return (
    <div 
      onClick={onClick}
      className="group bg-white rounded-2xl p-6 shadow-sm border border-slate-200 cursor-pointer transition-all hover:shadow-md hover:border-primary/50 relative overflow-hidden"
    >
      {isPriority && (
        <div className="absolute top-0 left-0 w-1 h-full bg-red-500 animate-pulse" />
      )}
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-mono font-bold bg-slate-50">#{complaint.queueNumber}</Badge>
            <h3 className="font-bold text-lg text-slate-900">{complaint.patientName}</h3>
            {isPriority && (
              <div className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            )}
          </div>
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
  const [vitals, setVitals] = useState({
    temp: "",
    weight: "",
    height: "",
    bps: "",
    bpd: "",
    hr: "",
    rr: "",
    spo2: ""
  });
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    complaint: false,
    riskFlags: false,
    analysis: false,
  });

  if (!complaint) return null;

  // Sync state when complaint changes
  if (open && summary === "" && complaint.summary) {
    setSummary(complaint.summary);
    setUrgency(complaint.recommendedUrgency || "medium");
  }

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleTriage = () => {
    updateMutation.mutate({
      id: complaint.id,
      assignedUrgency: urgency as any,
      summary,
      nurseNotes: notes,
      temperature: vitals.temp,
      weight: vitals.weight,
      height: vitals.height,
      bloodPressureSystolic: vitals.bps ? parseInt(vitals.bps) : undefined,
      bloodPressureDiastolic: vitals.bpd ? parseInt(vitals.bpd) : undefined,
      heartRate: vitals.hr ? parseInt(vitals.hr) : undefined,
      respiratoryRate: vitals.rr ? parseInt(vitals.rr) : undefined,
      oxygenSaturation: vitals.spo2 ? parseInt(vitals.spo2) : undefined,
      status: "reviewed"
    }, {
      onSuccess: () => {
        onOpenChange(false);
        setSummary("");
        setNotes("");
        setVitals({
          temp: "",
          weight: "",
          height: "",
          bps: "",
          bpd: "",
          hr: "",
          rr: "",
          spo2: ""
        });
      }
    });
  };

  const hasRiskFlags = Array.isArray(complaint.riskFlags) && complaint.riskFlags.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden flex flex-col p-0 gap-0">
        {/* Header */}
        <DialogHeader className="px-6 py-5 border-b bg-gradient-to-r from-blue-50 to-slate-50">
          <div className="flex items-center justify-between gap-4">
            <div>
              <DialogTitle className="text-2xl font-display">Patient Triage Review</DialogTitle>
              <DialogDescription className="text-base mt-1">Review AI summary and finalize triage assignment.</DialogDescription>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 font-medium">PATIENT ID</p>
              <p className="text-lg font-bold text-slate-900">{complaint.patientName}</p>
            </div>
          </div>
        </DialogHeader>

        {/* Two-Pane Layout */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-3 gap-0">
          {/* LEFT PANE: AI Summary & Analysis */}
          <ScrollArea className="lg:col-span-2 border-r bg-white">
            <div className="p-6 space-y-4">
              {/* AI Recommended Urgency - Essential Info First */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 p-5 rounded-xl">
                <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-2">AI Recommendation</p>
                <div className="flex items-baseline gap-3">
                  <UrgencyBadge level={complaint.recommendedUrgency} />
                  <span className="text-sm text-blue-900 font-medium">
                    Reason: {complaint.triageReason || "Standard clinical assessment"}
                  </span>
                </div>
              </div>

              {/* Patient Summary */}
              <div className="bg-white border border-slate-200 p-5 rounded-xl">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Patient Intake Summary</p>
                <div className="text-slate-800 font-medium leading-relaxed">
                  {complaint.formattedSummary || `Patient ${complaint.patientName}, ${complaint.age} year old ${complaint.sex} complained of symptoms described below.`}
                </div>
              </div>

              {/* Risk Flags - High Priority */}
              {hasRiskFlags && (
                <div className={`border rounded-xl overflow-hidden ${
                  Array.isArray(complaint.emergencyFlagsDetected) && complaint.emergencyFlagsDetected.length > 0 ? 'border-orange-300 bg-orange-50' : 'border-amber-200 bg-amber-50'
                }`}>
                  <Collapsible defaultOpen={true}>
                    <CollapsibleTrigger asChild>
                      <button className="w-full px-5 py-4 flex items-center justify-between hover:opacity-80 transition-opacity">
                        <div className="flex items-center gap-3">
                          <AlertCircle className={`h-5 w-5 ${
                            Array.isArray(complaint.emergencyFlagsDetected) && complaint.emergencyFlagsDetected.length > 0 ? 'text-orange-600' : 'text-amber-600'
                          }`} />
                          <div className="text-left">
                            <p className={`text-sm font-bold ${
                              Array.isArray(complaint.emergencyFlagsDetected) && complaint.emergencyFlagsDetected.length > 0 ? 'text-orange-900' : 'text-amber-900'
                            }`}>
                              {Array.isArray(complaint.emergencyFlagsDetected) && complaint.emergencyFlagsDetected.length > 0 ? 'Emergency Flags Detected' : 'Risk Indicators Present'}
                            </p>
                            <p className={`text-xs ${
                              Array.isArray(complaint.emergencyFlagsDetected) && complaint.emergencyFlagsDetected.length > 0 ? 'text-orange-700' : 'text-amber-700'
                            }`}>
                              {(complaint.riskFlags as string[])?.length} flag(s)
                            </p>
                          </div>
                        </div>
                        <ChevronDown className="h-4 w-4 transition-transform" />
                      </button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="border-t border-inherit px-5 py-4 space-y-2">
                      {(complaint.riskFlags as string[])?.map((flag, idx) => (
                        <div key={idx} className={`flex items-start gap-2 text-sm ${
                          Array.isArray(complaint.emergencyFlagsDetected) && complaint.emergencyFlagsDetected.length > 0 ? 'text-orange-800' : 'text-amber-800'
                        }`}>
                          <span className="mt-1">•</span>
                          <span>{flag}</span>
                        </div>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                </div>
              )}

              {/* Original Complaint */}
              <Collapsible open={expandedSections.complaint} onOpenChange={() => toggleSection('complaint')}>
                <CollapsibleTrigger asChild>
                  <button className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900">Patient's Original Complaint</p>
                    <ChevronDown className={`h-4 w-4 transition-transform ${expandedSections.complaint ? 'rotate-180' : ''}`} />
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent className="px-5 py-4 border-l-4 border-slate-300 bg-white mt-2">
                  <p className="text-slate-700 leading-relaxed text-sm">{complaint.description}</p>
                </CollapsibleContent>
              </Collapsible>

              {/* AI Risk Analysis */}
              <Collapsible open={expandedSections.analysis} onOpenChange={() => toggleSection('analysis')}>
                <CollapsibleTrigger asChild>
                  <button className="w-full px-5 py-4 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BrainCircuit className="h-4 w-4 text-blue-600" />
                      <p className="text-sm font-semibold text-blue-900">AI Risk Analysis</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-blue-600 transition-transform ${expandedSections.analysis ? 'rotate-180' : ''}`} />
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent className="px-5 py-4 border-l-4 border-blue-300 bg-blue-50 mt-2">
                  <div className="text-slate-700 leading-relaxed text-sm whitespace-pre-line">
                    {complaint.riskAnalysis || "Analysis pending..."}
                  </div>
                </CollapsibleContent>
              </Collapsible>

              {/* Extracted Symptoms */}
              {Array.isArray(complaint.symptoms) && complaint.symptoms.length > 0 && (
                <Collapsible>
                  <CollapsibleTrigger asChild>
                    <button className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-900">Extracted Symptoms ({complaint.symptoms.length})</p>
                      <ChevronDown className="h-4 w-4 transition-transform" />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="px-5 py-4 bg-white mt-2 border border-slate-200 rounded-xl">
                    <div className="flex flex-wrap gap-2">
                      {(complaint.symptoms as string[]).map((symptom, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {symptom}
                        </Badge>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )}
            </div>
          </ScrollArea>

          {/* RIGHT PANE: Decision Controls */}
          <div className="bg-white lg:bg-slate-50 border-t lg:border-t-0 overflow-y-auto">
            <ScrollArea className="h-full">
              <div className="p-6 space-y-6">
                {/* Urgency Decision - Primary Action */}
                <div className="space-y-3">
                  <Label className="text-base font-bold text-slate-900">Assign Urgency Level</Label>
                  <Select value={urgency} onValueChange={setUrgency}>
                    <SelectTrigger className="h-12 bg-white border-2 border-slate-300 focus:border-blue-500">
                      <SelectValue placeholder="Select urgency level..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-green-500" />
                          Low (Routine Care)
                        </div>
                      </SelectItem>
                      <SelectItem value="medium">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-yellow-500" />
                          Medium (Priority)
                        </div>
                      </SelectItem>
                      <SelectItem value="high">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-orange-500" />
                          High (Urgent)
                        </div>
                      </SelectItem>
                      <SelectItem value="critical">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-red-500" />
                          Critical (Emergency)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-slate-500">AI suggests: <strong>{complaint.recommendedUrgency}</strong></p>
                </div>

                {/* Clinical Summary */}
                <div className="space-y-3">
                  <Label className="text-base font-bold text-slate-900">Clinical Summary</Label>
                  <Textarea
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Review and edit the AI summary as needed..."
                    className="min-h-[120px] bg-white border-2 border-slate-300 focus:border-blue-500 resize-none text-sm"
                    data-testid="textarea-clinical-summary"
                  />
                  <p className="text-xs text-slate-500">Edit if needed before sending to physician.</p>
                </div>

                {/* Nurse Notes */}
                <div className="space-y-3">
                  <Label className="text-base font-bold text-slate-900">Nurse Notes</Label>
                  <Textarea
                    placeholder="Add clinical observations, physical exam findings, or override reasons..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="min-h-[100px] bg-white border-2 border-slate-300 focus:border-blue-500 resize-none text-sm"
                    data-testid="textarea-nurse-notes"
                  />
                  <p className="text-xs text-slate-500">Required if overriding AI recommendation.</p>
                </div>

                {/* Patient Vitals */}
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <Label className="text-base font-bold text-slate-900">Clinical Vitals</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="temp" className="text-xs font-semibold uppercase text-slate-500">Temp (°C)</Label>
                      <Input id="temp" value={vitals.temp} onChange={(e) => setVitals({...vitals, temp: e.target.value})} placeholder="36.5" className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="hr" className="text-xs font-semibold uppercase text-slate-500">Heart Rate (bpm)</Label>
                      <Input id="hr" type="number" value={vitals.hr} onChange={(e) => setVitals({...vitals, hr: e.target.value})} placeholder="72" className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="bps" className="text-xs font-semibold uppercase text-slate-500">BP Systolic</Label>
                      <Input id="bps" type="number" value={vitals.bps} onChange={(e) => setVitals({...vitals, bps: e.target.value})} placeholder="120" className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="bpd" className="text-xs font-semibold uppercase text-slate-500">BP Diastolic</Label>
                      <Input id="bpd" type="number" value={vitals.bpd} onChange={(e) => setVitals({...vitals, bpd: e.target.value})} placeholder="80" className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="weight" className="text-xs font-semibold uppercase text-slate-500">Weight (kg)</Label>
                      <Input id="weight" value={vitals.weight} onChange={(e) => setVitals({...vitals, weight: e.target.value})} placeholder="70" className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="height" className="text-xs font-semibold uppercase text-slate-500">Height (cm)</Label>
                      <Input id="height" value={vitals.height} onChange={(e) => setVitals({...vitals, height: e.target.value})} placeholder="175" className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="rr" className="text-xs font-semibold uppercase text-slate-500">Resp Rate</Label>
                      <Input id="rr" type="number" value={vitals.rr} onChange={(e) => setVitals({...vitals, rr: e.target.value})} placeholder="16" className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="spo2" className="text-xs font-semibold uppercase text-slate-500">SpO2 (%)</Label>
                      <Input id="spo2" type="number" value={vitals.spo2} onChange={(e) => setVitals({...vitals, spo2: e.target.value})} placeholder="98" className="bg-white" />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3 pt-4 border-t border-slate-200">
                  <Button
                    onClick={handleTriage}
                    disabled={updateMutation.isPending || !urgency}
                    className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-semibold gap-2"
                    data-testid="button-accept-triage"
                  >
                    {updateMutation.isPending ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Processing...</>
                    ) : (
                      <><CheckCircle className="h-4 w-4" /> Accept Triage</>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    className="w-full h-10"
                    data-testid="button-cancel-triage"
                  >
                    Cancel Review
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
