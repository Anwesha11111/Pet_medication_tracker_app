import { useState } from "react";
import { Layout } from "@/components/Navigation";
import { usePets } from "@/hooks/use-pets";
import { useMedications } from "@/hooks/use-medications";
import { useLogs, useCreateLog } from "@/hooks/use-logs";
import { format, addDays, subDays, isSameDay } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Schedule() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { data: pets } = usePets();
  
  // Date navigation
  const nextDay = () => setSelectedDate(d => addDays(d, 1));
  const prevDay = () => setSelectedDate(d => subDays(d, 1));
  const today = () => setSelectedDate(new Date());

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold">Medication Schedule</h1>
        
        <div className="flex items-center bg-white rounded-xl border border-border p-1 shadow-sm">
          <Button variant="ghost" size="icon" onClick={prevDay}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="px-4 font-semibold w-40 text-center">
            {isSameDay(selectedDate, new Date()) ? "Today" : format(selectedDate, "EEE, MMM do")}
          </div>
          <Button variant="ghost" size="icon" onClick={nextDay}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {pets?.map(pet => (
          <PetScheduleBlock key={pet.id} pet={pet} date={selectedDate} />
        ))}
        {pets?.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-border">
            <p className="text-muted-foreground">No pets found. Add a pet to see their schedule.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

function PetScheduleBlock({ pet, date }: { pet: any, date: Date }) {
  const { data: medications } = useMedications(pet.id);
  const { data: logs } = useLogs(date, pet.id);
  const { mutate: createLog } = useCreateLog();

  if (!medications || medications.length === 0) return null;

  // Filter simplified for demo - assumes all meds are daily
  // Real app needs RRule parsing here
  const activeMeds = medications; 

  return (
    <div className="bg-white rounded-3xl border border-border p-6 shadow-sm">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center overflow-hidden">
          {pet.imageUrl ? (
            <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
          ) : (
            <span className="font-bold text-xl text-secondary">{pet.name[0]}</span>
          )}
        </div>
        <div>
          <h2 className="text-xl font-bold">{pet.name}</h2>
          <p className="text-sm text-muted-foreground">{activeMeds.length} medications scheduled</p>
        </div>
      </div>

      <div className="grid gap-3">
        {activeMeds.map(med => {
          const log = logs?.find(l => l.medicationId === med.id);
          const isTaken = log?.status === 'taken';

          return (
            <div key={med.id} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-transparent hover:border-primary/20 transition-colors">
              <div>
                <h3 className="font-bold text-foreground">{med.name}</h3>
                <p className="text-sm text-muted-foreground">{med.dosage} • {med.frequency}</p>
                {med.instructions && <p className="text-xs text-primary mt-1">{med.instructions}</p>}
              </div>

              {isTaken ? (
                <div className="flex items-center gap-2 text-green-600 bg-green-100 px-4 py-2 rounded-xl font-bold text-sm">
                  <Check className="w-5 h-5" /> Taken
                </div>
              ) : (
                <Button 
                  onClick={() => createLog({
                    medicationId: med.id,
                    status: 'taken',
                    date: format(date, 'yyyy-MM-dd'),
                  })}
                  className="bg-white hover:bg-primary hover:text-white text-foreground border border-border shadow-sm rounded-xl"
                >
                  Mark as Taken
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
