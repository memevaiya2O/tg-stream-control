import { useState } from "react";
import { useLocation } from "wouter";
import { useSendCode, useVerifyCode, useVerifyPassword } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Radio, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";

type Step = "phone" | "code" | "password";

export default function Login() {
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [phoneCodeHash, setPhoneCodeHash] = useState("");
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sendCode = useSendCode();
  const verifyCode = useVerifyCode();
  const verifyPassword = useVerifyPassword();

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    
    sendCode.mutate({ data: { phone } }, {
      onSuccess: (data) => {
        setPhoneCodeHash(data.phoneCodeHash);
        setStep("code");
        toast({ title: "Code sent", description: "Check your Telegram app" });
      },
      onError: (err: any) => {
        toast({ title: "Failed to send code", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;
    
    verifyCode.mutate({ data: { phone, code, phoneCodeHash } }, {
      onSuccess: (data) => {
        if (data.status === "password_required") {
          setStep("password");
        } else {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          setLocation("/");
        }
      },
      onError: (err: any) => {
        toast({ title: "Invalid code", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleVerifyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    
    verifyPassword.mutate({ data: { password } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/");
      },
      onError: (err: any) => {
        toast({ title: "Invalid password", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-primary/20 shadow-2xl shadow-primary/5">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Radio className="w-8 h-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Aether Stream</CardTitle>
          <CardDescription>Sign in with your Telegram account</CardDescription>
        </CardHeader>
        <CardContent>
          {step === "phone" && (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Phone Number</label>
                <Input
                  autoFocus
                  placeholder="+1234567890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-secondary/50 border-secondary"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-[#2AABEE] hover:bg-[#229ED9] text-white"
                disabled={!phone || sendCode.isPending}
              >
                {sendCode.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Send Code
              </Button>
            </form>
          )}

          {step === "code" && (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Login Code</label>
                <Input
                  autoFocus
                  placeholder="12345"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="bg-secondary/50 border-secondary text-center tracking-widest text-lg"
                />
                <p className="text-xs text-muted-foreground text-center">
                  We sent a code to your Telegram app
                </p>
              </div>
              <Button 
                type="submit" 
                className="w-full bg-[#2AABEE] hover:bg-[#229ED9] text-white"
                disabled={!code || verifyCode.isPending}
              >
                {verifyCode.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Verify Code
              </Button>
            </form>
          )}

          {step === "password" && (
            <form onSubmit={handleVerifyPassword} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Two-Step Verification</label>
                <Input
                  autoFocus
                  type="password"
                  placeholder="Your cloud password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-secondary/50 border-secondary"
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-[#2AABEE] hover:bg-[#229ED9] text-white"
                disabled={!password || verifyPassword.isPending}
              >
                {verifyPassword.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Submit Password
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
