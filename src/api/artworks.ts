import { type ArtworkResponse } from "../types/artwork";

export async function fetchArtworks(page: number): Promise<ArtworkResponse> {
  const res = await fetch(
    `https://api.artic.edu/api/v1/artworks?page=${page}`
  );

  if (!res.ok) {
    throw new Error("API error");
  }

  return res.json();
}
