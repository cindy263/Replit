import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertComplaintSchema } from "@shared/schema";
import { useCreateComplaint } from "@/hooks/use-complaints";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, AlertCircle, Heart } from "lucide-react";

export default function PatientIntake() {
  const [language, setLanguage] = useState<"en" | "pidgin">("en");
  const mutation = useCreateComplaint();

  const form = useForm({
    resolver: zodResolver(insertComplaintSchema),
    defaultValues: {
      patientName: "",
      age: "",
      sex: "",
      description: "",
      hospitalFolderNumber: "",
      healthInsuranceProvider: "",
      healthInsuranceNumber: "",
    },
  });

  const onSubmit = (data: any) => {
    mutation.mutate(data);
  };

  const translations = {
    en: {
      title: "Welcome to Patient Intake",
      subtitle: "We're here to help. Tell us about your symptoms in your own words.",
      nameLabel: "Your Name",
      namePlaceholder: "Enter your full name",
      ageLabel: "Age",
      agePlaceholder: "Enter your age",
      sexLabel: "Sex/Gender",
      sexPlaceholder: "Select an option",
      sexMale: "Male",
      sexFemale: "Female",
      sexPrefer: "Prefer not to say",
      symptomsLabel: "Tell us what's happening",
      symptomsPlaceholder: "Tell us what brought you here today. Describe how you feel, when it started, and what's worrying you most.",
      requiredSection: "Health Information (Required)",
      optionalSection: "Administrative Information (Optional)",
      optionalNote: "Can be completed later if needed",
      folderLabel: "Hospital Folder Number",
      folderPlaceholder: "Leave blank if not available",
      insuranceProviderLabel: "Health Insurance Provider Name",
      insuranceProviderPlaceholder: "e.g., Blue Cross, Aetna",
      insuranceNumberLabel: "Health Insurance Number",
      insuranceNumberPlaceholder: "Leave blank if not available",
      submitBtn: "Submit My Information",
      submittingBtn: "Organizing your symptoms for the care team...",
      completeTitle: "Check-in Complete",
      completeMsg: "Your information has been securely received. Please have a seat and a nurse will be with you shortly.",
      waitTimeLabel: "Estimated Wait",
      waitTime: "15-20 minutes",
      newCheckIn: "Start Another Check-in",
      disclaimer: "This system helps organize patient information. A medical professional will review your case.",
    },
    pidgin: {
      title: "Welcome to Patient Intake",
      subtitle: "We ready to help you. Tell us wetin dey pain you in your own way.",
      nameLabel: "Your Name",
      namePlaceholder: "Put your full name",
      ageLabel: "How Old Are You",
      agePlaceholder: "Put your age",
      sexLabel: "Man or Woman",
      sexPlaceholder: "Pick one",
      sexMale: "Man",
      sexFemale: "Woman",
      sexPrefer: "I no want say",
      symptomsLabel: "Tell us wetin happen",
      symptomsPlaceholder: "Tell us wetin bring you come here today. Talk about how you dey feel, when e start, and wetin dey worry you.",
      requiredSection: "Your Health Information (Must Give)",
      optionalSection: "Hospital Information (Can Give Later)",
      optionalNote: "Can be done later if you no have am now",
      folderLabel: "Hospital Folder Number",
      folderPlaceholder: "If you no get am, leave am empty",
      insuranceProviderLabel: "Insurance Company Name",
      insuranceProviderPlaceholder: "Wetin insurance you get",
      insuranceNumberLabel: "Insurance Number",
      insuranceNumberPlaceholder: "If you no get am, leave am empty",
      submitBtn: "Send My Information",
      submittingBtn: "We dey organize your symptoms for doctors...",
      completeTitle: "You Don Check In",
      completeMsg: "We don receive your information safe. Sit down comfortably, nurse go come attend to you soon.",
      waitTimeLabel: "You Go Wait About",
      waitTime: "15-20 minutes",
      newCheckIn: "Check In Again",
      disclaimer: "This system help us organize patient information well. A proper doctor go check your case.",
    },
  };

  const t = translations[language];

  if (mutation.isSuccess) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-blue-50 via-green-50 to-blue-50">
        <div className="max-w-md w-full px-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="bg-white p-8 rounded-2xl shadow-xl border border-green-100"
          >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-3 text-center font-display">{t.completeTitle}</h2>
            <p className="text-slate-600 mb-6 text-center leading-relaxed text-base">
              {t.completeMsg}
            </p>
            <div className="bg-blue-50 rounded-xl p-6 border border-blue-100 mb-6 flex flex-col items-center justify-center">
              <p className="text-sm text-slate-600 font-medium text-center uppercase tracking-wider mb-2">Your Queue Number</p>
              <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg mb-4">
                #{mutation.data?.queueNumber || "..."}
              </div>
              <p className="text-xl font-bold text-slate-900 text-center">{mutation.data?.patientName}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-6">
              <p className="text-sm text-slate-600 font-medium text-center">{t.waitTimeLabel}</p>
              <p className="text-2xl font-bold text-slate-900 text-center">{t.waitTime}</p>
            </div>
            <Button 
              variant="outline" 
              className="w-full text-base h-12"
              onClick={() => window.location.reload()}
              data-testid="button-new-checkin"
            >
              {t.newCheckIn}
            </Button>
            <p className="text-xs text-slate-500 text-center mt-4 leading-relaxed">{t.disclaimer}</p>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-blue-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Language Toggle */}
        <div className="flex justify-end mb-6">
          <div className="flex gap-2 bg-white rounded-full p-1 shadow-sm border border-slate-200">
            <button
              onClick={() => setLanguage("en")}
              className={`px-4 py-2 rounded-full font-medium transition-all text-sm ${
                language === "en"
                  ? "bg-blue-100 text-blue-900"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              data-testid="button-lang-en"
            >
              English
            </button>
            <button
              onClick={() => setLanguage("pidgin")}
              className={`px-4 py-2 rounded-full font-medium transition-all text-sm ${
                language === "pidgin"
                  ? "bg-blue-100 text-blue-900"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              data-testid="button-lang-pidgin"
            >
              Pidgin
            </button>
          </div>
        </div>

        {/* Header */}
        <div className="mb-10 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
              <Heart className="h-7 w-7 text-green-600" />
            </div>
          </div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mb-3">{t.title}</h1>
          <p className="text-lg text-slate-600 leading-relaxed">{t.subtitle}</p>
        </div>

        {/* Form Card */}
        <Card className="border-green-100 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-green-50 border-b border-green-100 pb-6">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <AlertCircle className="h-6 w-6 text-green-600" />
              Your Health Information
            </CardTitle>
            <CardDescription className="text-base mt-2">
              {t.disclaimer}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* REQUIRED HEALTH INFORMATION SECTION */}
                <div>
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{t.requiredSection}</h3>
                    <p className="text-xs text-slate-500">These fields help us prioritize your care safely</p>
                  </div>
                  <div className="space-y-5 bg-blue-50 p-5 rounded-xl border border-blue-200">
                    {/* Name Field */}
                    <FormField
                      control={form.control}
                      name="patientName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base text-slate-700 font-semibold">{t.nameLabel}</FormLabel>
                          <FormControl>
                            <Input
                              placeholder={t.namePlaceholder}
                              className="h-12 bg-white border-slate-300 focus:border-green-500 transition-all text-base placeholder:text-slate-400"
                              data-testid="input-patient-name"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-sm" />
                        </FormItem>
                      )}
                    />

                    {/* Age Field */}
                    <FormField
                      control={form.control}
                      name="age"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base text-slate-700 font-semibold">{t.ageLabel}</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              max="150"
                              placeholder={t.agePlaceholder}
                              className="h-12 bg-white border-slate-300 focus:border-green-500 transition-all text-base placeholder:text-slate-400"
                              data-testid="input-age"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-sm" />
                        </FormItem>
                      )}
                    />

                    {/* Sex/Gender Field */}
                    <FormField
                      control={form.control}
                      name="sex"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base text-slate-700 font-semibold">{t.sexLabel}</FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-white border-slate-300 focus:border-green-500">
                                <SelectValue placeholder={t.sexPlaceholder} />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="male">{t.sexMale}</SelectItem>
                              <SelectItem value="female">{t.sexFemale}</SelectItem>
                              <SelectItem value="prefer_not_to_say">{t.sexPrefer}</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-sm" />
                        </FormItem>
                      )}
                    />

                    {/* Symptoms Field */}
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base text-slate-700 font-semibold">{t.symptomsLabel}</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder={t.symptomsPlaceholder}
                              className="min-h-[160px] resize-none bg-white border-slate-300 focus:border-green-500 transition-all text-base placeholder:text-slate-400"
                              data-testid="textarea-symptoms"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-sm" />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* OPTIONAL ADMINISTRATIVE INFORMATION SECTION */}
                <div>
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{t.optionalSection}</h3>
                    <p className="text-xs text-slate-500">{t.optionalNote}</p>
                  </div>
                  <div className="space-y-5 bg-slate-50 p-5 rounded-xl border border-slate-200">
                    {/* Hospital Folder Number */}
                    <FormField
                      control={form.control}
                      name="hospitalFolderNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base text-slate-700 font-semibold">{t.folderLabel}</FormLabel>
                          <FormControl>
                            <Input
                              placeholder={t.folderPlaceholder}
                              className="h-12 bg-white border-slate-300 focus:border-blue-500 transition-all text-base placeholder:text-slate-400"
                              data-testid="input-folder-number"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-sm" />
                        </FormItem>
                      )}
                    />

                    {/* Insurance Provider */}
                    <FormField
                      control={form.control}
                      name="healthInsuranceProvider"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base text-slate-700 font-semibold">{t.insuranceProviderLabel}</FormLabel>
                          <FormControl>
                            <Input
                              placeholder={t.insuranceProviderPlaceholder}
                              className="h-12 bg-white border-slate-300 focus:border-blue-500 transition-all text-base placeholder:text-slate-400"
                              data-testid="input-insurance-provider"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-sm" />
                        </FormItem>
                      )}
                    />

                    {/* Insurance Number */}
                    <FormField
                      control={form.control}
                      name="healthInsuranceNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base text-slate-700 font-semibold">{t.insuranceNumberLabel}</FormLabel>
                          <FormControl>
                            <Input
                              placeholder={t.insuranceNumberPlaceholder}
                              className="h-12 bg-white border-slate-300 focus:border-blue-500 transition-all text-base placeholder:text-slate-400"
                              data-testid="input-insurance-number"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-sm" />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-4">
                  <Button
                    type="submit"
                    className="w-full h-14 text-lg font-semibold bg-green-600 hover:bg-green-700 shadow-lg shadow-green-600/25 transition-all"
                    disabled={mutation.isPending}
                    data-testid="button-submit-intake"
                  >
                    {mutation.isPending ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center justify-center gap-2"
                      >
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>{t.submittingBtn}</span>
                      </motion.div>
                    ) : (
                      t.submitBtn
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Accessibility Note */}
        <p className="text-xs text-slate-500 text-center mt-8 leading-relaxed">
          All information is handled with care and kept confidential. Please take your time to describe how you feel.
        </p>
      </div>
    </div>
  );
}
