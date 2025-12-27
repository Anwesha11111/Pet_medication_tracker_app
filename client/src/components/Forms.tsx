import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPetSchema, insertMedicationSchema, type CreatePetRequest, type CreateMedicationRequest } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { useState } from "react";

// --- Pet Form ---

interface PetFormDialogProps {
  onSubmit: (data: CreatePetRequest) => Promise<unknown>;
  trigger?: React.ReactNode;
}

export function PetFormDialog({ onSubmit, trigger }: PetFormDialogProps) {
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<CreatePetRequest>({
    resolver: zodResolver(insertPetSchema),
  });

  const submitHandler = async (data: CreatePetRequest) => {
    await onSubmit(data);
    setOpen(false);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-primary hover:bg-primary/90 text-white gap-2">
            <Plus className="w-4 h-4" /> Add Pet
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle>Add a New Pet</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(submitHandler)} className="space-y-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Pet Name</Label>
            <Input id="name" {...register("name")} placeholder="e.g. Bella" className="bg-background" />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="species">Species</Label>
              <Input id="species" {...register("species")} placeholder="Dog, Cat..." className="bg-background" />
              {errors.species && <p className="text-destructive text-sm">{errors.species.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="breed">Breed</Label>
              <Input id="breed" {...register("breed")} placeholder="Optional" className="bg-background" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="age">Age (years)</Label>
              <Input 
                id="age" 
                type="number" 
                {...register("age", { valueAsNumber: true })} 
                placeholder="0" 
                className="bg-background" 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="weight">Weight</Label>
              <Input id="weight" {...register("weight")} placeholder="e.g. 5 kg" className="bg-background" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="imageUrl">Photo URL</Label>
            <Input id="imageUrl" {...register("imageUrl")} placeholder="https://..." className="bg-background" />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full mt-4">
            {isSubmitting ? "Adding..." : "Add Pet"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}


// --- Medication Form ---

interface MedicationFormDialogProps {
  onSubmit: (data: Omit<CreateMedicationRequest, 'petId'>) => Promise<unknown>;
  trigger?: React.ReactNode;
}

export function MedicationFormDialog({ onSubmit, trigger }: MedicationFormDialogProps) {
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<Omit<CreateMedicationRequest, 'petId'>>({
    resolver: zodResolver(insertMedicationSchema.omit({ petId: true })),
  });

  const submitHandler = async (data: Omit<CreateMedicationRequest, 'petId'>) => {
    await onSubmit(data);
    setOpen(false);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="gap-2">
            <Plus className="w-4 h-4" /> Add Medication
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle>Add Medication</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(submitHandler)} className="space-y-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Medication Name</Label>
            <Input id="name" {...register("name")} placeholder="e.g. Heartgard" className="bg-background" />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="dosage">Dosage</Label>
              <Input id="dosage" {...register("dosage")} placeholder="e.g. 1 pill" className="bg-background" />
              {errors.dosage && <p className="text-destructive text-sm">{errors.dosage.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="frequency">Frequency</Label>
              <Input id="frequency" {...register("frequency")} placeholder="e.g. Daily" className="bg-background" />
              {errors.frequency && <p className="text-destructive text-sm">{errors.frequency.message}</p>}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="instructions">Instructions</Label>
            <Input id="instructions" {...register("instructions")} placeholder="Give with food" className="bg-background" />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full mt-4">
            {isSubmitting ? "Saving..." : "Save Medication"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
