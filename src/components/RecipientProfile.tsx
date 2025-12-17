import { ArrowLeft, Coffee, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Recipient {
  id: string;
  name: string;
  drinks_remaining: number;
  created_at: string;
}

interface RecipientProfileProps {
  recipient: Recipient;
  onBack: () => void;
  onRedeem: () => void;
}

export function RecipientProfile({ recipient, onBack, onRedeem }: RecipientProfileProps) {
  const maxDisplay = Math.max(recipient.drinks_remaining, 5);

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        onClick={onBack}
        className="gap-2 text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Button>

      <Card className="border-border/50 bg-card overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/5 pointer-events-none" />
        
        <CardHeader className="relative border-b border-border/50">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center glow-green">
              <Gift className="h-8 w-8 text-primary" />
            </div>
            <div>
              <CardTitle className="font-mono text-2xl text-foreground">{recipient.name}</CardTitle>
              <p className="text-muted-foreground mt-1">
                Gift Card Recipient
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="relative p-6 space-y-6">
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-primary/20 mb-4 animate-pulse-glow">
              <span className="font-mono text-4xl font-bold text-primary">
                {recipient.drinks_remaining}
              </span>
            </div>
            <p className="text-lg text-muted-foreground">
              {recipient.drinks_remaining === 1 ? "Drink" : "Drinks"} Remaining
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pb-4">
            {Array.from({ length: maxDisplay }).map((_, i) => (
              <div
                key={i}
                className={`transition-all duration-300 ${
                  i < recipient.drinks_remaining
                    ? "animate-float"
                    : ""
                }`}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <Coffee
                  className={`h-10 w-10 ${
                    i < recipient.drinks_remaining
                      ? "text-primary drop-shadow-[0_0_12px_hsl(var(--primary)/0.6)]"
                      : "text-muted-foreground/20"
                  }`}
                  fill={i < recipient.drinks_remaining ? "currentColor" : "none"}
                />
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-4">
            <Button
              size="lg"
              onClick={onRedeem}
              disabled={recipient.drinks_remaining === 0}
              className="gap-2 text-lg px-8 glow-green hover:glow-green-lg transition-all"
            >
              <Coffee className="h-5 w-5" />
              Redeem a Drink
            </Button>
          </div>

          {recipient.drinks_remaining === 0 && (
            <p className="text-center text-accent">
              All drinks have been redeemed!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
