import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, LogOut, User, FileText, CheckCircle2 } from "lucide-react";
import { type User as UserType } from "@shared/schema";

export function DashboardPage() {
  const [, setLocation] = useLocation();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      setLocation("/");
    }
  }, [token, setLocation]);

  const { data: user, isLoading, error } = useQuery<UserType>({
    queryKey: ["/api/me"],
    queryFn: async () => {
      const res = await fetch("/api/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Não autorizado");
      return res.json();
    },
    enabled: !!token,
    retry: false,
  });

  useEffect(() => {
    if (error) {
      localStorage.removeItem("token");
      setLocation("/");
    }
  }, [error, setLocation]);

  function handleLogout() {
    localStorage.removeItem("token");
    setLocation("/");
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="p-4 border-b bg-card sticky top-0 z-50 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-bold text-primary flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground text-xs">GP</span>
          </div>
          Gestão Patrimonial
        </h1>
        <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-logout" className="text-destructive">
          <LogOut className="h-5 w-5" />
        </Button>
      </header>

      <main className="flex-1 p-4 pb-20 max-w-lg mx-auto w-full space-y-6">
        <Card className="border-none shadow-md bg-gradient-to-br from-primary to-secondary text-primary-foreground">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-full">
                <User className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-lg">Olá, {user?.username}!</CardTitle>
                <p className="text-sm opacity-90 text-primary-foreground/80">Painel de Controle</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 gap-4">
          <Button 
            onClick={() => setLocation("/transfers")} 
            data-testid="button-view-transfers"
            className="h-20 text-lg flex flex-col gap-1 items-center justify-center shadow-lg hover-elevate"
          >
            <FileText className="h-6 w-6" />
            Solicitações de Transferência
          </Button>

          <div className="grid grid-cols-2 gap-4">
            <Card className="hover-elevate cursor-pointer border-accent/20 bg-accent/5">
              <CardContent className="p-4 text-center space-y-2">
                <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center mx-auto">
                   <CheckCircle2 className="h-6 w-6 text-accent-foreground" />
                </div>
                <p className="text-xs font-bold text-accent-foreground">Novas</p>
              </CardContent>
            </Card>
            <Card className="hover-elevate cursor-pointer border-secondary/20 bg-secondary/5">
              <CardContent className="p-4 text-center space-y-2">
                <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center mx-auto">
                   <Loader2 className="h-6 w-6 text-secondary-foreground" />
                </div>
                <p className="text-xs font-bold text-secondary-foreground">Em Aberto</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t p-2 flex justify-around items-center md:hidden">
        <Button variant="ghost" className="flex flex-col h-auto py-1 gap-1" onClick={() => setLocation("/dashboard")}>
          <User className="h-5 w-5" />
          <span className="text-[10px]">Início</span>
        </Button>
        <Button variant="ghost" className="flex flex-col h-auto py-1 gap-1" onClick={() => setLocation("/transfers")}>
          <FileText className="h-5 w-5" />
          <span className="text-[10px]">Transferências</span>
        </Button>
      </nav>
    </div>
  );
}
