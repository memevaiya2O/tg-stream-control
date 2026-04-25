import { useGetMe, useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, LogOut, Phone, AtSign, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Account() {
  const { data: user, isLoading } = useGetMe();
  const logout = useLogout();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/login");
      },
      onError: () => {
        toast({ title: "Failed to logout", variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Account</h1>
      
      <Card className="bg-card">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {user?.photoUrl ? (
              <img src={user.photoUrl} alt="Avatar" className="w-24 h-24 rounded-full shadow-lg" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center">
                <User className="w-10 h-10 text-muted-foreground" />
              </div>
            )}
            
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div>
                <h2 className="text-2xl font-bold">{user?.firstName} {user?.lastName}</h2>
                {user?.username && (
                  <div className="flex items-center justify-center md:justify-start gap-1 text-muted-foreground mt-1">
                    <AtSign className="w-4 h-4" /> {user.username}
                  </div>
                )}
                {user?.phone && (
                  <div className="flex items-center justify-center md:justify-start gap-1 text-muted-foreground mt-1">
                    <Phone className="w-4 h-4" /> {user.phone}
                  </div>
                )}
              </div>
            </div>
            
            <div className="shrink-0">
              <Button 
                variant="destructive" 
                onClick={handleLogout}
                disabled={logout.isPending}
              >
                {logout.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4 mr-2" />
                )}
                Log Out
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
