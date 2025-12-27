import { usePets, useCreatePet } from "@/hooks/use-pets";
import { Layout } from "@/components/Navigation";
import { PetCard } from "@/components/PetCard";
import { PetFormDialog } from "@/components/Forms";
import { Loader2, Plus } from "lucide-react";

export default function PetList() {
  const { data: pets, isLoading } = usePets();
  const { mutateAsync: createPet } = useCreatePet();

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">My Pets</h1>
        <PetFormDialog onSubmit={createPet} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pets?.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
          
          <PetFormDialog onSubmit={createPet} trigger={
            <button className="h-full min-h-[250px] rounded-2xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 flex flex-col items-center justify-center gap-4 transition-all group">
              <div className="w-16 h-16 rounded-full bg-secondary/10 text-secondary flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                <Plus className="w-8 h-8" />
              </div>
              <span className="font-semibold text-lg text-muted-foreground group-hover:text-primary">Add Another Pet</span>
            </button>
          } />
        </div>
      )}
    </Layout>
  );
}
