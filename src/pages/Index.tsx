import { useState, useEffect } from "react";
import { Coffee, Share2, LogOut, UserPlus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { RecipientCard } from "@/components/RecipientCard";
import { AddRecipientDialog } from "@/components/AddRecipientDialog";
import { RecipientProfile } from "@/components/RecipientProfile";
import { RedeemConfirmDialog } from "@/components/RedeemConfirmDialog";
import { LoginDialog } from "@/components/LoginDialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Recipient {
  id: string;
  name: string;
  drinks_remaining: number;
  created_at: string;
}

const Index = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem("admin_authenticated") === "true";
  });
  const [selectedRecipient, setSelectedRecipient] = useState<Recipient | null>(null);
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recipients = [], isLoading } = useQuery({
    queryKey: ["recipients"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("recipients")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Recipient[];
    },
  });

  const addRecipient = useMutation({
    mutationFn: async ({ name, drinks }: { name: string; drinks: number }) => {
      const { data, error } = await supabase
        .from("recipients")
        .insert({ name, drinks_remaining: drinks })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipients"] });
      toast({
        title: "Recipient added!",
        description: "New gift card recipient has been registered.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add recipient. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteRecipient = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("recipients").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipients"] });
      toast({
        title: "Recipient removed",
        description: "The recipient has been deleted.",
      });
    },
  });

  const updateRecipient = useMutation({
    mutationFn: async ({ id, name, drinks }: { id: string; name: string; drinks: number }) => {
      const { error } = await supabase
        .from("recipients")
        .update({ name, drinks_remaining: drinks })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipients"] });
      toast({
        title: "Recipient updated",
        description: "The recipient details have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update recipient. Please try again.",
        variant: "destructive",
      });
    },
  });

  const redeemDrink = async () => {
    if (!selectedRecipient || selectedRecipient.drinks_remaining <= 0) return;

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

      setSelectedRecipient({
        ...selectedRecipient,
        drinks_remaining: selectedRecipient.drinks_remaining - 1,
      });

      queryClient.invalidateQueries({ queryKey: ["recipients"] });

      toast({
        title: "Drink redeemed!",
        description: `${selectedRecipient.name} has redeemed a drink.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to redeem drink. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRedeeming(false);
      setShowRedeemDialog(false);
    }
  };

  const copyRedeemLink = () => {
    const url = `${window.location.origin}/redeem`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link copied!",
      description: "Share this link with gift card recipients.",
    });
  };

  // Show login dialog if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <LoginDialog 
          open={!isAuthenticated} 
          onSuccess={() => setIsAuthenticated(true)} 
        />
      </div>
    );
  }

  if (selectedRecipient) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <RecipientProfile
            recipient={selectedRecipient}
            onBack={() => setSelectedRecipient(null)}
            onRedeem={() => setShowRedeemDialog(true)}
          />
          <RedeemConfirmDialog
            open={showRedeemDialog}
            onOpenChange={setShowRedeemDialog}
            recipientName={selectedRecipient.name}
            onConfirm={redeemDrink}
            isLoading={isRedeeming}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient glow effect */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <header className="text-center mb-12">
            <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-primary/20 mb-6 glow-green animate-pulse-glow">
              <Coffee className="h-10 w-10 text-primary" />
            </div>
            <h1 className="font-mono text-3xl md:text-4xl font-bold text-foreground mb-3">
              Coffee Gift Cards
            </h1>
            <p className="text-muted-foreground text-lg max-w-md mx-auto">
              Manage digital drink gift cards for your friends and colleagues
            </p>
          </header>

          {/* Actions */}
          <div className="flex justify-center gap-3 mb-10">
            <AddRecipientDialog
              onAdd={(name, drinks) => addRecipient.mutate({ name, drinks })}
              iconOnly
            />
            <Button
              variant="outline"
              size="icon"
              onClick={copyRedeemLink}
              className="border-border hover:border-primary/50 hover:bg-primary/5"
              title="Copy Redeem Link"
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                sessionStorage.removeItem("admin_authenticated");
                setIsAuthenticated(false);
              }}
              className="border-border hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>

          {/* Recipients Grid */}
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center gap-2 text-muted-foreground">
                <Coffee className="h-5 w-5 animate-spin" />
                Loading recipients...
              </div>
            </div>
          ) : recipients.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-muted mb-4">
                <Coffee className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-mono text-xl text-foreground mb-2">No recipients yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto">
                Add your first recipient to start giving away digital drink gift cards.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recipients.map((recipient) => (
                <RecipientCard
                  key={recipient.id}
                  id={recipient.id}
                  name={recipient.name}
                  drinksRemaining={recipient.drinks_remaining}
                  onClick={() => setSelectedRecipient(recipient)}
                  onDelete={() => deleteRecipient.mutate(recipient.id)}
                  onEdit={(id, name, drinks) => updateRecipient.mutate({ id, name, drinks })}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;
