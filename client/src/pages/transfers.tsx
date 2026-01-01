import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, FileText, CheckCircle2, XCircle } from "lucide-react";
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
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold">Solicitações de Transferência</h1>
      </div>

      <div className="grid gap-6">
        {transfers?.map((transfer) => (
          <Card key={transfer.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xl font-bold">
                Solicitação #{transfer.requestNumber}
              </CardTitle>
              <div className="flex items-center gap-2">
                {transfer.isSigned ? (
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Assinado
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-slate-100 text-slate-700">
                    <XCircle className="w-3 h-3 mr-1" /> Pendente
                  </Badge>
                )}
                <Badge variant="outline">{transfer.assetCondition}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Solicitante</p>
                  <p className="font-medium">{transfer.requester}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Atendente</p>
                  <p className="font-medium">{transfer.handler}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Motivo</p>
                  <p className="font-medium">{transfer.reason}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Arquivo PDF</p>
                  {transfer.pdfUrl ? (
                    <a href={transfer.pdfUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1">
                      <FileText className="w-4 h-4" /> Ver Documento
                    </a>
                  ) : (
                    <p className="text-muted-foreground italic text-sm">Nenhum arquivo</p>
                  )}
                </div>
              </div>

              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nº Patrimônio</TableHead>
                      <TableHead>Descrição</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transfer.equipment.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-mono text-sm">{item.assetNumber}</TableCell>
                        <TableCell>{item.description}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
