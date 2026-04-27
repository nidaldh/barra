"use client";

import dynamic from "next/dynamic";

export const MapView = dynamic(() => import("./MapView.client"), { ssr: false });
export const ListingMap = dynamic(() => import("./ListingMap.client"), { ssr: false });
export const CombinedMapPicker = dynamic(() => import("./CombinedMapPicker.client"), { ssr: false });
