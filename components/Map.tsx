import React, { useEffect, useRef } from 'react';
import type { Location } from '../types';

// Since Leaflet is loaded from a CDN, we need to tell TypeScript about the 'L' global variable.
declare const L: any;

interface MapProps {
  locations: Location[];
}

export const Map: React.FC<MapProps> = ({ locations }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null); // To hold the map instance

  useEffect(() => {
    if (!mapContainerRef.current || locations.length === 0) {
      return;
    }

    // Initialize the map only if it hasn't been initialized yet
    if (!mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapContainerRef.current, {
            scrollWheelZoom: false,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;
    
    // Clear existing markers
    map.eachLayer((layer: any) => {
        if (layer instanceof L.Marker) {
            map.removeLayer(layer);
        }
    });


    if (locations.length > 0) {
      const markers = locations.map(loc => 
        L.marker([loc.latitude, loc.longitude]).bindPopup(loc.locationName)
      );
      
      markers.forEach(marker => marker.addTo(map));
      
      const group = L.featureGroup(markers);
      map.fitBounds(group.getBounds().pad(0.3));
    }


    // Cleanup function to run when the component unmounts
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [locations]); // Re-run effect if locations change

  return <div ref={mapContainerRef} className="h-64 w-full rounded-lg border border-gray-300 dark:border-gray-600" />;
};