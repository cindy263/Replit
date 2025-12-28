import { Link } from "wouter";
import { User, Stethoscope, Activity, BarChart3, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80 mb-4">
          Clinical Decision Support System
        </div>
        <h1 className="text-5xl font-display font-bold tracking-tight text-slate-900 sm:text-6xl">
          Intelligent Triage <br />
          <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
            Powered by AI
          </span>
        </h1>
        <p className="text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
          Standardizing patient intake and triage using advanced protocols.
          Select your role to begin the workflow.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-6xl px-4">
        <RoleCard
          href="/patient"
          title="Patient"
          description="Check in and describe your symptoms for initial assessment."
          icon={User}
          color="bg-emerald-500"
          delay={0}
        />
        <RoleCard
          href="/nurse"
          title="Nurse"
          description="Review AI-generated summaries and assign triage categories."
          icon={Stethoscope}
          color="bg-blue-500"
          delay={0.1}
        />
        <RoleCard
          href="/doctor"
          title="Doctor"
          description="View finalized intake summaries and patient history."
          icon={Activity}
          color="bg-indigo-500"
          delay={0.2}
        />
        <RoleCard
          href="/operations"
          title="Operations"
          description="Monitor patient flow, wait times, and hospital metrics."
          icon={BarChart3}
          color="bg-orange-500"
          delay={0.3}
          data-testid="link-operations"
        />
      </div>
    </div>
  );
}

function RoleCard({ href, title, description, icon: Icon, color, delay }: any) {
  return (
    <Link href={href} className="group block h-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.5 }}
        className="relative h-full bg-white rounded-2xl p-8 shadow-sm border border-slate-200 transition-all duration-300 hover:shadow-xl hover:border-primary/20 hover:-translate-y-1 overflow-hidden"
      >
        <div className={`absolute top-0 right-0 w-32 h-32 ${color} opacity-5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150 duration-700`} />
        
        <div className={`w-14 h-14 rounded-xl ${color} flex items-center justify-center mb-6 shadow-lg shadow-black/5 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="h-7 w-7 text-white" />
        </div>
        
        <h3 className="text-2xl font-bold text-slate-900 mb-3 font-display">{title}</h3>
        <p className="text-slate-500 mb-8 leading-relaxed">{description}</p>
        
        <div className="flex items-center text-primary font-semibold group-hover:translate-x-1 transition-transform">
          Enter Portal <ArrowRight className="ml-2 h-4 w-4" />
        </div>
      </motion.div>
    </Link>
  );
}
