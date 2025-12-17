import { useState } from "react";
import { UserPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AddRecipientDialogProps {
  onAdd: (name: string, drinks: number) => void;
  iconOnly?: boolean;
}

export function AddRecipientDialog({ onAdd, iconOnly = false }: AddRecipientDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [drinks, setDrinks] = useState(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim(), drinks);
      setName("");
      setDrinks(5);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          size={iconOnly ? "icon" : "default"}
          className={iconOnly ? "glow-green hover:glow-green-lg transition-all" : "gap-2 glow-green hover:glow-green-lg transition-all"}
          title="Add Recipient"
        >
          <UserPlus className="h-4 w-4" />
          {!iconOnly && "Add Recipient"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-mono text-foreground">Add New Recipient</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Register a new person to receive gift card drinks.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-foreground">Name</Label>
            <Input
              id="name"
              placeholder="Enter recipient name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-background border-border focus:border-primary focus:ring-primary"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="drinks" className="text-foreground">Number of Drinks</Label>
            <Input
              id="drinks"
              type="number"
              min={1}
              max={20}
              value={drinks}
              onChange={(e) => setDrinks(parseInt(e.target.value) || 5)}
              className="bg-background border-border focus:border-primary focus:ring-primary"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!name.trim()}>
              Add Recipient
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
