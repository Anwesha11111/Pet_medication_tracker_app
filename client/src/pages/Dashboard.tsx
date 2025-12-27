import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/Navigation";
import { usePets, useCreatePet } from "@/hooks/use-pets";
import { useLogs, useCreateLog } from "@/hooks/use-logs";
import { useMedications } from "@/hooks/use-medications";
import { PetCard } from "@/components/PetCard";
import { PetFormDialog } from "@/components/Forms";
import { Loader2, CalendarCheck, Plus, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: pets, isLoading: petsLoading } = usePets();
  const { mutateAsync: createPet } = useCreatePet();
  const today = new Date();

  // We need to fetch medications for ALL pets to show the schedule
  // In a real app with many pets, we'd have a specific endpoint for "today's tasks"
  // Here we'll just fetch for the pets we have and filter client-side for simplicity
  
  return (
    <Layout>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, <span className="text-primary">{user?.firstName || 'Friend'}</span>!
        </h1>
        <p className="text-muted-foreground mt-2">Here's what's happening with your pack today.</p>
      </header>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-secondary/10 rounded-lg text-secondary">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold">Today's Schedule</h2>
          </div>
          <span className="text-sm font-medium text-muted-foreground border border-border px-3 py-1 rounded-full bg-white">
            {format(today, "EEEE, MMM do")}
          </span>
        </div>

        {petsLoading ? (
          <div className="h-40 rounded-2xl bg-muted/50 animate-pulse" />
        ) : (
          <div className="grid gap-4">
             {pets?.map(pet => (
               <DailyScheduleRow key={pet.id} pet={pet} date={today} />
             ))}
             {pets?.length === 0 && (
               <div className="text-center py-10 bg-white rounded-2xl border-2 border-dashed border-border">
                 <p className="text-muted-foreground mb-4">No pets added yet.</p>
                 <PetFormDialog onSubmit={createPet} />
               </div>
             )}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Your Pets</h2>
          {pets && pets.length > 0 && (
            <PetFormDialog onSubmit={createPet} trigger={
              <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                <Plus className="w-4 h-4 mr-2" /> Add Pet
              </Button>
            } />
          )}
        </div>

        {petsLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 rounded-2xl bg-muted/50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
            {pets?.map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
            
            {/* Add Pet Card */}
            <PetFormDialog onSubmit={createPet} trigger={
              <button className="h-full min-h-[200px] rounded-2xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 flex flex-col items-center justify-center gap-4 transition-all group">
                <div className="w-12 h-12 rounded-full bg-secondary/10 text-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus className="w-6 h-6" />
                </div>
                <span className="font-semibold text-muted-foreground group-hover:text-primary">Add New Pet</span>
              </button>
            } />
          </div>
        )}
      </section>
    </Layout>
  );
}

function DailyScheduleRow({ pet, date }: { pet: any, date: Date }) {
  const { data: medications } = useMedications(pet.id);
  const { data: logs } = useLogs(date, pet.id);
  const { mutate: createLog } = useCreateLog();

  if (!medications || medications.length === 0) return null;

  // Simple logic: If frequency is "Daily", show it. 
  // In a real app, complex recurrence logic (RRule) would go here.
  const todaysMeds = medications.filter(m => 
    m.frequency.toLowerCase().includes('daily') || 
    m.frequency.toLowerCase().includes('every day') ||
    m.frequency.toLowerCase().includes('twice')
  );

  if (todaysMeds.length === 0) return null;

  return (
    <div className="bg-white rounded-xl p-4 border border-border shadow-sm">
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-border/50">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
          {pet.imageUrl ? (
            <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-xs font-bold text-primary">{pet.name[0]}</span>
          )}
        </div>
        <span className="font-bold">{pet.name}</span>
      </div>

      <div className="space-y-3">
        {todaysMeds.map(med => {
          const log = logs?.find(l => l.medicationId === med.id);
          const isTaken = log?.status === 'taken';

          return (
            <div key={med.id} className="flex items-center justify-between group">
              <div>
                <p className={cn("font-medium transition-colors", isTaken && "text-muted-foreground line-through")}>
                  {med.name}
                </p>
                <p className="text-xs text-muted-foreground">{med.dosage} • {med.instructions || 'No instructions'}</p>
              </div>

              {isTaken ? (
                <div className="flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" /> Taken
                </div>
              ) : (
                <Button 
                  size="sm" 
                  variant="outline"
                  className="hover:bg-primary hover:text-white hover:border-primary transition-colors"
                  onClick={() => createLog({
                    medicationId: med.id,
                    status: 'taken',
                    date: format(date, 'yyyy-MM-dd'),
                  })}
                >
                  Mark Taken
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
