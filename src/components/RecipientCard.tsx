import { Coffee, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EditRecipientDialog } from "./EditRecipientDialog";

interface RecipientCardProps {
  id: string;
  name: string;
  drinksRemaining: number;
  onClick: () => void;
  onDelete: () => void;
  onEdit: (id: string, name: string, drinks: number) => void;
}

export function RecipientCard({ id, name, drinksRemaining, onClick, onDelete, onEdit }: RecipientCardProps) {
  const maxDrinks = 5;
  const filledCups = Math.min(drinksRemaining, maxDrinks);
  const emptyCups = maxDrinks - filledCups;

  return (
    <Card 
      className="group relative overflow-hidden border-border/50 bg-card hover:border-primary/50 transition-all duration-300 cursor-pointer hover:glow-green"
      onClick={onClick}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <CardContent className="p-6 relative">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-mono text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              {name}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {drinksRemaining > 0 ? `${drinksRemaining} drinks left` : "No drinks remaining"}
            </p>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <EditRecipientDialog
              id={id}
              currentName={name}
              currentDrinks={drinksRemaining}
              onSave={onEdit}
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex gap-2">
          {Array.from({ length: filledCups }).map((_, i) => (
            <Coffee
              key={`filled-${i}`}
              className="h-6 w-6 text-primary drop-shadow-[0_0_8px_hsl(var(--primary)/0.5)]"
              fill="currentColor"
            />
          ))}
          {Array.from({ length: emptyCups }).map((_, i) => (
            <Coffee
              key={`empty-${i}`}
              className="h-6 w-6 text-muted-foreground/30"
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
