(function (root) {
  "use strict";

  var DEFAULT_LIMITS = { photos: 15, videos: 5 };

  function cleanLimit(value, fallback) {
    var number = Number(value);
    if (!isFinite(number)) return fallback;
    var whole = Math.floor(number);
    return whole >= 1 ? whole : fallback;
  }

  function cleanText(value) {
    return String(value == null ? "" : value).trim();
  }

  function prepare(items, limit, kind) {
    var warnings = [];
    var source = Array.isArray(items) ? items : [];
    var enabled = [];

    source.forEach(function (item, arrayIndex) {
      var slotNumber = arrayIndex + 1;
      if (item == null) return;
      if (typeof item !== "object") {
        warnings.push(kind + " entry " + slotNumber + " was skipped because it is not an object.");
        return;
      }
      if (item.enabled === false) return;
      enabled.push({ item: item, number: slotNumber });
    });

    if (enabled.length > limit) {
      warnings.push(
        kind + ": " + enabled.length + " entries are configured, and the limit is " +
        limit + ". Extra entries were left out."
      );
    }

    var slots = enabled.slice(0, limit).map(function (entry) {
      var item = entry.item;
      return {
        number: entry.number,
        src: cleanText(item.src),
        alt: cleanText(item.alt),
        title: cleanText(item.title),
        caption: cleanText(item.caption),
        poster: cleanText(item.poster)
      };
    });

    return { slots: slots, warnings: warnings };
  }

  function resolveGallery(config) {
    var source = config || {};
    var limits = {
      photos: cleanLimit(source.limits && source.limits.photos, DEFAULT_LIMITS.photos),
      videos: cleanLimit(source.limits && source.limits.videos, DEFAULT_LIMITS.videos)
    };
    var gallery = source.gallery || {};
    var photos = prepare(gallery.photos, limits.photos, "Photos");
    var videos = prepare(gallery.videos, limits.videos, "Videos");

    return {
      limits: limits,
      photos: photos.slots,
      videos: videos.slots,
      warnings: photos.warnings.concat(videos.warnings)
    };
  }

  root.BirthdayMedia = {
    DEFAULT_LIMITS: DEFAULT_LIMITS,
    resolveGallery: resolveGallery
  };
})(typeof window !== "undefined" ? window : globalThis);
