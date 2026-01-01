import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginRequest } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, User, Lock } from "lucide-react";

export function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginRequest) {
    setIsLoading(true);
    try {
      const res = await apiRequest("POST", "/api/login", data);
      const { token } = await res.json();
      localStorage.setItem("token", token);
      toast({
        title: "Login bem-sucedido",
        description: "Bem-vindo ao sistema!",
      });
      setLocation("/dashboard");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro no login",
        description: "Usuário ou senha inválidos.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md shadow-lg border-2 border-primary/20">
        <CardHeader className="text-center space-y-1">
          <div className="mx-auto bg-primary w-12 h-12 rounded-full flex items-center justify-center mb-2">
             <User className="text-primary-foreground h-6 w-6" />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-primary">Bem-vindo</CardTitle>
          <CardDescription className="text-muted-foreground">
            Acesse o sistema de gestão patrimonial
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">Usuário</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-username" className="h-12 text-lg focus:ring-2 focus:ring-primary/50" placeholder="admin" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">Senha</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} data-testid="input-password" className="h-12 text-lg focus:ring-2 focus:ring-primary/50" placeholder="••••••" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-bold shadow-md hover:scale-[1.02] transition-transform active:scale-95" 
                disabled={isLoading}
                data-testid="button-login"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : null}
                {isLoading ? "Entrando..." : "Entrar Agora"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
