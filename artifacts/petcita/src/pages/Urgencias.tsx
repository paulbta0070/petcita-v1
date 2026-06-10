import React, { useState } from "react";
import { 
  useListEmergencies, 
  useCreateEmergency, 
  getListEmergenciesQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Plus } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function Urgencias() {
  const { data: emergencies, isLoading } = useListEmergencies();
  const createEmergency = useCreateEmergency();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const [petName, setPetName] = useState("");
  const [clientName, setClientName] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("alto");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createEmergency.mutateAsync({
      data: {
        petName,
        clientName,
        description,
        severity,
        status: "abierto"
      }
    });
    queryClient.invalidateQueries({ queryKey: getListEmergenciesQueryKey() });
    setOpen(false);
    setPetName(""); setClientName(""); setDescription(""); setSeverity("alto");
  };

  const getSeverityBadge = (severity: string) => {
    switch(severity.toLowerCase()) {
      case 'critico': return <Badge variant="destructive">Crítico</Badge>;
      case 'alto': return <Badge variant="default" className="bg-orange-500 hover:bg-orange-600">Alto</Badge>;
      case 'medio': return <Badge variant="secondary" className="bg-yellow-500 hover:bg-yellow-600 text-white">Medio</Badge>;
      default: return <Badge variant="outline">Bajo</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status.toLowerCase()) {
      case 'abierto': return <Badge variant="outline" className="border-red-200 text-red-700 bg-red-50">Abierto</Badge>;
      case 'en_tratamiento': return <Badge variant="outline" className="border-blue-200 text-blue-700 bg-blue-50">En Tratamiento</Badge>;
      case 'resuelto': return <Badge variant="outline" className="border-green-200 text-green-700 bg-green-50">Resuelto</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <AlertTriangle className="w-8 h-8 text-destructive" />
          Urgencias
        </h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive"><Plus className="w-4 h-4 mr-2" /> Registrar Urgencia</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Nueva Urgencia</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nombre Mascota</Label>
                  <Input value={petName} onChange={e => setPetName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Nombre Cliente</Label>
                  <Input value={clientName} onChange={e => setClientName(e.target.value)} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Severidad</Label>
                <Select value={severity} onValueChange={setSeverity}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione severidad" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critico">Crítico</SelectItem>
                    <SelectItem value="alto">Alto</SelectItem>
                    <SelectItem value="medio">Medio</SelectItem>
                    <SelectItem value="bajo">Bajo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Descripción / Síntomas</Label>
                <Textarea value={description} onChange={e => setDescription(e.target.value)} required />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="destructive" disabled={createEmergency.isPending}>
                  {createEmergency.isPending ? "Registrando..." : "Registrar Urgencia"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha/Hora</TableHead>
                <TableHead>Paciente</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Severidad</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[200px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px] rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px] rounded-full" /></TableCell>
                  </TableRow>
                ))
              ) : emergencies && emergencies.length > 0 ? (
                emergencies.map(e => (
                  <TableRow key={e.id}>
                    <TableCell className="text-muted-foreground text-sm">
                      {format(new Date(e.createdAt), "dd MMM, HH:mm", { locale: es })}
                    </TableCell>
                    <TableCell className="font-medium">{e.petName}</TableCell>
                    <TableCell>{e.clientName}</TableCell>
                    <TableCell className="max-w-[300px] truncate" title={e.description}>
                      {e.description}
                    </TableCell>
                    <TableCell>{getSeverityBadge(e.severity)}</TableCell>
                    <TableCell>{getStatusBadge(e.status)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No hay urgencias registradas actualmente.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}