"use client";

import { useEffect, useRef, useState } from "react";
import type { Point } from "../utils/hexUtils";

const MAX_ZOOM = 6;
const ZOOM_STEP = 1.3;
// Posun ukazatele v pixelech, od kterého jde o tažení, ne o kliknutí
const DRAG_THRESHOLD = 5;

interface MapView {
  x: number;
  y: number;
  zoom: number;
}

const INITIAL_VIEW: MapView = { x: 0, y: 0, zoom: 1 };

// Poslední zobrazení podle klíče; přežije přechod na jinou stránku, ne obnovení prohlížeče
const savedViews = new Map<string, MapView>();

/**
 * Posun a přiblížení mapy v SVG: tažení, kolečko a tlačítka.
 * @param {number} halfWidth - Polovina šířky celé mapy v jednotkách SVG.
 * @param {number} halfHeight - Polovina výšky celé mapy v jednotkách SVG.
 * @param {Function} onClick - Kliknutí do mapy bez tažení; dostává bod mapy.
 * @param {string} viewKey - Klíč, pod kterým se zobrazení pamatuje; bez něj začíná vždy na celé mapě.
 * @returns {object} - Ref a vlastnosti pro element svg a funkce pro přiblížení.
 */
export function useMapView(
  halfWidth: number,
  halfHeight: number,
  onClick: (point: Point) => void,
  viewKey?: string
) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const clampView = ({ x, y, zoom }: MapView): MapView => ({
    x: Math.max(-halfWidth, Math.min(halfWidth, x)),
    y: Math.max(-halfHeight, Math.min(halfHeight, y)),
    zoom: Math.max(1, Math.min(MAX_ZOOM, zoom)),
  });

  // Mapa se mezitím mohla zmenšit, např. načtením starší uložené hry
  const [view, setView] = useState(() =>
    clampView((viewKey !== undefined && savedViews.get(viewKey)) || INITIAL_VIEW)
  );
  useEffect(() => {
    if (viewKey !== undefined) savedViews.set(viewKey, view);
  }, [viewKey, view]);

  // Bod mapy pod ukazatelem
  const toMapPoint = (clientX: number, clientY: number): Point | null => {
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return null;
    const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    return { x, y };
  };

  // Přiblíží mapu tak, aby bod pod ukazatelem zůstal na místě
  const zoomBy = (factor: number, anchor?: Point | null) =>
    setView((prev) => {
      const zoom = Math.max(1, Math.min(MAX_ZOOM, prev.zoom * factor));
      const share = 1 - prev.zoom / zoom;
      const { x, y } = anchor ?? prev;
      return clampView({
        x: prev.x + (x - prev.x) * share,
        y: prev.y + (y - prev.y) * share,
        zoom,
      });
    });

  const wheelRef = useRef<(e: WheelEvent) => void>(() => {});
  useEffect(() => {
    wheelRef.current = (e) => {
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP, toMapPoint(e.clientX, e.clientY));
    };
  });

  // React registruje kolečko pasivně, stránku by pak nešlo zadržet
  useEffect(() => {
    const svg = svgRef.current;
    const handleWheel = (e: WheelEvent) => wheelRef.current(e);
    svg?.addEventListener("wheel", handleWheel, { passive: false });
    return () => svg?.removeEventListener("wheel", handleWheel);
  }, []);

  const width = (2 * halfWidth) / view.zoom;
  const height = (2 * halfHeight) / view.zoom;

  return {
    svgRef,
    zoom: view.zoom,
    zoomIn: () => zoomBy(ZOOM_STEP),
    zoomOut: () => zoomBy(1 / ZOOM_STEP),
    resetView: () => setView(INITIAL_VIEW),
    svgProps: {
      viewBox: `${view.x - width / 2} ${view.y - height / 2} ${width} ${height}`,
      onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => {
        if (e.button !== 0) return;
        dragRef.current = { x: e.clientX, y: e.clientY, moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => {
        const drag = dragRef.current;
        const scale = svgRef.current?.getScreenCTM()?.a;
        if (!drag || !scale) return;
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        dragRef.current = { x: e.clientX, y: e.clientY, moved: true };
        setView((prev) => clampView({ ...prev, x: prev.x - dx / scale, y: prev.y - dy / scale }));
      },
      onPointerUp: (e: React.PointerEvent<SVGSVGElement>) => {
        const drag = dragRef.current;
        dragRef.current = null;
        const point = drag && !drag.moved && toMapPoint(e.clientX, e.clientY);
        if (point) onClick(point);
      },
      onPointerCancel: () => {
        dragRef.current = null;
      },
    },
  };
}
