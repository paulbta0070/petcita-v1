import React, { useState } from "react";
import { 
  useListInventory, 
  useCreateInventoryItem, 
  getListInventoryQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Package, Plus, Search } from "lucide-react";

export default function Inventario() {
  const [search, setSearch] = useState("");
  const { data: inventory, isLoading } = useListInventory({ search: search || undefined });
  const createItem = useCreateInventoryItem();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Medicamento");
  const [quantity, setQuantity] = useState("10");
  const [minQuantity, setMinQuantity] = useState("5");
  const [unit, setUnit] = useState("unidades");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createItem.mutateAsync({
      data: {
        name,
        category,
        quantity: Number(quantity),
        minQuantity: Number(minQuantity),
        unit
      }
    });
    queryClient.invalidateQueries({ queryKey: getListInventoryQueryKey() });
    setOpen(false);
    setName("");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Package className="w-8 h-8 text-primary" />
          Inventario
        </h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Añadir Artículo</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Nuevo Artículo</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nombre del Artículo</Label>
                <Input value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Categoría</Label>
                  <Input value={category} onChange={e => setCategory(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Unidad (ej. ml, mg, unidades)</Label>
                  <Input value={unit} onChange={e => setUnit(e.target.value)} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Cantidad Actual</Label>
                  <Input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Cantidad Mínima (Alerta)</Label>
                  <Input type="number" value={minQuantity} onChange={e => setMinQuantity(e.target.value)} required />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button type="submit" disabled={createItem.isPending}>
                  {createItem.isPending ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2 bg-card border rounded-md p-2 w-full max-w-sm">
        <Search className="w-5 h-5 text-muted-foreground ml-2" />
        <Input 
          placeholder="Buscar inventario..." 
          className="border-0 shadow-none focus-visible:ring-0" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Artículo</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Stock Actual</TableHead>
                <TableHead>Mínimo</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-[80px]" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-[80px] rounded-full" /></TableCell>
                  </TableRow>
                ))
              ) : inventory && inventory.length > 0 ? (
                inventory.map(item => {
                  const isLow = item.quantity <= item.minQuantity;
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="text-muted-foreground">{item.category}</TableCell>
                      <TableCell className={isLow ? 'text-destructive font-bold' : ''}>
                        {item.quantity} {item.unit}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{item.minQuantity} {item.unit}</TableCell>
                      <TableCell>
                        {isLow ? (
                          <Badge variant="destructive">Stock Bajo</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-transparent dark:bg-emerald-900/30 dark:text-emerald-400">Adecuado</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No se encontraron artículos.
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