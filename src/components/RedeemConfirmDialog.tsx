import { Coffee, AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface RedeemConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipientName: string;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function RedeemConfirmDialog({
  open,
  onOpenChange,
  recipientName,
  onConfirm,
  isLoading,
}: RedeemConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-card border-border">
        <AlertDialogHeader>
          <div className="mx-auto h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center mb-2">
            <Coffee className="h-7 w-7 text-primary" />
          </div>
          <AlertDialogTitle className="font-mono text-center text-foreground">
            Redeem a Drink?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-muted-foreground">
            <span className="font-semibold text-foreground">{recipientName}</span>, are you sure you want to redeem one drink from your gift card? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:justify-center gap-3">
          <AlertDialogCancel className="sm:w-32" disabled={isLoading}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isLoading}
            className="sm:w-32 glow-green"
          >
            {isLoading ? "Redeeming..." : "Yes, Redeem"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
