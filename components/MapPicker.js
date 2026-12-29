'use client';
import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

const BENIN = { lat: 6.3996, lng: 5.6094 };

export default function MapPicker({ value, onChange, label = 'Pin your location' }) {
  const box = useRef(null), map = useRef(), pin = useRef(), change = useRef(onChange), latest = useRef(value);
  change.current = onChange; latest.current = value;
  const [q, setQ] = useState(''), [note, setNote] = useState('');
  const pick = (p) => change.current({ lat: Number(p.lat), lng: Number(p.lng) });
  const show = (v, zoom) => {
    if (!map.current || !v) return;
    pin.current.setLatLng(v).addTo(map.current);
    map.current.setView(v, zoom || map.current.getZoom());
  };
  useEffect(() => {
    let gone = false;
    import('leaflet').then(({ default: L }) => {
      if (gone) return;
      map.current = L.map(box.current, { scrollWheelZoom: false }).setView(latest.current || BENIN, latest.current ? 17 : 14);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(map.current);
      const icon = L.divIcon({ className: '', iconSize: [22, 22], iconAnchor: [11, 11], html: '<span style="display:block;width:22px;height:22px;border-radius:50%;background:#2F5BEA;border:4px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.5)"></span>' });
      pin.current = L.marker(latest.current || BENIN, { icon, draggable: true });
      pin.current.on('dragend', () => pick(pin.current.getLatLng()));
      map.current.on('click', (e) => pick(e.latlng));
      show(latest.current);
    }).catch(() => setNote('The map could not load. Use your current location instead.'));
    return () => { gone = true; map.current?.remove(); map.current = null; };
  }, []); // eslint-disable-line
  useEffect(() => { if (value) show(value); else pin.current?.remove(); }, [value?.lat, value?.lng]); // eslint-disable-line
  const here = () => {
    setNote('Finding you…');
    navigator.geolocation.getCurrentPosition((p) => { pick({ lat: p.coords.latitude, lng: p.coords.longitude }); show({ lat: p.coords.latitude, lng: p.coords.longitude }, 17); setNote(''); },
      () => setNote('Allow location access, or tap the map.'), { enableHighAccuracy: true, timeout: 15000 });
  };
  const search = async () => {
    if (!q.trim()) return;
    setNote('Searching…');
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ng&q=${encodeURIComponent(q)}`);
      const [hit] = await res.json();
      if (!hit) return setNote('Place not found. Tap the map instead.');
      pick({ lat: hit.lat, lng: hit.lon }); show({ lat: Number(hit.lat), lng: Number(hit.lon) }, 17); setNote('');
    } catch { setNote('Search is unavailable. Tap the map instead.'); }
  };
  return <div className="space-y-2">
    <p className="text-sm font-medium">{label}</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="ghost" onClick={here}>Use my current location</button>
      <><input className="field min-w-0 flex-1" aria-label="Search for a place" placeholder="Search a street or landmark" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), search())} /><button type="button" className="ghost" onClick={search}>Search</button></>
    </div>
    <div ref={box} className="isolate h-64 w-full overflow-hidden rounded-xl bg-neutral-100" />
    <p role="status" className="text-xs text-neutral-500">{note || (value ? 'Location pinned.' : 'No location pinned yet.')}</p>
  </div>;
}
