import { useComplaints } from "@/hooks/use-complaints";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, Clock, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function PublicWaitingRoom() {
  const { data: complaints, isLoading } = useComplaints('pending');

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Sort by urgency then queue number
  const sortedComplaints = [...(complaints || [])].sort((a, b) => {
    const urgencyMap: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    const urgencyA = urgencyMap[a.recommendedUrgency || 'low'];
    const urgencyB = urgencyMap[b.recommendedUrgency || 'low'];
    if (urgencyA !== urgencyB) return urgencyA - urgencyB;
    return (a.queueNumber || 0) - (b.queueNumber || 0);
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-display font-bold text-slate-900 mb-4 flex items-center justify-center gap-3">
          <Users className="h-8 w-8 text-primary" />
          Live Waiting Room
        </h1>
        <p className="text-slate-500 text-lg">
          Please follow your queue number. Patients are seen based on clinical urgency.
        </p>
      </div>

      <div className="grid gap-4">
        {sortedComplaints.length === 0 ? (
          <Card className="border-dashed border-2 py-12 text-center">
            <p className="text-slate-400 font-medium text-lg">The waiting room is currently empty.</p>
          </Card>
        ) : (
          sortedComplaints.map((complaint, index) => {
            const isPriority = complaint.recommendedUrgency === 'critical' || complaint.recommendedUrgency === 'high';
            
            return (
              <motion.div
                key={complaint.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`overflow-hidden border-l-4 ${isPriority ? 'border-l-red-500 bg-red-50/30' : 'border-l-blue-500'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold shadow-sm ${isPriority ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-900'}`}>
                          #{complaint.queueNumber}
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-slate-900 mb-1">{complaint.patientName}</h3>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="text-xs uppercase tracking-wider font-bold">
                              {complaint.status}
                            </Badge>
                            {isPriority && (
                              <div className="flex items-center gap-1 text-red-600 font-bold text-xs uppercase tracking-widest">
                                <AlertCircle className="h-3 w-3 animate-pulse" />
                                Priority Case
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
                          <Clock className="h-4 w-4" />
                          Checked in {new Date(complaint.createdAt || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })
        )}
      </div>

      <div className="mt-12 p-6 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-4">
        <AlertCircle className="h-6 w-6 text-blue-600 mt-0.5" />
        <div>
          <h4 className="font-bold text-blue-900 mb-1">How Triage Works</h4>
          <p className="text-blue-800/80 text-sm leading-relaxed">
            Our AI-powered system automatically prioritizes patients with life-threatening symptoms. 
            Priority cases (marked in red) will always be seen first regardless of their check-in time. 
            We appreciate your patience as we ensure everyone receives the care they need.
          </p>
        </div>
      </div>
    </div>
  );
}
