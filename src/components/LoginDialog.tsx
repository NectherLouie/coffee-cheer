import { useState } from "react";
import { Coffee, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LoginDialogProps {
  open: boolean;
  onSuccess: () => void;
}

export const LoginDialog = ({ open, onSuccess }: LoginDialogProps) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (username === "nectherlouie" && password === "coffeegift2025") {
      sessionStorage.setItem("admin_authenticated", "true");
      onSuccess();
    } else {
      setError("Invalid username or password");
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader className="text-center">
          <div className="mx-auto inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/20 mb-4">
            <Coffee className="h-8 w-8 text-primary" />
          </div>
          <DialogTitle className="font-mono text-2xl">Admin Login</DialogTitle>
          <DialogDescription>
            Enter your credentials to access the dashboard
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleLogin} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              autoComplete="username"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive text-center">{error}</p>
          )}

          <Button type="submit" className="w-full gap-2">
            <Lock className="h-4 w-4" />
            Login
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
