import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { useAddAnime, useUpdateAnime } from "../hooks/useQueries";
import type { AnimeWithId } from "../types/anime";
import { ANIME_STATUSES, titleToId } from "../types/anime";

interface AnimeFormModalProps {
  open: boolean;
  onClose: () => void;
  editingAnime?: AnimeWithId | null;
}

interface FormData {
  title: string;
  description: string;
  genre: string;
  rating: string;
  status: string;
  episodeCount: string;
}

const DEFAULT_FORM: FormData = {
  title: "",
  description: "",
  genre: "",
  rating: "8",
  status: "Plan to Watch",
  episodeCount: "12",
};

export function AnimeFormModal({
  open,
  onClose,
  editingAnime,
}: AnimeFormModalProps) {
  const [form, setForm] = useState<FormData>(DEFAULT_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addAnime = useAddAnime();
  const updateAnime = useUpdateAnime();
  const isPending = addAnime.isPending || updateAnime.isPending;

  useEffect(() => {
    if (open) {
      if (editingAnime) {
        setForm({
          title: editingAnime.title,
          description: editingAnime.description,
          genre: editingAnime.genre,
          rating: String(Number(editingAnime.rating)),
          status: editingAnime.status,
          episodeCount: String(Number(editingAnime.episodeCount)),
        });
        const existingUrl = editingAnime.image?.getDirectURL();
        setImagePreview(existingUrl ?? null);
      } else {
        setForm(DEFAULT_FORM);
        setImagePreview(null);
      }
      setImageFile(null);
      setUploadProgress(0);
    }
  }, [open, editingAnime]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }

    let imageBlob: ExternalBlob | undefined;
    if (imageFile) {
      const buffer = await imageFile.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      imageBlob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) =>
        setUploadProgress(pct),
      );
    } else if (editingAnime?.image) {
      imageBlob = editingAnime.image;
    }

    const animeInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      genre: form.genre.trim(),
      rating: BigInt(Math.max(1, Math.min(10, Number(form.rating) || 8))),
      status: form.status,
      episodeCount: BigInt(Math.max(0, Number(form.episodeCount) || 0)),
      image: imageBlob,
    };

    try {
      if (editingAnime) {
        await updateAnime.mutateAsync({
          id: editingAnime.id,
          anime: animeInput,
        });
        toast.success("Anime updated!");
      } else {
        const id = titleToId(form.title.trim());
        await addAnime.mutateAsync({ id, anime: animeInput });
        toast.success("Anime added to collection!");
      }
      onClose();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const set =
    (field: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const triggerFileInput = () => fileInputRef.current?.click();

  const clearImage = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    setImagePreview(null);
    setImageFile(null);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-lg border-border bg-popover"
        data-ocid="anime.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold text-foreground">
            {editingAnime ? "Edit Anime" : "Add New Anime"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Cover image upload */}
          <div className="space-y-2">
            <Label>Cover Image</Label>
            <button
              type="button"
              className="relative flex w-full items-center justify-center border-2 border-dashed border-border rounded-lg overflow-hidden cursor-pointer hover:border-primary/50 transition-colors"
              style={{ minHeight: "160px" }}
              onClick={triggerFileInput}
              data-ocid="anime.dropzone"
            >
              {imagePreview ? (
                <>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="absolute inset-0 w-full h-full object-cover opacity-70"
                  />
                  <div className="relative z-10 flex flex-col items-center gap-2 bg-background/60 backdrop-blur-sm rounded-lg px-4 py-2">
                    <ImageIcon className="w-5 h-5 text-foreground" />
                    <span className="text-xs text-foreground">
                      Click to change image
                    </span>
                  </div>
                  <button
                    type="button"
                    className="absolute top-2 right-2 z-20 bg-background/80 rounded-full p-1 hover:bg-destructive/20"
                    onClick={clearImage}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground py-6">
                  <Upload className="w-8 h-8" />
                  <span className="text-sm">Click to upload cover image</span>
                  <span className="text-xs">PNG, JPG, WEBP up to 10MB</span>
                </div>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
              data-ocid="anime.upload_button"
            />
            {isPending && uploadProgress > 0 && (
              <div className="w-full bg-muted rounded-full h-1.5">
                <div
                  className="bg-primary h-1.5 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="anime-title">Title *</Label>
            <Input
              id="anime-title"
              placeholder="e.g. Naruto Shippuden"
              value={form.title}
              onChange={set("title")}
              className="bg-input border-border"
              required
              data-ocid="anime.input"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="anime-desc">Description</Label>
            <Textarea
              id="anime-desc"
              placeholder="Write a short synopsis..."
              value={form.description}
              onChange={set("description")}
              className="bg-input border-border resize-none min-h-[90px]"
              data-ocid="anime.textarea"
            />
          </div>

          {/* Genre */}
          <div className="space-y-1.5">
            <Label htmlFor="anime-genre">Genre</Label>
            <Input
              id="anime-genre"
              placeholder="e.g. Action, Fantasy"
              value={form.genre}
              onChange={set("genre")}
              className="bg-input border-border"
              data-ocid="anime.input"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Rating */}
            <div className="space-y-1.5">
              <Label htmlFor="anime-rating">Rating (1-10)</Label>
              <Input
                id="anime-rating"
                type="number"
                min="1"
                max="10"
                value={form.rating}
                onChange={set("rating")}
                className="bg-input border-border"
                data-ocid="anime.input"
              />
            </div>

            {/* Episodes */}
            <div className="space-y-1.5">
              <Label htmlFor="anime-eps">Episodes</Label>
              <Input
                id="anime-eps"
                type="number"
                min="0"
                value={form.episodeCount}
                onChange={set("episodeCount")}
                className="bg-input border-border"
                data-ocid="anime.input"
              />
            </div>

            {/* Status */}
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  setForm((prev) => ({ ...prev, status: v }))
                }
              >
                <SelectTrigger
                  className="bg-input border-border"
                  data-ocid="anime.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {ANIME_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-border"
              data-ocid="anime.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="anime.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : editingAnime ? (
                "Save Changes"
              ) : (
                "Add to Collection"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
