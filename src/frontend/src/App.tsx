import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Loader2,
  LogIn,
  LogOut,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { AnimeCard } from "./components/AnimeCard";
import { AnimeDetailModal } from "./components/AnimeDetailModal";
import { AnimeFormModal } from "./components/AnimeFormModal";
import { DeleteConfirmDialog } from "./components/DeleteConfirmDialog";
import { ProfileSetupModal } from "./components/ProfileSetupModal";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import {
  useDeleteAnime,
  useGetCallerUserProfile,
  useIsAdmin,
  useListAnime,
} from "./hooks/useQueries";
import type { AnimeWithId } from "./types/anime";
import { ANIME_STATUSES, SAMPLE_ANIME } from "./types/anime";

type FilterStatus = "All" | (typeof ANIME_STATUSES)[number];

export default function App() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const isAuthenticated = !!identity;

  const { data: animeList, isLoading: listLoading } = useListAnime();
  const { data: isAdmin } = useIsAdmin();
  const {
    isLoading: profileLoading,
    isFetched: profileFetched,
    data: userProfile,
  } = useGetCallerUserProfile();
  const deleteAnime = useDeleteAnime();

  const [selectedAnime, setSelectedAnime] = useState<AnimeWithId | null>(null);
  const [editingAnime, setEditingAnime] = useState<AnimeWithId | null>(null);
  const [deletingAnime, setDeletingAnime] = useState<AnimeWithId | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("All");

  const showProfileSetup =
    isAuthenticated &&
    !profileLoading &&
    profileFetched &&
    userProfile === null;

  const rawAnimeList: AnimeWithId[] = useMemo(() => {
    if (animeList && animeList.length > 0) {
      return animeList.map((a, i) => ({
        ...a,
        id: `anime-${i}`,
      }));
    }
    return SAMPLE_ANIME;
  }, [animeList]);

  const filteredAnime = useMemo(() => {
    return rawAnimeList.filter((a) => {
      const matchesSearch =
        !search ||
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.genre.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = filterStatus === "All" || a.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [rawAnimeList, search, filterStatus]);

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      if (error?.message === "User is already authenticated") {
        await clear();
        setTimeout(() => login(), 300);
      }
    }
  };

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const handleDeleteConfirm = async () => {
    if (!deletingAnime) return;
    await deleteAnime.mutateAsync(deletingAnime.id);
    setDeletingAnime(null);
    setSelectedAnime(null);
  };

  const openEdit = (anime: AnimeWithId) => {
    setSelectedAnime(null);
    setEditingAnime(anime);
  };

  const openDelete = (anime: AnimeWithId) => {
    setSelectedAnime(null);
    setDeletingAnime(anime);
  };

  const isEmpty = animeList?.length === 0 && !listLoading;
  const usingSampleData = !animeList || animeList.length === 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster />

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            className="flex items-center gap-2.5"
            data-ocid="nav.link"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-lg text-foreground tracking-tight hidden sm:block">
              AnimeVault
            </span>
          </a>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <Button
                onClick={() => setShowAddForm(true)}
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary hidden sm:flex"
                data-ocid="anime.open_modal_button"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Add Anime
              </Button>
            )}

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border gap-2"
                    data-ocid="nav.dropdown_menu"
                  >
                    <div className="w-5 h-5 rounded-full bg-primary/30 flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">
                        {(userProfile?.name || "U")[0].toUpperCase()}
                      </span>
                    </div>
                    <span className="hidden sm:block text-sm">
                      {userProfile?.name || "Admin"}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="bg-popover border-border"
                >
                  {isAdmin && (
                    <DropdownMenuItem
                      onClick={() => setShowAddForm(true)}
                      className="sm:hidden cursor-pointer"
                      data-ocid="anime.open_modal_button"
                    >
                      <Plus className="w-4 h-4 mr-2" /> Add Anime
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-destructive cursor-pointer"
                    data-ocid="nav.link"
                  >
                    <LogOut className="w-4 h-4 mr-2" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                onClick={handleLogin}
                size="sm"
                variant="outline"
                disabled={loginStatus === "logging-in"}
                className="border-primary/30 text-primary hover:bg-primary/10"
                data-ocid="nav.button"
              >
                {loginStatus === "logging-in" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4 mr-1.5" />
                    Admin Login
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('/assets/generated/anime-hero-banner.dim_1600x500.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/70 to-background" />
          <div className="relative container mx-auto px-4 py-16 sm:py-24 text-center">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="font-display font-extrabold text-4xl sm:text-6xl text-foreground leading-tight">
                My <span className="text-gradient">Anime</span> Collection
              </h1>
              <p className="mt-4 text-muted-foreground text-lg max-w-xl mx-auto">
                A curated vault of stories, adventures, and worlds that left
                their mark.
              </p>
              <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted-foreground">
                <span>{rawAnimeList.length} titles</span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground" />
                <span>
                  {rawAnimeList.filter((a) => a.status === "Completed").length}{" "}
                  completed
                </span>
                <span className="w-1 h-1 rounded-full bg-muted-foreground" />
                <span>
                  {rawAnimeList.filter((a) => a.status === "Watching").length}{" "}
                  watching
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Filters & Search */}
        <section className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by title or genre..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-card border-border"
                data-ocid="anime.search_input"
              />
            </div>
            <div className="flex gap-2 items-center flex-wrap">
              <SlidersHorizontal className="w-4 h-4 text-muted-foreground shrink-0" />
              {(["All", ...ANIME_STATUSES] as FilterStatus[]).map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    filterStatus === s
                      ? "bg-primary/20 border-primary/40 text-primary"
                      : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-border/80"
                  }`}
                  data-ocid="anime.tab"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Collection Grid */}
        <section className="container mx-auto px-4 pb-16">
          {listLoading ? (
            <div
              className="flex justify-center py-24"
              data-ocid="anime.loading_state"
            >
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-muted-foreground">Loading collection...</p>
              </div>
            </div>
          ) : isEmpty && !usingSampleData ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-24 text-center"
              data-ocid="anime.empty_state"
            >
              <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-6">
                <BookOpen className="w-8 h-8 text-primary/60" />
              </div>
              <h2 className="font-display font-bold text-2xl text-foreground mb-2">
                Your vault is empty
              </h2>
              <p className="text-muted-foreground max-w-sm">
                {isAdmin
                  ? "Start building your collection by adding your first anime!"
                  : "No anime have been added to this collection yet."}
              </p>
              {isAdmin && (
                <Button
                  className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
                  onClick={() => setShowAddForm(true)}
                  data-ocid="anime.primary_button"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Anime
                </Button>
              )}
            </motion.div>
          ) : (
            <>
              {usingSampleData && (
                <div className="mb-6 flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="text-xs border-accent/30 text-accent bg-accent/5"
                  >
                    Sample Collection
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {isAdmin
                      ? "These are sample entries — add your own anime above!"
                      : "Showing sample anime"}
                  </span>
                </div>
              )}
              <AnimatePresence>
                {filteredAnime.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-16 text-muted-foreground"
                    data-ocid="anime.empty_state"
                  >
                    No anime match your search.
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {filteredAnime.map((anime, i) => (
                      <AnimeCard
                        key={anime.id}
                        anime={anime}
                        index={i}
                        isAdmin={!!isAdmin}
                        onClick={() => setSelectedAnime(anime)}
                        onEdit={() => openEdit(anime)}
                        onDelete={() => openDelete(anime)}
                      />
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with{" "}
          <span className="text-primary">♥</span> using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </div>
      </footer>

      {/* Modals */}
      <AnimeDetailModal
        anime={selectedAnime}
        open={!!selectedAnime}
        onClose={() => setSelectedAnime(null)}
        isAdmin={!!isAdmin}
        onEdit={() => selectedAnime && openEdit(selectedAnime)}
        onDelete={() => selectedAnime && openDelete(selectedAnime)}
      />

      <AnimeFormModal
        open={showAddForm || !!editingAnime}
        onClose={() => {
          setShowAddForm(false);
          setEditingAnime(null);
        }}
        editingAnime={editingAnime}
      />

      <DeleteConfirmDialog
        open={!!deletingAnime}
        title={deletingAnime?.title ?? ""}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingAnime(null)}
        isPending={deleteAnime.isPending}
      />

      <ProfileSetupModal open={showProfileSetup} />
    </div>
  );
}
