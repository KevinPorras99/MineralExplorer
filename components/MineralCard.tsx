import React from 'react';
import type { MineralInfo } from '../types';
import { Map } from './Map';

interface MineralCardProps {
  info: MineralInfo;
  image: string | null;
  isFavorited: boolean;
  onToggleFavorite: () => void;
}

const InfoItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</dt>
    <dd className="mt-1 text-sm text-gray-800 dark:text-gray-200 sm:mt-0 sm:col-span-2">{value}</dd>
  </div>
);

const StarIcon: React.FC<{ isFilled: boolean }> = ({ isFilled }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-8 w-8"
    fill={isFilled ? 'currentColor' : 'none'}
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118L2.05 10.1c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.95-.69L11.049 2.927z"
    />
  </svg>
);


export const MineralCard: React.FC<MineralCardProps> = ({ info, image, isFavorited, onToggleFavorite }) => {
  return (
    <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-gray-300 dark:border-gray-700 shadow-2xl rounded-lg overflow-hidden max-w-4xl mx-auto animate-fade-in">
      <div className="md:flex">
        {image && (
          <div className="md:flex-shrink-0 md:w-1/2">
            <img className="h-full w-full object-cover" src={image} alt={`AI-generated image of ${info.name}`} />
          </div>
        )}
        <div className={`p-8 ${image ? 'md:w-1/2' : 'w-full'}`}>
          <div className="flex justify-between items-start">
            <div>
              <div className="uppercase tracking-wide text-sm text-purple-600 dark:text-purple-400 font-semibold">{info.crystalSystem}</div>
              <h2 className="block mt-1 text-3xl leading-tight font-extrabold text-gray-900 dark:text-white">{info.name}</h2>
            </div>
            <button
              onClick={onToggleFavorite}
              className={`p-2 rounded-full transition-colors duration-300 ${isFavorited ? 'text-yellow-400 hover:text-yellow-300' : 'text-gray-400 dark:text-gray-500 hover:text-yellow-400'}`}
              aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
              title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              <StarIcon isFilled={isFavorited} />
            </button>
          </div>

          <p className="mt-4 text-gray-600 dark:text-gray-300">{info.description}</p>
          
          <div className="mt-6 border-t border-gray-200 dark:border-gray-700">
            <dl>
              <InfoItem label="Chemical Formula" value={<code className="bg-gray-200 dark:bg-gray-700 p-1 rounded-md">{info.chemicalFormula}</code>} />
              <InfoItem label="Mohs Hardness" value={info.hardness} />
              <InfoItem label="Color" value={
                  <div className="flex flex-wrap gap-2">
                    {info.color.map((c, i) => (
                        <span key={i} className="px-2 py-1 text-xs font-semibold text-gray-800 dark:text-white bg-gray-200 dark:bg-gray-600 rounded-full">{c}</span>
                    ))}
                  </div>
              } />
              <InfoItem label="Streak" value={info.streak} />
              <InfoItem label="Luster" value={info.luster} />
            </dl>
          </div>

          {info.principalLocations && info.principalLocations.length > 0 && (
            <div className="mt-6">
                <div className="flex items-center gap-2 mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                       <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                       <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Principal Locations</h3>
                </div>
                <Map locations={info.principalLocations} />
                <div className="flex flex-wrap gap-2 mt-3">
                    {info.principalLocations.map((loc, i) => (
                        <span key={i} className="px-3 py-1 text-xs font-semibold text-cyan-800 dark:text-cyan-200 bg-cyan-100 dark:bg-cyan-800/50 rounded-full">{loc.locationName}</span>
                    ))}
                </div>
            </div>
          )}
          
          <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
            <p className="text-gray-600 dark:text-gray-400 italic">
              <span className="font-bold text-cyan-600 dark:text-cyan-400">Did you know?</span> {info.funFact}
            </p>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
        .leaflet-container {
            z-index: 0;
        }
        /* Leaflet Popup Theming */
        .leaflet-popup .leaflet-popup-content-wrapper {
          background: #ffffff;
          color: #1f2937;
          border-radius: 8px;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
          border-width: 0;
        }
        .dark .leaflet-popup .leaflet-popup-content-wrapper {
          background: #374151; /* gray-700 */
          color: #f9fafb; /* gray-50 */
          border: 1px solid #4b5563; /* gray-600 */
        }
        .leaflet-popup .leaflet-popup-tip {
          background: #ffffff;
        }
        .dark .leaflet-popup .leaflet-popup-tip {
          background: #374151; /* gray-700 */
        }
        .leaflet-container a.leaflet-popup-close-button {
          color: #9ca3af; /* gray-400 */
        }
        .dark .leaflet-container a.leaflet-popup-close-button {
          color: #9ca3af; /* gray-400 */
        }
        .leaflet-container a.leaflet-popup-close-button:hover {
          color: #1f2937; /* gray-800 */
        }
        .dark .leaflet-container a.leaflet-popup-close-button:hover {
          color: #f9fafb; /* gray-50 */
        }
      `}</style>
    </div>
  );
};