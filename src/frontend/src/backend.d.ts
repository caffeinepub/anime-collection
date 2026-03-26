import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface AnimeInput {
    status: string;
    title: string;
    episodeCount: bigint;
    description: string;
    genre: string;
    rating: bigint;
    image?: ExternalBlob;
}
export interface Anime {
    status: string;
    title: string;
    episodeCount: bigint;
    createdAt: bigint;
    description: string;
    genre: string;
    rating: bigint;
    image?: ExternalBlob;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAnime(animeId: string, anime: AnimeInput): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteAnime(animeId: string): Promise<void>;
    getAnime(animeId: string): Promise<Anime>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listAnime(): Promise<Array<Anime>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateAnime(animeId: string, anime: AnimeInput): Promise<void>;
}
