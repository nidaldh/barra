"use client";

import dynamic from "next/dynamic";

export const MapView = dynamic(() => import("./MapView.client"), { ssr: false });
export const PinPicker = dynamic(() => import("./PinPicker.client"), { ssr: false });
export const PolygonDraw = dynamic(() => import("./PolygonDraw.client"), { ssr: false });
export const ListingMap = dynamic(() => import("./ListingMap.client"), { ssr: false });
