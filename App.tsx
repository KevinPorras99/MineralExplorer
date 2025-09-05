import React, { useState, useCallback, useEffect, useRef } from 'react';
import { fetchMineralInfo, generateMineralImage } from './services/geminiService';
import type { MineralInfo } from './types';
import { MineralCard } from './components/MineralCard';
import { Spinner } from './components/Spinner';
import { ThemeToggleButton } from './components/ThemeToggleButton';
import { SuggestedMineralCard } from './components/SuggestedMineralCard';

const COMMON_MINERALS = [
  'Quartz', 'Feldspar', 'Mica', 'Calcite', 'Pyrite', 'Amethyst', 'Garnet',
  'Tourmaline', 'Topaz', 'Opal', 'Fluorite', 'Galena', 'Hematite', 'Magnetite',
  'Halite', 'Gypsum', 'Talc', 'Corundum', 'Beryl', 'Azurite', 'Malachite',
  'Rhodochrosite', 'Sphalerite', 'Chalcopyrite', 'Bornite', 'Diamond', 'Graphite',
  'Sulfur', 'Copper', 'Gold', 'Silver', 'Platinum', 'Apatite', 'Kyanite',
  'Sodalite', 'Labradorite', 'Moonstone', 'Sunstone', 'Turquoise', 'Zircon'
];

type Theme = 'light' | 'dark';

const getInitialTheme = (): Theme => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'dark';
  }
  const storedTheme = localStorage.getItem('mineralExplorerTheme');
  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};


const App: React.FC = () => {
  const [mineralName, setMineralName] = useState<string>('');
  const [mineralData, setMineralData] = useState<MineralInfo | null>(null);
  const [mineralImage, setMineralImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<MineralInfo[]>([]);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSuggestionsVisible, setIsSuggestionsVisible] = useState<boolean>(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState<number>(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [suggestedMinerals, setSuggestedMinerals] = useState<string[]>([]);

  useEffect(() => {
    // Shuffle and pick a few common minerals to suggest on load
    const shuffled = [...COMMON_MINERALS].sort(() => 0.5 - Math.random());
    setSuggestedMinerals(shuffled.slice(0, 5));
  }, []);

  useEffect(() => {
    // Apply theme changes to the document and local storage
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('mineralExplorerTheme', theme);
  }, [theme]);
  
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    try {
      const storedFavorites = localStorage.getItem('mineralExplorerFavorites');
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (err) {
      console.error("Failed to parse favorites from localStorage", err);
      setFavorites([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('mineralExplorerFavorites', JSON.stringify(favorites));
  }, [favorites]);

  const performSearch = useCallback(async (name: string) => {
    if (!name.trim()) {
      setError('Please enter a mineral name.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setMineralData(null);
    setMineralImage(null);
    setIsSuggestionsVisible(false);
    setMineralName(name);

    try {
      // We will only fetch the mineral info to avoid the billing error with image generation.
      const infoResult = await fetchMineralInfo(name);
      
      if (infoResult) {
        setMineralData(infoResult);
        // We set the image to null as we are not fetching it.
        setMineralImage(null); 
      } else {
        throw new Error('Could not retrieve mineral information.');
      }

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.';
      // Provide a more helpful error message for the billing issue.
      if (errorMessage.includes("billed users")) {
         setError("Image generation is disabled. To enable it, please add a billing account to your Google Cloud project.");
      } else {
         setError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSearch = useCallback(() => {
    performSearch(mineralName);
  }, [mineralName, performSearch]);

  const handleClearSearch = useCallback(() => {
    setMineralName('');
    setMineralData(null);
    setMineralImage(null);
    setError(null);
    setSuggestions([]);
    setIsSuggestionsVisible(false);
  }, []);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setMineralName(value);

    if (value.length > 0) {
      const filteredSuggestions = COMMON_MINERALS.filter(mineral =>
        mineral.toLowerCase().startsWith(value.toLowerCase())
      );
      setSuggestions(filteredSuggestions);
      setIsSuggestionsVisible(filteredSuggestions.length > 0);
      setActiveSuggestionIndex(-1);
    } else {
      setSuggestions([]);
      setIsSuggestionsVisible(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    performSearch(suggestion);
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (isSuggestionsVisible) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveSuggestionIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveSuggestionIndex(prev => (prev > 0 ? prev - 1 : 0));
      } else if (event.key === 'Enter') {
        if (activeSuggestionIndex > -1) {
          event.preventDefault();
          handleSuggestionClick(suggestions[activeSuggestionIndex]);
        } else {
          handleSearch();
        }
      } else if (event.key === 'Escape') {
        setIsSuggestionsVisible(false);
      }
    } else if (event.key === 'Enter') {
      handleSearch();
    }
  };

  const handleToggleFavorite = useCallback((mineral: MineralInfo) => {
    setFavorites(prevFavorites => {
      const isFavorited = prevFavorites.some(fav => fav.name === mineral.name);
      if (isFavorited) {
        return prevFavorites.filter(fav => fav.name !== mineral.name);
      } else {
        return [...prevFavorites, mineral];
      }
    });
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSuggestionsVisible(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isCurrentMineralFavorited = mineralData ? favorites.some(fav => fav.name === mineralData.name) : false;

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-white font-sans transition-colors duration-300">
      <div className="container mx-auto px-4 py-8">
        <header className="relative text-center mb-12">
           <div className="absolute top-0 right-0">
             <ThemeToggleButton theme={theme} toggleTheme={toggleTheme} />
           </div>
          <h1 className="text-5xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-cyan-500">
            Mineral Explorer
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Discover the world of minerals with the power of Gemini AI
          </p>
        </header>

        <main>
          <div className="max-w-2xl mx-auto mb-8 relative" ref={searchContainerRef}>
            <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-full shadow-lg p-2">
              <input
                type="text"
                value={mineralName}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                    if (mineralName && suggestions.length > 0) {
                      setIsSuggestionsVisible(true);
                    }
                }}
                placeholder="Enter a mineral, e.g., Amethyst, Pyrite, Quartz..."
                className="w-full bg-transparent text-gray-800 dark:text-white placeholder-gray-500 focus:outline-none px-4 py-2"
                disabled={isLoading}
                autoComplete="off"
              />
              {mineralName && !isLoading && (
                <button
                  onClick={handleClearSearch}
                  className="text-gray-500 hover:text-gray-800 dark:hover:text-white transition-colors duration-200 mr-2"
                  aria-label="Clear search"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
              <button
                onClick={handleSearch}
                disabled={isLoading}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 dark:disabled:bg-purple-900 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-full transition-colors duration-300 flex items-center justify-center"
              >
                {isLoading ? (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  'Explore'
                )}
              </button>
            </div>
            {isSuggestionsVisible && suggestions.length > 0 && (
              <ul className="absolute z-10 w-full top-full mt-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-2xl shadow-lg max-h-60 overflow-y-auto">
                {suggestions.map((suggestion, index) => (
                  <li
                    key={suggestion}
                    className={`px-6 py-3 cursor-pointer text-gray-600 dark:text-gray-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 hover:text-gray-900 dark:hover:text-white transition-colors duration-150 first:rounded-t-2xl last:rounded-b-2xl ${index === activeSuggestionIndex ? 'bg-purple-100 dark:bg-purple-900/50 text-gray-900 dark:text-white' : ''}`}
                    onMouseDown={(e) => e.preventDefault()} // Prevents input blur on click
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-12">
            {isLoading && <Spinner />}
            {error && <div className="text-center text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/50 p-4 rounded-lg max-w-md mx-auto">{error}</div>}
            {mineralData && !isLoading && (
              <MineralCard
                info={mineralData}
                image={mineralImage}
                isFavorited={isCurrentMineralFavorited}
                onToggleFavorite={() => handleToggleFavorite(mineralData)}
              />
            )}
            {!isLoading && !error && !mineralData && (
               <div className="text-center text-gray-500 dark:text-gray-400 animate-fade-in">
                <p className="mb-4">Enter a mineral name to begin, or try one of these suggestions:</p>
                <div className="flex flex-wrap justify-center gap-3">
                  {suggestedMinerals.map(name => (
                    <SuggestedMineralCard
                      key={name}
                      name={name}
                      onClick={() => performSearch(name)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {favorites.length > 0 && (
            <section className="mt-20">
              <h2 className="text-3xl font-bold text-center mb-8 bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-cyan-500">
                My Collection
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {favorites.map(fav => (
                  <div key={fav.name} className="relative group bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-4 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-500/10 dark:hover:shadow-purple-900/20">
                    <div className="cursor-pointer" onClick={() => performSearch(fav.name)}>
                      <p className="font-semibold truncate text-gray-800 dark:text-white">{fav.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{fav.crystalSystem}</p>
                    </div>
                    <button
                      onClick={() => handleToggleFavorite(fav)}
                      className="absolute -top-2 -right-2 p-1 bg-red-600 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-red-500"
                      aria-label={`Remove ${fav.name} from collection`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>

        <footer className="text-center mt-16 text-gray-500 dark:text-gray-600">
          <p>Powered by Google Gemini. All information and images are AI-generated.</p>
        </footer>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;