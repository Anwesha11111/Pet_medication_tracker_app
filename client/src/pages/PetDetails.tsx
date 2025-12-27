import { useRoute, useLocation } from "wouter";
import { usePet, useUpdatePet, useDeletePet } from "@/hooks/use-pets";
import { useMedications, useCreateMedication, useDeleteMedication } from "@/hooks/use-medications";
import { Layout } from "@/components/Navigation";
import { MedicationFormDialog } from "@/components/Forms";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Trash2, Pill, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function PetDetails() {
  const [, params] = useRoute("/pets/:id");
  const [, setLocation] = useLocation();
  const id = Number(params?.id);
  
  const { data: pet, isLoading } = usePet(id);
  const { data: medications, isLoading: medsLoading } = useMedications(id);
  const { mutateAsync: createMed } = useCreateMedication();
  const { mutateAsync: deletePet } = useDeletePet();
  const { mutateAsync: deleteMed } = useDeleteMedication();

  const handleDeletePet = async () => {
    await deletePet(id);
    setLocation("/");
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!pet) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-4">Pet not found</h2>
          <Button onClick={() => setLocation("/")}>Go Home</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <Button variant="ghost" className="pl-0 hover:bg-transparent hover:text-primary" onClick={() => setLocation("/pets")}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Pets
        </Button>
      </div>

      <div className="grid lg:grid-cols-[350px_1fr] gap-8 items-start">
        {/* Sidebar: Pet Profile */}
        <div className="bg-white rounded-3xl p-8 border border-border shadow-lg shadow-primary/5 sticky top-24">
          <div className="flex flex-col items-center text-center">
            <div className="w-32 h-32 rounded-3xl bg-secondary/10 mb-6 overflow-hidden shadow-inner">
              {pet.imageUrl ? (
                <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-secondary">
                  {pet.name[0]}
                </div>
              )}
            </div>
            
            <h1 className="text-3xl font-bold mb-2">{pet.name}</h1>
            <p className="text-muted-foreground font-medium mb-6">{pet.species} • {pet.breed}</p>

            <div className="grid grid-cols-2 gap-4 w-full mb-8">
              <div className="bg-background rounded-2xl p-4 text-center border border-border">
                <span className="text-muted-foreground text-xs font-bold uppercase tracking-wider block mb-1">Age</span>
                <span className="text-xl font-bold text-foreground">{pet.age || '-'} <span className="text-sm font-normal text-muted-foreground">yrs</span></span>
              </div>
              <div className="bg-background rounded-2xl p-4 text-center border border-border">
                <span className="text-muted-foreground text-xs font-bold uppercase tracking-wider block mb-1">Weight</span>
                <span className="text-xl font-bold text-foreground">{pet.weight || '-'}</span>
              </div>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full">
                  <Trash2 className="w-4 h-4 mr-2" /> Delete Profile
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {pet.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This cannot be undone. All medication history and logs will be permanently removed.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeletePet} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Main Content: Medications */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Pill className="w-6 h-6 text-primary" /> Medications
            </h2>
            <MedicationFormDialog onSubmit={(data) => createMed({ petId: id, ...data })} />
          </div>

          {medsLoading ? (
             <div className="space-y-4">
               {[1,2].map(i => <div key={i} className="h-24 bg-muted/50 rounded-2xl animate-pulse" />)}
             </div>
          ) : medications && medications.length > 0 ? (
            <div className="grid gap-4">
              {medications.map((med) => (
                <div key={med.id} className="group bg-white p-6 rounded-2xl border border-border shadow-sm hover:border-primary/50 transition-all">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold text-foreground mb-1">{med.name}</h3>
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                          {med.dosage}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary/10 text-secondary">
                          {med.frequency}
                        </span>
                      </div>
                      {med.instructions && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                          <Activity className="w-4 h-4" />
                          {med.instructions}
                        </p>
                      )}
                    </div>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="icon" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove {med.name}?</AlertDialogTitle>
                          <AlertDialogDescription>This will stop future reminders for this medication.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteMed({ id: med.id, petId: id })} className="bg-destructive hover:bg-destructive/90">Remove</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-muted/30 border-2 border-dashed border-border rounded-3xl p-12 text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Pill className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">No medications yet</h3>
              <p className="text-muted-foreground mb-6">Add medications to start tracking schedules.</p>
              <MedicationFormDialog onSubmit={(data) => createMed({ petId: id, ...data })} />
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
