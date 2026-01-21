import { Link, useLocation } from "wouter";
import { Activity, User, Stethoscope, ChevronRight } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const isRolePage = location === "/patient" || location === "/nurse" || location === "/doctor" || location === "/waiting-room";

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity group">
            <div className="bg-primary/10 p-2 rounded-lg group-hover:bg-primary/20 transition-colors">
              <Activity className="h-6 w-6 text-primary" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-slate-900">
              Triage<span className="text-primary">AI</span>
            </span>
          </Link>

          {isRolePage ? (
            <div className="flex items-center gap-4 text-sm font-medium">
               <div className="hidden md:flex items-center gap-2 text-muted-foreground bg-slate-100 px-3 py-1.5 rounded-full">
                <span>Current View:</span>
                <span className="text-foreground flex items-center gap-1 font-semibold">
                  {location === "/patient" && <><User className="h-4 w-4" /> Patient Intake</>}
                  {location === "/nurse" && <><Stethoscope className="h-4 w-4" /> Nurse Station</>}
                  {location === "/doctor" && <><Activity className="h-4 w-4" /> Doctor Review</>}
                  {location === "/waiting-room" && <><Activity className="h-4 w-4" /> Waiting Room</>}
                </span>
              </div>
              <Link href="/" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                Switch Role <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
                <Link href="/patient" className="hover:text-primary transition-colors">Patient</Link>
                <Link href="/nurse" className="hover:text-primary transition-colors">Nurse</Link>
                <Link href="/doctor" className="hover:text-primary transition-colors">Doctor</Link>
              </nav>
              <Link href="/operations">
                <button className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-800 transition-all">
                  Ops Dashboard
                </button>
              </Link>
            </div>
          )}
        </div>
      </header>
      
      <main className={`${location === "/" || location === "/waiting-room" ? "max-w-full px-0 py-0" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
        {children}
      </main>
    </div>
  );
}
