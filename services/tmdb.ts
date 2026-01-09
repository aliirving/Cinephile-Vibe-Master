import { MovieImages, SearchMode } from "../types";

// Hardcoded API Key to ensure immediate functionality
const API_KEY = "b7d8a763a01cb8b232e6628852d7f3be";
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export interface Suggestion {
  id: number;
  title: string;
  year?: string;
  mediaType: 'movie' | 'tv' | 'person';
}

export const getSuggestions = async (query: string, mode: SearchMode): Promise<Suggestion[]> => {
  if (!query || query.length < 2) return [];

  try {
    let endpoint = 'search/multi';
    if (mode === 'movie' || mode === 'analysis' || mode === 'comparison') endpoint = 'search/movie';
    if (mode === 'series' || mode === 'series_analysis') endpoint = 'search/tv';
    if (mode === 'actor' || mode === 'director' || mode === 'mvp') endpoint = 'search/person';

    const url = `${BASE_URL}/${endpoint}?api_key=${API_KEY}&query=${encodeURIComponent(query.trim())}&language=en-US&page=1&include_adult=false`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const data = await res.json();
    return (data.results || []).slice(0, 8).map((item: any) => ({
      id: item.id,
      title: item.title || item.name,
      year: (item.release_date || item.first_air_date || '').split('-')[0],
      mediaType: item.media_type || (endpoint.includes('movie') ? 'movie' : endpoint.includes('tv') ? 'tv' : 'person')
    }));
  } catch (error) {
    console.error("TMDB Suggestion Error:", error);
    return [];
  }
};

export const getMovieImages = async (title: string, year?: string, mediaType: 'movie' | 'tv' = 'movie'): Promise<MovieImages | undefined> => {
  try {
    // 1. Sanitize Year: Extract the first 4 digits found. 
    // Gemini sometimes returns "1999 (Remastered)" which breaks TMDB search.
    const cleanYear = year ? year.match(/\d{4}/)?.[0] : undefined;
    
    // 2. Select Endpoint and Build Search URL
    // TV search uses 'first_air_date_year' instead of 'year'
    const endpoint = mediaType === 'tv' ? 'search/tv' : 'search/movie';
    const query = encodeURIComponent(title.trim());
    
    let searchUrl = `${BASE_URL}/${endpoint}?api_key=${API_KEY}&query=${query}`;
    
    if (cleanYear) {
      if (mediaType === 'tv') {
        searchUrl += `&first_air_date_year=${cleanYear}`;
      } else {
        searchUrl += `&year=${cleanYear}`;
      }
    }

    const searchRes = await fetch(searchUrl);
    
    if (!searchRes.ok) {
        console.warn(`TMDB API Error: ${searchRes.statusText}`);
        return undefined;
    }

    const searchData = await searchRes.json();

    if (searchData.results && searchData.results.length > 0) {
      // Pick the most popular result (usually the first one)
      const movie = searchData.results[0];
      
      return {
        poster: movie.poster_path ? `${IMAGE_BASE_URL}/w500${movie.poster_path}` : undefined,
        backdrop: movie.backdrop_path ? `${IMAGE_BASE_URL}/w1280${movie.backdrop_path}` : undefined
      };
    }
    
    // FALLBACK: If year was provided but no results found, try searching WITHOUT year
    // This fixes cases where Gemini gives "1999" but TMDB has "1998" or "2000"
    if (cleanYear) {
        // console.log(`TMDB: No results for ${title} (${cleanYear}) in ${endpoint}, retrying without year...`);
        const fallbackUrl = `${BASE_URL}/${endpoint}?api_key=${API_KEY}&query=${query}`;
        const fallbackRes = await fetch(fallbackUrl);
        
        if (fallbackRes.ok) {
            const fallbackData = await fallbackRes.json();
            if (fallbackData.results && fallbackData.results.length > 0) {
                const movie = fallbackData.results[0];
                return {
                    poster: movie.poster_path ? `${IMAGE_BASE_URL}/w500${movie.poster_path}` : undefined,
                    backdrop: movie.backdrop_path ? `${IMAGE_BASE_URL}/w1280${movie.backdrop_path}` : undefined
                };
            }
        }
    }
    
    // console.log(`TMDB: No results found for ${title} (even after fallback)`);
    return undefined;
  } catch (error) {
    console.error("TMDB Fetch Exception:", error);
    return undefined;
  }
};