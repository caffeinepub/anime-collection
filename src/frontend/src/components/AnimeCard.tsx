import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Pencil, Play, Star, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import type { AnimeWithId } from "../types/anime";
import { SAMPLE_IMAGES, STATUS_COLORS } from "../types/anime";

interface AnimeCardProps {
  anime: AnimeWithId;
  index: number;
  isAdmin: boolean;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function AnimeCard({
  anime,
  index,
  isAdmin,
  onClick,
  onEdit,
  onDelete,
}: AnimeCardProps) {
  const imageUrl =
    anime.image?.getDirectURL() ?? SAMPLE_IMAGES[anime.id] ?? null;
  const rating = Number(anime.rating);

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
      className="card-hover group relative flex flex-col rounded-xl overflow-hidden bg-card border border-border"
      data-ocid={`anime.item.${index + 1}`}
    >
      {/* Cover Image — clickable area */}
      <button
        type="button"
        className="relative aspect-[2/3] overflow-hidden bg-muted w-full text-left"
        onClick={onClick}
        aria-label={`View details for ${anime.title}`}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={anime.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
            <BookOpen className="w-12 h-12 text-muted-foreground" />
          </div>
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-90" />

        {/* Rating badge */}
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-background/80 backdrop-blur-sm rounded-full px-2 py-1">
          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-semibold text-foreground">
            {rating}/10
          </span>
        </div>

        {/* Admin controls */}
        {isAdmin && (
          <div
            className="absolute top-3 left-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <Button
              size="icon"
              variant="secondary"
              className="w-7 h-7 bg-background/80 backdrop-blur-sm hover:bg-primary/20 hover:text-primary border border-border"
              onClick={onEdit}
              data-ocid={`anime.edit_button.${index + 1}`}
            >
              <Pencil className="w-3 h-3" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="w-7 h-7 bg-background/80 backdrop-blur-sm hover:bg-destructive/20 hover:text-destructive border border-border"
              onClick={onDelete}
              data-ocid={`anime.delete_button.${index + 1}`}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        )}

        {/* Episodes badge */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1 text-xs text-muted-foreground">
          <Play className="w-3 h-3" />
          <span>{Number(anime.episodeCount)} eps</span>
        </div>
      </button>

      {/* Info */}
      <button
        type="button"
        className="p-4 flex flex-col gap-2 flex-1 text-left w-full"
        onClick={onClick}
      >
        <h3 className="font-display font-bold text-base leading-tight text-foreground line-clamp-2">
          {anime.title}
        </h3>
        <div className="flex flex-wrap gap-1">
          {anime.genre
            .split(",")
            .slice(0, 2)
            .map((g) => (
              <Badge
                key={g}
                variant="outline"
                className="text-xs px-2 py-0 border-primary/30 text-primary/80 bg-primary/5"
              >
                {g.trim()}
              </Badge>
            ))}
        </div>
        <Badge
          variant="outline"
          className={`text-xs w-fit ${STATUS_COLORS[anime.status] ?? "bg-muted text-muted-foreground"}`}
        >
          {anime.status}
        </Badge>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-auto pt-1">
          {anime.description}
        </p>
      </button>
    </motion.article>
  );
}
