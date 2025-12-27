import { Link } from "wouter";
import { type Pet } from "@shared/schema";
import { Edit2, Cat, Dog, Rabbit, Bird } from "lucide-react";
import { cn } from "@/lib/utils";

interface PetCardProps {
  pet: Pet;
}

export function PetCard({ pet }: PetCardProps) {
  // Determine icon based on species
  const getIcon = (species: string) => {
    const s = species.toLowerCase();
    if (s.includes('cat')) return Cat;
    if (s.includes('dog')) return Dog;
    if (s.includes('rabbit')) return Rabbit;
    if (s.includes('bird')) return Bird;
    return PawPrintIcon; 
  };

  const Icon = getIcon(pet.species);

  return (
    <Link href={`/pets/${pet.id}`} className="group block h-full">
      <div className="h-full bg-white rounded-2xl p-6 border-2 border-border shadow-sm hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 relative overflow-hidden">
        {/* Decorative background circle */}
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full group-hover:bg-primary/10 transition-colors" />
        
        <div className="relative flex flex-col h-full">
          <div className="flex items-start justify-between mb-4">
            <div className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-inner",
              pet.imageUrl ? "overflow-hidden bg-gray-100" : "bg-secondary/10 text-secondary"
            )}>
              {pet.imageUrl ? (
                <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
              ) : (
                <Icon className="w-8 h-8" />
              )}
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-primary/10 p-2 rounded-full text-primary">
              <Edit2 className="w-4 h-4" />
            </div>
          </div>

          <h3 className="text-xl font-bold text-foreground mb-1">{pet.name}</h3>
          <p className="text-muted-foreground font-medium mb-4">{pet.species} {pet.breed ? `• ${pet.breed}` : ''}</p>
          
          <div className="mt-auto grid grid-cols-2 gap-2 text-sm">
            {pet.age && (
              <div className="bg-background rounded-lg px-3 py-1.5 border border-border">
                <span className="text-muted-foreground block text-xs">Age</span>
                <span className="font-semibold">{pet.age} years</span>
              </div>
            )}
            {pet.weight && (
              <div className="bg-background rounded-lg px-3 py-1.5 border border-border">
                <span className="text-muted-foreground block text-xs">Weight</span>
                <span className="font-semibold">{pet.weight}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function PawPrintIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <circle cx="11" cy="4" r="2" />
      <circle cx="18" cy="8" r="2" />
      <circle cx="20" cy="16" r="2" />
      <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
    </svg>
  );
}
