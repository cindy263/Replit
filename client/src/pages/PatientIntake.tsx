import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertComplaintSchema } from "@shared/schema";
import { useCreateComplaint } from "@/hooks/use-complaints";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";

export default function PatientIntake() {
  const mutation = useCreateComplaint();

  const form = useForm({
    resolver: zodResolver(insertComplaintSchema),
    defaultValues: {
      patientName: "",
      description: "",
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  if (mutation.isSuccess) {
    return (
      <div className="max-w-md mx-auto mt-12 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-8 rounded-3xl shadow-xl border border-emerald-100"
        >
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2 font-display">Check-in Complete</h2>
          <p className="text-slate-600 mb-6">
            Your information has been securely received. Please take a seat in the waiting area. 
            A nurse will call your name shortly.
          </p>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
            <p className="text-sm text-slate-500 font-medium">Estimated Wait Time</p>
            <p className="text-lg font-bold text-slate-900">15-20 Minutes</p>
          </div>
          <Button 
            variant="outline" 
            className="mt-6 w-full"
            onClick={() => window.location.reload()}
          >
            Start New Check-in
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-display font-bold text-slate-900">Patient Intake Form</h1>
        <p className="text-slate-500 mt-2">Please describe your symptoms in detail.</p>
      </div>

      <Card className="border-slate-200 shadow-lg">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-6">
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-primary" />
            Symptom Report
          </CardTitle>
          <CardDescription>
            This information will be analyzed by our triage system to prioritize your care.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="patientName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-medium">Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Jane Doe" className="h-12 bg-slate-50 border-slate-200 focus:bg-white transition-colors" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-medium">Describe your symptoms</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g. Sharp chest pain on the left side, shortness of breath..."
                        className="min-h-[150px] resize-none bg-slate-50 border-slate-200 focus:bg-white transition-colors text-base"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Submitting...
                  </>
                ) : (
                  "Submit Information"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
