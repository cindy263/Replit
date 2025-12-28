import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, Users, Clock, AlertCircle, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function OperationsManager() {
  const { logout } = useAuth();
  const [, setLocation] = useLocation();
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/operations/stats"],
    refetchInterval: 5000,
  });

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  if (isLoading) {
    return <div className="p-8 text-center">Loading operations data...</div>;
  }

  if (!stats) {
    return <div className="p-8 text-center text-muted-foreground">No data available</div>;
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header with Logout */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold" data-testid="text-title">Hospital Operations Dashboard</h1>
            <p className="text-muted-foreground mt-2">Patient Flow & Wait Time Management</p>
          </div>
          <Button
            variant="ghost"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Patients */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Total Patients</p>
                <p className="text-3xl font-bold mt-2" data-testid="text-total-patients">{stats.totalPatients}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500 opacity-20" />
            </div>
          </Card>

          {/* Avg Wait to Nurse */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Avg Wait to Nurse</p>
                <p className="text-3xl font-bold mt-2" data-testid="text-wait-nurse">{stats.averageWaitTimeToNurse} min</p>
              </div>
              <Clock className="w-8 h-8 text-green-500 opacity-20" />
            </div>
          </Card>

          {/* Avg Wait to Doctor */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Avg Wait to Doctor</p>
                <p className="text-3xl font-bold mt-2" data-testid="text-wait-doctor">{stats.averageWaitTimeToDcotor} min</p>
              </div>
              <Clock className="w-8 h-8 text-orange-500 opacity-20" />
            </div>
          </Card>

          {/* Emergency Count */}
          <Card className="p-6 border-red-200 dark:border-red-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Emergency Cases</p>
                <p className="text-3xl font-bold mt-2 text-red-600" data-testid="text-emergency-count">{stats.emergencyCount}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Patient Status Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Breakdown */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Patient Status Breakdown
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Pending Review</span>
                <Badge variant="outline" data-testid="badge-pending">{stats.patientsByStatus.pending}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Under Review</span>
                <Badge variant="secondary" data-testid="badge-reviewed">{stats.patientsByStatus.reviewed}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Finalized</span>
                <Badge data-testid="badge-finalized">{stats.patientsByStatus.finalized}</Badge>
              </div>
            </div>
          </Card>

          {/* Triage Distribution */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Triage Category Distribution
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Routine</span>
                <Badge variant="outline" data-testid="badge-routine">{stats.routineCount}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Priority</span>
                <Badge variant="secondary" data-testid="badge-priority">{stats.priorityCount}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Emergency</span>
                <Badge className="bg-red-600 text-white" data-testid="badge-emergency">{stats.emergencyCount}</Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Operations Insights */}
        <Card className="p-6 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-900">
          <h3 className="font-semibold mb-3 text-blue-900 dark:text-blue-100">Operations Insights</h3>
          <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
            <p>• Current patient queue: <strong data-testid="text-queue-count">{stats.patientsByStatus.pending}</strong> pending reviews</p>
            <p>• Hospital efficiency: Average nurse review time is <strong data-testid="text-efficiency">{stats.averageWaitTimeToNurse} minutes</strong></p>
            <p>• High priority workload: <strong data-testid="text-priority-count">{stats.priorityCount}</strong> priority cases requiring expedited handling</p>
            <p>• Critical cases: <strong data-testid="text-critical-count">{stats.emergencyCount}</strong> emergency cases detected</p>
          </div>
        </Card>

        {/* Disclaimer */}
        <div className="mt-8 p-4 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-900 rounded-md">
          <p className="text-sm text-yellow-900 dark:text-yellow-100">
            <strong>Notice:</strong> This system provides decision support only and does not replace professional medical judgment.
          </p>
        </div>
      </div>
    </div>
  );
}
