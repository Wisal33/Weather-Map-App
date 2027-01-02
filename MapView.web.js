import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function MapView({ lat, lon }) {
  const mapContainer = useRef(null);
  const mapInstance = useRef(null);
  const markerInstance = useRef(null);

  useEffect(() => {
    if (lat == null || lon == null) return;

    const latitude = Number(lat);
    const longitude = Number(lon);

    if (!Number.isFinite(latitude) ||
        !Number.isFinite(longitude)) {
      return;
    }

    const position = [latitude, longitude];

    // Create map only once
    if (!mapInstance.current) {
      mapInstance.current = L.map(
        mapContainer.current,
        {
          zoomControl: true,
          scrollWheelZoom: true,
          touchZoom: true,
          dragging: true,
          doubleClickZoom: true,
          tapHold: true
        }
      ).setView(position, 13);

      L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19
        }
      ).addTo(mapInstance.current);
    }

    // Remove the previous marker
    if (markerInstance.current) {
      markerInstance.current.remove();
    }

    // Custom red location marker
    const redIcon = L.divIcon({
      className: 'weather-red-marker',
      html: `
        <svg width="38" height="50"
          viewBox="0 0 38 50"
          xmlns="http://www.w3.org/2000/svg">
          <path
            d="M19 1 C9 1 2 9 2 19
               C2 31 19 48 19 48
               C19 48 36 31 36 19
               C36 9 29 1 19 1Z"
            fill="#ef4444"
            stroke="#ffffff"
            stroke-width="2"
          />
          <circle cx="19" cy="18" r="7"
            fill="#ffffff"/>
        </svg>
      `,
      iconSize: [38, 50],
      iconAnchor: [19, 49],
      popupAnchor: [0, -45]
    });

    // Fixed marker at searched coordinates
    markerInstance.current = L.marker(position, {
      icon: redIcon,
      draggable: false,
      autoPan: false
    }).addTo(mapInstance.current);

    markerInstance.current.bindPopup(
      '<b>Searched weather location</b>'
    );

    // Center map on searched location
    mapInstance.current.setView(position, 13);

    // Fix map sizing after opening
    mapInstance.current.invalidateSize();

  }, [lat, lon]);

  // Clean up when map closes
  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        markerInstance.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={mapContainer}
      style={{
        width: '100%',
        height: window.innerWidth < 600
        ? '320px'
        : '400px',
        borderRadius: '16px',
        overflow: 'hidden',
        zIndex: 1
      }}
    />
  );
}