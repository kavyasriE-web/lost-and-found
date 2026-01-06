import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Item, MatchResult } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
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

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useRegisterUser() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ fullName, email, password }: { fullName: string; email: string; password: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerUser(fullName, email, password);
    },
  });
}

export function useAuthenticateUser() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.authenticateUser(email, password);
    },
  });
}

export function useReportLostItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      itemName: string;
      category: string;
      location: string;
      date: bigint;
      description: string;
      contactInfo: string;
      user: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.reportLostItem(
        data.itemName,
        data.category,
        data.location,
        data.date,
        data.description,
        data.contactInfo,
        data.user
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lostItems'] });
      queryClient.invalidateQueries({ queryKey: ['allItems'] });
      queryClient.invalidateQueries({ queryKey: ['userItems'] });
    },
  });
}

export function useReportFoundItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      itemName: string;
      category: string;
      location: string;
      date: bigint;
      description: string;
      contactInfo: string;
      user: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.reportFoundItem(
        data.itemName,
        data.category,
        data.location,
        data.date,
        data.description,
        data.contactInfo,
        data.user
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['foundItems'] });
      queryClient.invalidateQueries({ queryKey: ['allItems'] });
      queryClient.invalidateQueries({ queryKey: ['userItems'] });
    },
  });
}

export function useGetLostItems() {
  const { actor, isFetching } = useActor();

  return useQuery<Item[]>({
    queryKey: ['lostItems'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLostItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetFoundItems() {
  const { actor, isFetching } = useActor();

  return useQuery<Item[]>({
    queryKey: ['foundItems'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFoundItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllItems() {
  const { actor, isFetching } = useActor();

  return useQuery<Item[]>({
    queryKey: ['allItems'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllItems();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserItems(userName: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Item[]>({
    queryKey: ['userItems', userName],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserItems(userName);
    },
    enabled: !!actor && !isFetching && !!userName,
  });
}

export function useFindMatchesForLostItem(lostItemId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<MatchResult[]>({
    queryKey: ['matchesForLostItem', lostItemId?.toString()],
    queryFn: async () => {
      if (!actor || lostItemId === null) return [];
      return actor.findMatchesForLostItem(lostItemId);
    },
    enabled: !!actor && !isFetching && lostItemId !== null,
  });
}

export function useFindMatchesForFoundItem(foundItemId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<MatchResult[]>({
    queryKey: ['matchesForFoundItem', foundItemId?.toString()],
    queryFn: async () => {
      if (!actor || foundItemId === null) return [];
      return actor.findMatchesForFoundItem(foundItemId);
    },
    enabled: !!actor && !isFetching && foundItemId !== null,
  });
}

export function useGetAllMatches() {
  const { actor, isFetching } = useActor();

  return useQuery<MatchResult[]>({
    queryKey: ['allMatches'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMatches();
    },
    enabled: !!actor && !isFetching,
  });
}
