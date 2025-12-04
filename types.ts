export enum AppMode {
  SEARCH = 'SEARCH',
  ANALYZE = 'ANALYZE'
}

export interface ImageResult {
  id: string;
  url: string;
  title: string;
  description: string;
}

export interface AnalysisResult {
  text: string;
  relatedTags: string[];
}

export interface GroundingMetadata {
  searchQuery?: string;
  webSources: {
    uri: string;
    title: string;
  }[];
}

export interface SearchState {
  isLoading: boolean;
  query: string;
  results: ImageResult[];
  groundingData: GroundingMetadata | null;
  uploadedImage: string | null; // Base64
  analysis: AnalysisResult | null;
  error: string | null;
}