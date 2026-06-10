import React, { useState } from "react";
import { 
  useListPets, 
  useCreatePet, 
  getListPetsQueryKey,
  useListClients
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dog, Plus, Search, User } from "lucide-react";

export default function Mascotas() {
  const [search, setSearch] = useState("");
  const { data: pets, isLoading } = useListPets({ search: search || undefined });
  const { data: clients } = useListClients();
  const createPet = useCreatePet();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [species, setSpecies] = useState("Perro");
  const [breed, setBreed] = useState("");
  const [clientId, setClientId] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) return;
    
    await createPet.mutateAsync({
      data: {
        name,
        species,
        breed,
        clientId: Number(clientId)
      }
    });
    queryClient.invalidateQueries({ queryKey: getListPetsQueryKey() });
    setOpen(false);
    setName(""); setSpecies("Perro"); setBreed(""); setClientId("");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Dog className="w-8 h-8 text-primary" />
          Mascotas
        </h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Registrar Mascota</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Nueva Mascota</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Especie</Label>
                  <Select value={species} onValueChange={setSpecies}>
                    <SelectTrigger>
                      <SelectValue placeholder="Especie" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Perro">Perro</SelectItem>
                      <SelectItem value="Gato">Gato</SelectItem>
                      <SelectItem value="Ave">Ave</SelectItem>
                      <SelectItem value="Exótico">Exótico</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Raza</Label>
                  <Input value={breed} onChange={e => setBreed(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Propietario</Label>
                <Select value={clientId} onValueChange={setClientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients?.map(c => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button type="submit" disabled={createPet.isPending}>
                  {createPet.isPending ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2 bg-card border rounded-md p-2 w-full max-w-sm">
        <Search className="w-5 h-5 text-muted-foreground ml-2" />
        <Input 
          placeholder="Buscar mascotas..." 
          className="border-0 shadow-none focus-visible:ring-0" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading ? (
          [...Array(8)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-6 w-[120px]" />
                <Skeleton className="h-4 w-[80px]" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mt-4" />
              </CardContent>
            </Card>
          ))
        ) : pets && pets.length > 0 ? (
          pets.map(p => (
            <Card key={p.id} className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">{p.name}</CardTitle>
                <CardDescription>{p.species} {p.breed ? `- ${p.breed}` : ''}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-sm text-muted-foreground mt-2 bg-secondary/50 p-2 rounded-md">
                  <User className="w-4 h-4 mr-2" />
                  {p.clientName}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-muted-foreground bg-card rounded-lg border border-dashed">
            No se encontraron mascotas.
          </div>
        )}
      </div>
    </div>
  );
}