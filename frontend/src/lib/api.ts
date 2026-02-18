import axios, { AxiosInstance, AxiosResponse } from "axios";

// ---------------------------------------------------------------------------
// Types (mirrored from backend schemas)
// ---------------------------------------------------------------------------

export type Gender = "male" | "female" | "unknown";
export type SwipeDirection = "like" | "dislike" | "superlike";
export type Size = "tiny" | "small" | "medium" | "large" | "giant";

export interface Puppy {
  id: string;
  name: string;
  breed: string;
  age_months: number;
  gender: Gender;
  size: Size;
  bio: string | null;
  photo_url: string | null;
  owner_name: string;
  location: string | null;
  is_vaccinated: boolean;
  is_neutered: boolean;
  created_at: string;
  updated_at: string;
}

export interface PuppyCreate {
  name: string;
  breed: string;
  age_months: number;
  gender?: Gender;
  size?: Size;
  bio?: string | null;
  photo_url?: string | null;
  owner_name: string;
  location?: string | null;
  is_vaccinated?: boolean;
  is_neutered?: boolean;
}

export interface SwipeRequest {
  puppy_id: string;
  direction: SwipeDirection;
}

export interface SwipeResult {
  swipe_id: string;
  puppy_id: string;
  direction: SwipeDirection;
  is_match: boolean;
  match?: Match | null;
  created_at: string;
}

export interface Match {
  id: string;
  puppy_a: Puppy;
  puppy_b: Puppy;
  created_at: string;
}

export interface PuppyListResponse {
  items: Puppy[];
  total: number;
  page: number;
  page_size: number;
}

export interface MatchListResponse {
  items: Match[];
  total: number;
  page: number;
  page_size: number;
}

export interface FetchPuppiesParams {
  page?: number;
  page_size?: number;
  breed?: string;
  gender?: Gender;
  size?: Size;
  min_age_months?: number;
  max_age_months?: number;
}

export interface FetchMatchesParams {
  page?: number;
  page_size?: number;
}

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor — attach auth token if present
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("pawmatch_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — normalise errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message: string =
      error?.response?.data?.detail ??
      error?.response?.data?.message ??
      error?.message ??
      "An unexpected error occurred";
    return Promise.reject(new Error(message));
  }
);

// ---------------------------------------------------------------------------
// API functions
// ---------------------------------------------------------------------------

/**
 * Fetch a paginated list of puppies available for swiping.
 */
export async function fetchPuppies(
  params: FetchPuppiesParams = {}
): Promise<PuppyListResponse> {
  const { page = 1, page_size = 10, ...filters } = params;

  const response: AxiosResponse<PuppyListResponse> = await apiClient.get(
    "/api/puppies",
    {
      params: {
        page,
        page_size,
        ...filters,
      },
    }
  );

  return response.data;
}

/**
 * Fetch a single puppy by ID.
 */
export async function fetchPuppyById(puppyId: string): Promise<Puppy> {
  const response: AxiosResponse<Puppy> = await apiClient.get(
    `/api/puppies/${puppyId}`
  );
  return response.data;
}

/**
 * Swipe on a puppy — "like", "dislike", or "superlike".
 * Returns whether the swipe resulted in a match.
 */
export async function swipePuppy(
  puppyId: string,
  direction: SwipeDirection
): Promise<SwipeResult> {
  const payload: SwipeRequest = {
    puppy_id: puppyId,
    direction,
  };

  const response: AxiosResponse<SwipeResult> = await apiClient.post(
    "/api/swipes",
    payload
  );

  return response.data;
}

/**
 * Fetch all matches for the current session/user.
 */
export async function fetchMatches(
  params: FetchMatchesParams = {}
): Promise<MatchListResponse> {
  const { page = 1, page_size = 20 } = params;

  const response: AxiosResponse<MatchListResponse> = await apiClient.get(
    "/api/matches",
    {
      params: { page, page_size },
    }
  );

  return response.data;
}

/**
 * Create / register a new puppy profile.
 */
export async function createPuppy(data: PuppyCreate): Promise<Puppy> {
  const response: AxiosResponse<Puppy> = await apiClient.post(
    "/api/puppies",
    data
  );
  return response.data;
}

/**
 * Update an existing puppy profile.
 */
export async function updatePuppy(
  puppyId: string,
  data: Partial<PuppyCreate>
): Promise<Puppy> {
  const response: AxiosResponse<Puppy> = await apiClient.patch(
    `/api/puppies/${puppyId}`,
    data
  );
  return response.data;
}

/**
 * Delete a puppy profile.
 */
export async function deletePuppy(puppyId: string): Promise<void> {
  await apiClient.delete(`/api/puppies/${puppyId}`);
}

/**
 * Fetch a single match by ID.
 */
export async function fetchMatchById(matchId: string): Promise<Match> {
  const response: AxiosResponse<Match> = await apiClient.get(
    `/api/matches/${matchId}`
  );
  return response.data;
}

/**
 * Undo the last swipe (if the backend supports it).
 */
export async function undoLastSwipe(): Promise<{ success: boolean }> {
  const response: AxiosResponse<{ success: boolean }> = await apiClient.delete(
    "/api/swipes/last"
  );
  return response.data;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Resolve the best display photo for a puppy.
 * Falls back to a deterministic picsum seed so the UI always has an image.
 */
export function resolvePuppyPhoto(puppy: Puppy, width = 400, height = 500): string {
  if (puppy.photo_url) return puppy.photo_url;
  const seed = `puppy-${puppy.id ?? puppy.name}-${puppy.breed}`.replace(/\s+/g, "-").toLowerCase();
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}

/**
 * Format age from months to a human-readable string.
 */
export function formatAge(months: number): string {
  if (months < 1) return "Newborn";
  if (months === 1) return "1 month";
  if (months < 12) return `${months} months`;
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (remainingMonths === 0) return years === 1 ? "1 year" : `${years} years`;
  return years === 1
    ? `1 year, ${remainingMonths}mo`
    : `${years} years, ${remainingMonths}mo`;
}

export default apiClient;