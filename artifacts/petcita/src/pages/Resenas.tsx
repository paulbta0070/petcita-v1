import React, { useState } from "react";
import { 
  useListReviews, 
  useCreateReview, 
  getListReviewsQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Star, Plus, User } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function Resenas() {
  const { data: reviews, isLoading } = useListReviews();
  const createReview = useCreateReview();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const [clientName, setClientName] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createReview.mutateAsync({
      data: {
        clientName,
        rating: Number(rating),
        comment
      }
    });
    queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey() });
    setOpen(false);
    setClientName(""); setRating("5"); setComment("");
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex text-amber-500">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`w-4 h-4 ${i < rating ? 'fill-current' : 'text-muted-foreground/30'}`} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Star className="w-8 h-8 text-primary" />
          Reseñas
        </h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Añadir Reseña</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Nueva Reseña</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nombre del Cliente</Label>
                <Input value={clientName} onChange={e => setClientName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Calificación (1-5)</Label>
                <Input type="number" min="1" max="5" value={rating} onChange={e => setRating(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Comentario</Label>
                <Textarea value={comment} onChange={e => setComment(e.target.value)} required />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button type="submit" disabled={createReview.isPending}>
                  {createReview.isPending ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-[150px]" />
                <Skeleton className="h-3 w-[100px]" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))
        ) : reviews && reviews.length > 0 ? (
          reviews.map(r => (
            <Card key={r.id}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="text-base flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      {r.clientName}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {format(new Date(r.createdAt), "dd MMM yyyy", { locale: es })}
                    </CardDescription>
                  </div>
                  {renderStars(r.rating)}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/90 italic">"{r.comment}"</p>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-muted-foreground bg-card rounded-lg border border-dashed">
            No hay reseñas registradas.
          </div>
        )}
      </div>
    </div>
  );
}