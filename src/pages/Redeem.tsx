import { useState } from "react";
import { Coffee, Gift, CheckCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { RedeemConfirmDialog } from "@/components/RedeemConfirmDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface Recipient {
  id: string;
  name: string;
  drinks_remaining: number;
}

const Redeem = () => {
  const [selectedId, setSelectedId] = useState<string>("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemSuccess, setRedeemSuccess] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recipients = [], isLoading } = useQuery({
    queryKey: ["recipients"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("recipients")
        .select("*")
        .gt("drinks_remaining", 0)
        .order("name");
      if (error) throw error;
      return data as Recipient[];
    },
  });

  const selectedRecipient = recipients.find((r) => r.id === selectedId);

  const handleRedeem = async () => {
    if (!selectedRecipient) return;

    setIsRedeeming(true);
    try {
      const { error: updateError } = await supabase
        .from("recipients")
        .update({ drinks_remaining: selectedRecipient.drinks_remaining - 1 })
        .eq("id", selectedRecipient.id);

      if (updateError) throw updateError;

      // Send email notification
      await supabase.functions.invoke("send-redemption-email", {
        body: {
          recipientName: selectedRecipient.name,
          drinksRemaining: selectedRecipient.drinks_remaining - 1,
        },
      });

      queryClient.invalidateQueries({ queryKey: ["recipients"] });
      setRedeemSuccess(true);

      toast({
        title: "Drink redeemed!",
        description: "Enjoy your coffee or drink!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to redeem drink. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRedeeming(false);
      setShowConfirm(false);
    }
  };

  const resetForm = () => {
    setSelectedId("");
    setRedeemSuccess(false);
  };

  if (redeemSuccess && selectedRecipient) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-border/50 bg-card text-center">
          <CardContent className="pt-12 pb-8 px-6">
            <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-primary/20 mb-6 glow-green">
              <CheckCircle className="h-10 w-10 text-primary" />
            </div>
            <h2 className="font-mono text-2xl font-bold text-foreground mb-2">
              Drink Redeemed!
            </h2>
            <p className="text-muted-foreground mb-6">
              Enjoy your coffee, {selectedRecipient.name}!
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              You have{" "}
              <span className="text-primary font-semibold">
                {selectedRecipient.drinks_remaining - 1}
              </span>{" "}
              {selectedRecipient.drinks_remaining - 1 === 1 ? "drink" : "drinks"} remaining.
            </p>
            <Button onClick={resetForm} variant="outline">
              Redeem Another
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <Card className="w-full max-w-md border-border/50 bg-card">
          <CardHeader className="text-center pb-2">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/20 mb-4 mx-auto glow-green animate-pulse-glow">
              <Gift className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="font-mono text-2xl text-foreground">
              Redeem Your Drink
            </CardTitle>
            <p className="text-muted-foreground mt-2">
              Select your name to redeem a free coffee or drink
            </p>
          </CardHeader>

          <CardContent className="space-y-6 pt-4">
            {isLoading ? (
              <div className="text-center py-8">
                <Coffee className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                <p className="text-sm text-muted-foreground mt-2">Loading...</p>
              </div>
            ) : recipients.length === 0 ? (
              <div className="text-center py-8">
                <Coffee className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">
                  No gift cards available at the moment.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Select your name
                  </label>
                  <Select value={selectedId} onValueChange={setSelectedId}>
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue placeholder="Choose your name..." />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {recipients.map((recipient) => (
                        <SelectItem key={recipient.id} value={recipient.id}>
                          <div className="flex items-center justify-between w-full gap-4">
                            <span>{recipient.name}</span>
                            <span className="text-xs text-muted-foreground">
                              ({recipient.drinks_remaining} left)
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedRecipient && (
                  <div className="bg-muted/30 rounded-lg p-4 text-center">
                    <div className="flex justify-center gap-2 mb-2">
                      {Array.from({ length: Math.min(selectedRecipient.drinks_remaining, 5) }).map(
                        (_, i) => (
                          <Coffee
                            key={i}
                            className="h-5 w-5 text-primary"
                            fill="currentColor"
                          />
                        )
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {selectedRecipient.drinks_remaining}{" "}
                      {selectedRecipient.drinks_remaining === 1 ? "drink" : "drinks"} available
                    </p>
                  </div>
                )}

                <Button
                  onClick={() => setShowConfirm(true)}
                  disabled={!selectedId}
                  className="w-full gap-2 glow-green hover:glow-green-lg transition-all"
                  size="lg"
                >
                  <Coffee className="h-5 w-5" />
                  Redeem Drink
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {selectedRecipient && (
        <RedeemConfirmDialog
          open={showConfirm}
          onOpenChange={setShowConfirm}
          recipientName={selectedRecipient.name}
          onConfirm={handleRedeem}
          isLoading={isRedeeming}
        />
      )}
    </div>
  );
};

export default Redeem;
