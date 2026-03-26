import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Pencil, Play, Star, Trash2, X } from "lucide-react";
import type { AnimeWithId } from "../types/anime";
import { SAMPLE_IMAGES, STATUS_COLORS } from "../types/anime";

interface AnimeDetailModalProps {
  anime: AnimeWithId | null;
  open: boolean;
  onClose: () => void;
  isAdmin: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function AnimeDetailModal({
  anime,
  open,
  onClose,
  isAdmin,
  onEdit,
  onDelete,
}: AnimeDetailModalProps) {
  if (!anime) return null;
  const imageUrl =
    anime.image?.getDirectURL() ?? SAMPLE_IMAGES[anime.id] ?? null;
  const rating = Number(anime.rating);
  const stars = [0, 1, 2, 3, 4];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-2xl p-0 overflow-hidden border-border bg-popover"
        data-ocid="anime.dialog"
      >
        <div className="flex flex-col sm:flex-row">
          {/* Image */}
          <div className="relative sm:w-56 shrink-0">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={anime.title}
                className="w-full sm:h-full object-cover max-h-64 sm:max-h-none"
              />
            ) : (
              <div className="w-full h-48 sm:h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                <BookOpen className="w-16 h-16 text-muted-foreground" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-popover hidden sm:block" />
          </div>

          {/* Content */}
          <ScrollArea className="flex-1 max-h-[80vh]">
            <div className="p-6">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl font-bold text-foreground leading-tight pr-8">
                  {anime.title}
                </DialogTitle>
              </DialogHeader>

              <div className="mt-4 flex flex-wrap gap-2 items-center">
                <div className="flex items-center gap-1 bg-yellow-500/10 border border-yellow-500/30 rounded-full px-3 py-1">
                  {stars.map((i) => (
                    <Star
                      key={`star-${i}`}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(rating / 2)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  ))}
                  <span className="text-xs text-yellow-400 font-semibold ml-1">
                    {rating}/10
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className={
                    STATUS_COLORS[anime.status] ??
                    "bg-muted text-muted-foreground"
                  }
                >
                  {anime.status}
                </Badge>
                <div className="flex items-center gap-1 text-muted-foreground text-xs">
                  <Play className="w-3 h-3" />
                  <span>{Number(anime.episodeCount)} episodes</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1">
                {anime.genre.split(",").map((g) => (
                  <Badge
                    key={g}
                    variant="outline"
                    className="text-xs border-primary/30 text-primary/80 bg-primary/5"
                  >
                    {g.trim()}
                  </Badge>
                ))}
              </div>

              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                {anime.description}
              </p>

              {isAdmin && (
                <div className="mt-6 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-primary/30 text-primary hover:bg-primary/10"
                    onClick={onEdit}
                    data-ocid="anime.edit_button"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-destructive/30 text-destructive hover:bg-destructive/10"
                    onClick={onDelete}
                    data-ocid="anime.delete_button"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-sm opacity-70 hover:opacity-100 transition-opacity text-foreground"
          data-ocid="anime.close_button"
        >
          <X className="w-4 h-4" />
        </button>
      </DialogContent>
    </Dialog>
  );
}
