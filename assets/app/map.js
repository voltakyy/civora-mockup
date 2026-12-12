"use strict";
  function destroyMaps() {
    activeMaps.forEach((m) => {
      try { m.remove(); } catch (_) {}
    });
    activeMaps = [];
  }

  function createLeafletMap(containerId, center, zoom, layerMode) {
    if (typeof window.L === "undefined") return null;
    const el = document.getElementById(containerId);
    if (!el) return null;
    const map = window.L.map(el, { zoomControl: true }).setView(center, zoom);
    const tileUrl =
      layerMode === "satellite"
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    const tileAttr = layerMode === "satellite" ? "&copy; Esri" : "&copy; OpenStreetMap";
    window.L.tileLayer(tileUrl, { attribution: tileAttr, maxZoom: 19 }).addTo(map);
    activeMaps.push(map);
    setTimeout(() => {
      try { map.invalidateSize(); } catch (_) {}
    }, 100);
    return map;
  }

  function categoryPinIconSvg(catId) {
    const c = 'width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    switch (catId) {
      case "jalan":
        return `<svg ${c}><path d="M4 19 8 5"/><path d="M20 19 16 5"/><path d="M12 6v3"/><path d="M12 13v4"/></svg>`;
      case "drainase":
        return `<svg ${c}><path d="M12 2.7 6.3 10.6a7 7 0 1 0 11.4 0L12 2.7z"/></svg>`;
      case "lampu":
        return `<svg ${c}><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>`;
      case "lingkungan":
        return `<svg ${c}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
      default:
        return `<svg ${c}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 21v-5h6v5"/></svg>`;
    }
  }

  function createPinIcon(reportOrOpts, isReferenceOnly) {
    const opts = typeof reportOrOpts === "string"
      ? { category: "fasilitas", status: reportOrOpts, urgency: "normal" }
      : (reportOrOpts || { category: "fasilitas", status: "diterima", urgency: "normal" });

    const catObj = getCategory(opts.category);
    const isInactive = opts.status === "ditolak" || opts.status === "digabung";
    const isTuntas = opts.status === "tuntas";
    const isCriticalActive = !isReferenceOnly && opts.urgency === "kritis" && !isTuntas && !isInactive;
    const pinClass = isInactive ? "civ-pin-muted" : catObj.pinClass;
    const refClass = isReferenceOnly ? " civ-pin-ref" : "";
    const critClass = isCriticalActive ? " civ-pin-critical" : "";

    const doneHtml = isTuntas
      ? `<span class="civ-pin-done-mark" aria-hidden="true"><svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>`
      : isCriticalActive
      ? `<span class="civ-pin-crit-mark" aria-hidden="true">!</span>`
      : "";
    const pulseHtml = isCriticalActive ? `<span class="civ-pin-pulse" aria-hidden="true"></span>` : "";

    return window.L.divIcon({
      className: "",
      html: `<div class="civ-pin-wrap">${pulseHtml}<div class="civ-pin ${pinClass}${refClass}${critClass}"><span class="civ-pin-inner">${categoryPinIconSvg(opts.category)}</span></div>${doneHtml}</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 30],
      popupAnchor: [0, -30]
    });
  }

