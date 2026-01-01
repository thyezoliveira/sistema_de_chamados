import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, FileText, User } from "lucide-react";
import { type TransferWithEquipment } from "@shared/schema";

export function TransfersPage() {
  const [, setLocation] = useLocation();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      setLocation("/");
    }
  }, [token, setLocation]);

  const { data: transfers, isLoading } = useQuery<TransferWithEquipment[]>({
    queryKey: ["/api/transfers"],
    queryFn: async () => {
      const res = await fetch("/api/transfers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Não autorizado");
      return res.json();
    },
    enabled: !!token,
  });

  if (isLoading) {
    return <div className="p-8 text-center">Carregando...</div>;
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="p-4 border-b bg-card sticky top-0 z-50 flex items-center gap-4 shadow-sm">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold text-primary">Transferências</h1>
      </header>

      <main className="p-4 max-w-lg mx-auto space-y-4">
        {transfers?.map((transfer) => (
          <Card key={transfer.id} className="border-none shadow-md overflow-hidden">
            <div className="bg-primary/10 p-3 flex justify-between items-center border-b border-primary/10">
              <span className="text-xs font-bold text-primary">#{transfer.requestNumber}</span>
              <Badge variant={transfer.isSigned ? "default" : "secondary"} className="text-[10px] h-5">
                {transfer.isSigned ? "Assinado" : "Pendente"}
              </Badge>
            </div>
            <CardContent className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Solicitante</p>
                  <p className="font-medium truncate">{transfer.requester}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Estado</p>
                  <p className="font-medium capitalize">{transfer.assetCondition}</p>
                </div>
              </div>

              <div className="bg-muted/30 p-3 rounded-lg space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold flex items-center gap-1">
                   Equipamentos ({transfer.equipment.length})
                </p>
                <div className="space-y-1">
                  {transfer.equipment.map(item => (
                    <div key={item.id} className="text-xs flex justify-between border-b border-border/50 pb-1 last:border-0">
                      <span className="font-mono text-primary/70">{item.assetNumber}</span>
                      <span className="text-muted-foreground truncate max-w-[120px]">{item.description}</span>
                    </div>
                  ))}
                </div>
              </div>

              {transfer.pdfUrl && (
                <Button variant="outline" size="sm" className="w-full text-xs h-8 border-primary/20 text-primary" asChild>
                  <a href={transfer.pdfUrl} target="_blank" rel="noreferrer">
                    <FileText className="w-3 h-3 mr-2" /> Visualizar Documento
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t p-2 flex justify-around items-center md:hidden shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <Button variant="ghost" className="flex flex-col h-auto py-1 gap-1 text-muted-foreground" onClick={() => setLocation("/dashboard")}>
          <User className="h-5 w-5" />
          <span className="text-[10px]">Início</span>
        </Button>
        <Button variant="ghost" className="flex flex-col h-auto py-1 gap-1 text-primary" onClick={() => setLocation("/transfers")}>
          <FileText className="h-5 w-5" />
          <span className="text-[10px]">Transferências</span>
        </Button>
      </nav>
    </div>
  );
}
