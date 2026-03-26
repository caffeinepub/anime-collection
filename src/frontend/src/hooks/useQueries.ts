import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AnimeInput } from "../backend";
import { useActor } from "./useActor";

export function useListAnime() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["anime"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAnime();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useAddAnime() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, anime }: { id: string; anime: AnimeInput }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.addAnime(id, anime);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anime"] });
    },
  });
}

export function useUpdateAnime() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, anime }: { id: string; anime: AnimeInput }) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.updateAnime(id, anime);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anime"] });
    },
  });
}

export function useDeleteAnime() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.deleteAnime(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anime"] });
    },
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.saveCallerUserProfile({ name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}
