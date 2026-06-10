import React, { useState } from "react";
import { 
  useListAppointments, 
  useCreateAppointment, 
  getListAppointmentsQueryKey,
  useListPets,
  useListServices
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Plus } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function Citas() {
  const [dateFilter, setDateFilter] = useState(format(new Date(), "yyyy-MM-dd"));
  const { data: appointments, isLoading } = useListAppointments({ date: dateFilter });
  const { data: pets } = useListPets();
  const { data: services } = useListServices();
  
  const createAppointment = useCreateAppointment();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const [petId, setPetId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [time, setTime] = useState("10:00");
  const [notes, setNotes] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!petId || !serviceId) return;
    
    await createAppointment.mutateAsync({
      data: {
        petId: Number(petId),
        serviceId: Number(serviceId),
        date,
        time,
        notes,
        status: "pendiente"
      }
    });
    queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
    setOpen(false);
    setPetId(""); setServiceId(""); setNotes("");
  };

  const getStatusBadge = (status: string) => {
    switch(status.toLowerCase()) {
      case 'pendiente': return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pendiente</Badge>;
      case 'confirmado': return <Badge variant="outline" className="border-blue-200 text-blue-700 bg-blue-50">Confirmado</Badge>;
      case 'completado': return <Badge variant="outline" className="border-green-200 text-green-700 bg-green-50">Completado</Badge>;
      case 'cancelado': return <Badge variant="destructive">Cancelado</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <CalendarIcon className="w-8 h-8 text-primary" />
          Citas
        </h2>
        <div className="flex items-center gap-4">
          <Input 
            type="date" 
            value={dateFilter} 
            onChange={(e) => setDateFilter(e.target.value)} 
            className="w-auto"
          />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" /> Agendar Cita</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Agendar Nueva Cita</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Paciente (Mascota)</Label>
                  <Select value={petId} onValueChange={setPetId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar paciente" />
                    </SelectTrigger>
                    <SelectContent>
                      {pets?.map(p => (
                        <SelectItem key={p.id} value={p.id.toString()}>{p.name} ({p.clientName})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Servicio</Label>
                  <Select value={serviceId} onValueChange={setServiceId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar servicio" />
                    </SelectTrigger>
                    <SelectContent>
                      {services?.map(s => (
                        <SelectItem key={s.id} value={s.id.toString()}>{s.name} - ${s.price}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Fecha</Label>
                    <Input type="date" value={date} onChange={e => setDate(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Hora</Label>
                    <Input type="time" value={time} onChange={e => setTime(e.target.value)} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Notas</Label>
                  <Input value={notes} onChange={e => setNotes(e.target.value)} />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                  <Button type="submit" disabled={createAppointment.isPending}>
                    {createAppointment.isPending ? "Guardando..." : "Guardar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hora</TableHead>
                <TableHead>Paciente</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Servicio</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-[60px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px] rounded-full" /></TableCell>
                  </TableRow>
                ))
              ) : appointments && appointments.length > 0 ? (
                appointments.map(a => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium text-muted-foreground">{a.time.substring(0,5)}</TableCell>
                    <TableCell className="font-medium">{a.petName}</TableCell>
                    <TableCell>{a.clientName}</TableCell>
                    <TableCell>{a.serviceName}</TableCell>
                    <TableCell>{getStatusBadge(a.status)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No hay citas para esta fecha.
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