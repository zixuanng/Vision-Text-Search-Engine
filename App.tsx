import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import ResultsGrid from './components/ResultsGrid';
import { AppMode, SearchState, ImageResult, AnalysisResult, GroundingMetadata } from './types';
import { analyzeImageContent, groundSearchQuery } from './services/geminiService';

const MOCK_IMAGES: ImageResult[] = [
  { id: '1', url: 'https://picsum.photos/400/300?random=1', title: 'Modern Office', description: 'Clean workspace with wooden desk' },
  { id: '2', url: 'https://picsum.photos/400/300?random=2', title: 'Mountain Sunset', description: 'Vibrant sunset over snowy peaks' },
  { id: '3', url: 'https://picsum.photos/400/300?random=3', title: 'Abstract Art', description: 'Colorful paint splash on canvas' },
  { id: '4', url: 'https://picsum.photos/400/300?random=4', title: 'Urban City', description: 'Night skyline with city lights' },
  { id: '5', url: 'https://picsum.photos/400/300?random=5', title: 'Coffee Shop', description: 'Barista pouring latte art' },
  { id: '6', url: 'https://picsum.photos/400/300?random=6', title: 'Vintage Car', description: 'Red classic convertible' },
  { id: '7', url: 'https://picsum.photos/400/300?random=7', title: 'Forest Path', description: 'Green trees in misty morning' },
  { id: '8', url: 'https://picsum.photos/400/300?random=8', title: 'Tech Setup', description: 'Coding setup with multiple monitors' },
];

function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.SEARCH);
  const [state, setState] = useState<SearchState>({
    isLoading: false,
    query: '',
    results: MOCK_IMAGES,
    groundingData: null,
    uploadedImage: null,
    analysis: null,
    error: null,
  });

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!state.query.trim()) return;

    setState(prev => ({ ...prev, isLoading: true, groundingData: null, error: null }));

    try {
      // 1. Get Grounding from Gemini 2.5 Flash
      const groundingResult = await groundSearchQuery(state.query);
      
      // 2. Simulate "Retrieval" (In a real app, we'd use embedding vectors here)
      // For demo, we just shuffle mock images
      const shuffled = [...MOCK_IMAGES].sort(() => 0.5 - Math.random());

      setState(prev => ({
        ...prev,
        isLoading: false,
        groundingData: groundingResult.metadata,
        results: shuffled,
      }));
    } catch (error) {
      console.error(error);
      setState(prev => ({ ...prev, isLoading: false, error: "Search failed. Please try again." }));
    }
  };

  const handleAnalyzeUpload = async (base64: string) => {
    setState(prev => ({ ...prev, uploadedImage: base64, isLoading: true, analysis: null, error: null }));
    
    try {
      if (!base64 || !base64.startsWith('data:image/')) {
        throw new Error("Invalid image data received.");
      }

      const analysis = await analyzeImageContent(base64);
      setState(prev => ({
        ...prev,
        isLoading: false,
        analysis,
      }));
    } catch (error) {
      console.error("Analysis Error:", error);
      setState(prev => ({ 
        ...prev, 
        isLoading: false,
        error: "Unable to analyze image. Please ensure the file is a valid image (JPG/PNG) and try again."
      }));
    }
  };

  const handleSearchByImage = async (base64: string) => {
    // Switch to search mode if not already
    setMode(AppMode.SEARCH);
    setState(prev => ({ ...prev, uploadedImage: base64, isLoading: true, query: 'Analyzing image content...', error: null }));

    try {
      if (!base64 || !base64.startsWith('data:image/')) {
        throw new Error("Invalid image data received.");
      }

      // 1. Analyze image first to get text description
      const analysis = await analyzeImageContent(base64);
      
      // 2. Use description to "ground" and search
      const searchTerm = analysis.text ? analysis.text.split('.')[0] : "Visual search";
      const groundingResult = await groundSearchQuery(searchTerm.slice(0, 100)); 
      
      const shuffled = [...MOCK_IMAGES].sort(() => 0.5 - Math.random());

      setState(prev => ({
        ...prev,
        isLoading: false,
        query: searchTerm,
        groundingData: groundingResult.metadata,
        results: shuffled,
      }));

    } catch (error) {
       console.error("Visual Search Error:", error);
       setState(prev => ({ 
         ...prev, 
         isLoading: false, 
         query: '',
         error: "Visual search failed. Please try uploading a different image or check your connection."
       }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header currentMode={mode} setMode={setMode} />

      <main className="flex-grow bg-slate-50">
        
        {/* Error Notification */}
        {state.error && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between shadow-sm animate-fade-in-down">
              <div className="flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">{state.error}</span>
              </div>
              <button 
                onClick={() => setState(prev => ({...prev, error: null}))}
                className="text-red-400 hover:text-red-600 transition-colors p-1"
                aria-label="Dismiss error"
              >
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {mode === AppMode.SEARCH ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            
            {/* Search Hero */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center max-w-3xl mx-auto">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Find assets with natural language</h2>
              
              <div className="relative">
                 <form onSubmit={handleSearch} className="relative flex items-center">
                    <input
                      type="text"
                      className="w-full pl-5 pr-12 py-4 rounded-xl border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none text-lg transition-all shadow-sm"
                      placeholder="Describe what you're looking for (e.g., 'Sunset over mountains')..."
                      value={state.query}
                      onChange={(e) => setState(prev => ({ ...prev, query: e.target.value }))}
                    />
                    <div className="absolute right-3 flex items-center gap-2">
                       <ImageUploader onImageSelected={handleSearchByImage} compact />
                       <button
                        type="submit"
                        className="p-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors"
                       >
                         <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                           <circle cx="11" cy="11" r="8"></circle>
                           <path d="m21 21-4.3-4.3"></path>
                         </svg>
                       </button>
                    </div>
                 </form>
              </div>
              
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm text-slate-500">
                <span>Try:</span>
                <button onClick={() => setState(prev => ({...prev, query: 'Vintage red car'}))} className="hover:text-brand-600 underline">Vintage red car</button>
                <button onClick={() => setState(prev => ({...prev, query: 'Abstract geometric art'}))} className="hover:text-brand-600 underline">Abstract geometric art</button>
                <button onClick={() => setState(prev => ({...prev, query: 'Peaceful forest morning'}))} className="hover:text-brand-600 underline">Peaceful forest morning</button>
              </div>
            </div>

            {/* Grounding Context */}
            {state.groundingData && state.groundingData.webSources.length > 0 && (
              <div className="bg-brand-50 border border-brand-100 rounded-xl p-6">
                <div className="flex items-start gap-3">
                  <div className="bg-white p-2 rounded-full shadow-sm text-brand-600">
                     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-brand-900 uppercase tracking-wide mb-1">Google Search Context</h3>
                    <p className="text-brand-800 mb-3 text-sm">Found {state.groundingData.webSources.length} relevant sources for context enhancement.</p>
                    <div className="flex flex-wrap gap-2">
                      {state.groundingData.webSources.slice(0, 3).map((source, idx) => (
                        <a 
                          key={idx} 
                          href={source.uri} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-xs bg-white text-brand-700 px-3 py-1 rounded-full border border-brand-200 hover:border-brand-300 hover:shadow-sm transition-all flex items-center gap-1"
                        >
                          {source.title.length > 20 ? source.title.substring(0, 20) + '...' : source.title}
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Results */}
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Results</h3>
              <ResultsGrid results={state.results} isLoading={state.isLoading} />
            </div>

          </div>
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Image Analysis</h2>
            <p className="text-slate-500 mb-8">Upload an image to generate detailed captions and tags for indexing.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Upload Side */}
              <div className="space-y-6">
                <ImageUploader onImageSelected={handleAnalyzeUpload} />
                
                {state.uploadedImage && (
                  <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                    <img src={state.uploadedImage} alt="Uploaded" className="w-full h-auto" />
                  </div>
                )}
              </div>

              {/* Analysis Side */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 h-fit">
                {state.isLoading ? (
                  <div className="space-y-4 animate-pulse">
                    <div className="h-6 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-20 bg-slate-200 rounded w-full"></div>
                    <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                    <div className="flex gap-2 pt-2">
                       <div className="h-8 w-16 bg-slate-200 rounded-full"></div>
                       <div className="h-8 w-16 bg-slate-200 rounded-full"></div>
                    </div>
                  </div>
                ) : state.analysis ? (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Generated Caption</h3>
                      <p className="text-slate-800 leading-relaxed">{state.analysis.text}</p>
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Semantic Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {state.analysis.relatedTags.map((tag, i) => (
                          <span key={i} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm font-medium border border-slate-200">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-slate-100">
                       <button 
                         onClick={() => {
                            setMode(AppMode.SEARCH);
                            setState(prev => ({...prev, query: state.analysis?.text || ''}));
                         }}
                         className="w-full py-2 bg-brand-50 text-brand-700 font-medium rounded-lg hover:bg-brand-100 transition-colors flex items-center justify-center gap-2"
                       >
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
                         Search for similar
                       </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-slate-300">
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <path d="M12 18v-6"/>
                      <path d="m9 15 3 3 3-3"/>
                    </svg>
                    <p>Results will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;