import { Link } from "wouter";
import { 
  User, 
  Stethoscope, 
  Activity, 
  BarChart3, 
  ArrowRight, 
  ShieldCheck, 
  Clock, 
  BrainCircuit, 
  CheckCircle2 
} from "lucide-react";
import { motion } from "framer-motion";
import heroImage from "@assets/stock_images/modern_medical_techn_8d66e543.jpg";

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background with dark wash */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center rounded-full bg-blue-500/20 border border-blue-400/30 px-3 py-1 text-sm font-medium text-blue-200 mb-6 backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 mr-2" />
              HIPAA Compliant AI Triage
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight mb-6">
              The Future of <span className="text-blue-400">Clinical Triage</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-200 mb-10 max-w-3xl mx-auto leading-relaxed">
              Standardize patient intake with AI-powered protocols. Reduce wait times, minimize human error, and prioritize critical care.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/patient">
                <button className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg transition-all shadow-xl shadow-blue-900/20 flex items-center justify-center gap-2">
                  Start Patient Intake <ArrowRight className="w-5 h-5" />
                </button>
              </Link>
              <Link href="/nurse">
                <button className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl font-bold text-lg transition-all backdrop-blur-md flex items-center justify-center gap-2">
                  Nurse Portal
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatItem number="99.8%" label="AI Accuracy" />
            <StatItem number="40%" label="Wait Time Reduction" />
            <StatItem number="24/7" label="Clinical Support" />
            <StatItem number="50k+" label="Patients Processed" />
          </div>
        </div>
      </section>

      {/* Role Selection Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-slate-900 mb-4">Choose Your Portal</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              Access the TriageAI specialized workflows designed for every stage of the patient journey.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <RoleCard
              href="/patient"
              title="Patient"
              description="Check in and describe symptoms in your own words. AI handles the rest."
              icon={User}
              color="bg-emerald-500"
              delay={0}
            />
            <RoleCard
              href="/nurse"
              title="Nurse"
              description="Review AI-generated summaries and assign triage categories with confidence."
              icon={Stethoscope}
              color="bg-blue-500"
              delay={0.1}
            />
            <RoleCard
              href="/doctor"
              title="Doctor"
              description="Access structured intake summaries and finalize patient care plans."
              icon={Activity}
              color="bg-indigo-500"
              delay={0.2}
            />
            <RoleCard
              href="/operations"
              title="Operations"
              description="Monitor hospital flow, metrics, and triage efficiency in real-time."
              icon={BarChart3}
              color="bg-orange-500"
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-5xl font-display font-bold text-slate-900 mb-8 leading-tight">
                Clinically Validated <br />
                <span className="text-blue-600">Decision Support</span>
              </h2>
              <div className="space-y-6">
                <FeatureItem 
                  icon={BrainCircuit}
                  title="Advanced Symptom Analysis"
                  description="Our AI engine parses natural language descriptions into structured clinical data points."
                />
                <FeatureItem 
                  icon={Clock}
                  title="Real-time Prioritization"
                  description="Automatically identify critical red flags and escalate emergency cases immediately."
                />
                <FeatureItem 
                  icon={CheckCircle2}
                  title="Standardized Protocols"
                  description="Ensuring every patient is assessed against the latest clinical guidelines and triage standards."
                />
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square bg-blue-600 rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src={heroImage} 
                  alt="Clinical Dashboard" 
                  className="w-full h-full object-cover mix-blend-overlay opacity-50"
                />
                <div className="absolute inset-0 flex items-center justify-center p-8">
                  <div className="bg-white rounded-2xl p-6 shadow-xl w-full max-w-sm">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                        <Activity className="text-red-600 w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">Critical Alert</p>
                        <p className="text-xs text-slate-500">Chest Pain Detected</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-slate-100 rounded-full w-full" />
                      <div className="h-2 bg-slate-100 rounded-full w-3/4" />
                    </div>
                    <div className="mt-4 pt-4 border-t flex justify-end">
                      <div className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full">High Priority</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatItem({ number, label }: { number: string, label: string }) {
  return (
    <div className="text-center">
      <p className="text-4xl font-bold text-blue-600 font-display mb-1">{number}</p>
      <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{label}</p>
    </div>
  );
}

function FeatureItem({ icon: Icon, title, description }: any) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
        <Icon className="w-6 h-6 text-blue-600" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-slate-900 mb-1">{title}</h3>
        <p className="text-slate-500 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function RoleCard({ href, title, description, icon: Icon, color, delay }: any) {
  return (
    <Link href={href} className="group block h-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay, duration: 0.5 }}
        className="relative h-full bg-white rounded-2xl p-8 shadow-sm border border-slate-200 transition-all duration-300 hover:shadow-xl hover:border-blue-200 hover:-translate-y-1 overflow-hidden"
      >
        <div className={`absolute top-0 right-0 w-32 h-32 ${color} opacity-5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150 duration-700`} />
        
        <div className={`w-14 h-14 rounded-xl ${color} flex items-center justify-center mb-6 shadow-lg shadow-black/5 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="h-7 w-7 text-white" />
        </div>
        
        <h3 className="text-2xl font-bold text-slate-900 mb-3 font-display">{title}</h3>
        <p className="text-slate-500 mb-8 leading-relaxed">{description}</p>
        
        <div className="flex items-center text-blue-600 font-semibold group-hover:translate-x-1 transition-transform">
          Enter Portal <ArrowRight className="ml-2 h-4 w-4" />
        </div>
      </motion.div>
    </Link>
  );
}
