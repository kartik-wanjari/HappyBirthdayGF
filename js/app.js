(function () {
  "use strict";

  var config = window.SITE_CONFIG;
  var screens = Array.prototype.slice.call(document.querySelectorAll(".screen"));
  var activeScreen = "";
  var wishes = [];
  var wishIndex = 0;
  var wishLock = false;
  var typeTimer = 0;
  var floatTimer = 0;
  var painted = false;
  var mediaReady = false;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var galleryItems = { photo: [], video: [] };
  var viewerKind = "photo";
  var viewerIndex = 0;

  var dialog = document.getElementById("viewer");
  var stage = document.getElementById("viewer-stage");
  var layout = document.getElementById("viewer-layout");
  var floatingLayer = document.getElementById("floating-layer");

  if (!config || !window.BirthdayMedia) {
    var failure = document.createElement("p");
    failure.className = "noscript-note";
    failure.textContent = "The page settings did not load. Check js/config.js and js/media.js.";
    document.body.prepend(failure);
    return;
  }

  var editParam = new URLSearchParams(location.search).get("edit");
  var editFromQuery = editParam === "1" || editParam === "true";
  var showEmpty = editFromQuery || (config.gallery && config.gallery.showEmptySlots === true);

  function recipientName() {
    return config.recipient && config.recipient.name ? String(config.recipient.name).trim() : "";
  }

  function fill(template, vars) {
    var data = Object.assign({ name: recipientName(), current: "", total: "" }, vars || {});
    return String(template == null ? "" : template).replace(/\{(\w+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? String(data[key]) : match;
    });
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    var node = byId(id);
    node.textContent = value == null ? "" : String(value);
    return node;
  }

  function padNumber(number) {
    return String(number).padStart(2, "0");
  }

  function fileFor(dir, number, extension) {
    var cleanDir = String(dir || "").replace(/\/+$/, "");
    var cleanExt = String(extension || "").replace(/^\./, "").toLowerCase();
    return cleanDir + "/" + padNumber(number) + "." + cleanExt;
  }

  function extensionsOf(value, fallback) {
    if (!Array.isArray(value) || !value.length) return fallback.slice();
    return value
      .map(function (item) { return String(item).replace(/^\./, "").toLowerCase(); })
      .filter(Boolean);
  }

  function applyTheme() {
    var theme = config.theme || {};
    var map = {
      paper: "--paper",
      ink: "--ink",
      muted: "--muted",
      accent: "--accent",
      accentDeep: "--accent-deep"
    };
    Object.keys(map).forEach(function (key) {
      if (theme[key]) document.documentElement.style.setProperty(map[key], theme[key]);
    });
  }

  function applyIdentity() {
    if (config.lang) document.documentElement.lang = config.lang;
    var name = recipientName();
    var title = name ? "Happy Birthday, " + name : "Happy Birthday";
    document.title = title;
    var description = fill(config.landing && config.landing.greeting);
    var descriptionMeta = document.querySelector('meta[name="description"]');
    var socialTitle = document.querySelector('meta[property="og:title"]');
    var socialDescription = document.querySelector('meta[property="og:description"]');
    if (descriptionMeta) descriptionMeta.setAttribute("content", description);
    if (socialTitle) socialTitle.setAttribute("content", title);
    if (socialDescription) socialDescription.setAttribute("content", description);
  }

  function applyStaticCopy() {
    var landing = config.landing || {};
    var wishCopy = config.wishes || {};
    var gallery = config.gallery || {};
    var finale = config.finale || {};
    var name = recipientName();

    setText("cover-eyebrow", fill(landing.eyebrow));
    setText("cover-heading", fill(landing.title));
    setText("cover-name", name);
    byId("cover-title").setAttribute("aria-label", [fill(landing.title), name].filter(Boolean).join(" "));
    byId("cover-heading").setAttribute("aria-hidden", "true");
    byId("cover-name").setAttribute("aria-hidden", "true");
    setText("enter-button", fill(landing.button));

    setText("wishes-back", fill(wishCopy.backLabel || "Back"));
    setText("wishes-eyebrow", fill(wishCopy.eyebrow));
    setText("wishes-title", fill(wishCopy.heading));
    setText("wishes-lead", fill(wishCopy.lead));
    byId("wishes-eyebrow").hidden = !fill(wishCopy.eyebrow);
    byId("wishes-lead").hidden = !fill(wishCopy.lead);

    setText("gallery-back", fill(gallery.backLabel || "Back"));
    setText("gallery-eyebrow", fill(gallery.eyebrow));
    setText("gallery-title", fill(gallery.heading));
    setText("gallery-intro", fill(gallery.intro));
    setText("photos-heading", fill(gallery.photosHeading || "Photos"));
    setText("videos-heading", fill(gallery.videosHeading || "Videos"));
    byId("gallery-eyebrow").hidden = !fill(gallery.eyebrow);
    byId("gallery-intro").hidden = !fill(gallery.intro);

    setText("finale-heading", fill(finale.heading));
    setText("restart-button", fill(finale.button));
    var copy = byId("finale-copy");
    copy.replaceChildren();
    (Array.isArray(finale.paragraphs) ? finale.paragraphs : []).forEach(function (paragraph) {
      var text = fill(paragraph);
      if (!text) return;
      var p = document.createElement("p");
      p.textContent = text;
      copy.append(p);
    });

    var figure = byId("finale-figure");
    var image = byId("finale-image");
    if (finale.image) {
      image.alt = fill(finale.imageAlt || "");
      image.src = finale.image;
      figure.hidden = false;
      image.addEventListener("error", function () {
        figure.hidden = true;
      });
    }

    var banner = byId("edit-banner");
    if (showEmpty) {
      var slotPlan = window.BirthdayMedia.resolveGallery(config);
      var reason = editFromQuery
        ? "Remove ?edit=1 from the link before you share it."
        : "Set gallery.showEmptySlots to false in js/config.js before you share it.";
      banner.textContent = "Showing " + slotPlan.photos.length + " photo slots and " +
        slotPlan.videos.length + " video slots, including empty ones. " + reason;
      banner.hidden = false;
    }
  }

  function screenFromHash() {
    var name = location.hash.replace(/^#/, "");
    return name === "wishes" || name === "gallery" ? name : "cover";
  }

  function showScreen(name, options) {
    activeScreen = name;
    screens.forEach(function (screen) {
      var on = screen.id === name;
      screen.hidden = !on;
      screen.inert = !on;
      screen.classList.toggle("is-active", on);
    });
    window.scrollTo(0, 0);
    if (name === "cover") {
      startGreeting();
      startFloating();
    } else {
      stopGreeting();
      stopFloating();
    }
    if (name === "gallery") paintGallery();
    if (options && options.focus) {
      var heading = byId(name + "-title");
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  function go(name) {
    if (name === activeScreen) return;
    showScreen(name, { focus: true });
    var url = new URL(location.href);
    url.hash = name === "cover" ? "" : name;
    history.pushState({ screen: name }, "", url);
  }

  function startGreeting() {
    stopGreeting();
    var full = fill(config.landing && config.landing.greeting);
    setText("greeting-spacer", full);
    setText("greeting-full", full);
    var visual = byId("greeting-visual");
    if (reducedMotion) {
      visual.textContent = full;
      return;
    }
    visual.textContent = "";
    var index = 0;
    var step = function () {
      index += 1;
      visual.textContent = full.slice(0, index);
      if (index < full.length) typeTimer = window.setTimeout(step, 42);
    };
    typeTimer = window.setTimeout(step, 280);
  }

  function stopGreeting() {
    window.clearTimeout(typeTimer);
  }

  function wishItems() {
    var items = config.wishes && config.wishes.items;
    if (!Array.isArray(items)) return [];
    return items.filter(function (item) {
      return item && item.enabled !== false && String(item.text || "").trim();
    }).map(function (item) {
      return {
        emoji: String(item.emoji || "").trim(),
        text: String(item.text || "").trim(),
        image: String(item.image || "").trim(),
        imageAlt: String(item.imageAlt || "").trim()
      };
    });
  }

  function updateWishControls() {
    var wishCopy = config.wishes || {};
    var total = wishes.length;
    var counter = byId("wishes-counter");
    var button = byId("wishes-next");
    var done = wishIndex >= total;
    counter.hidden = wishIndex === 0 || total === 0;
    counter.textContent = fill(wishCopy.counter || "{current} of {total}", {
      current: wishIndex,
      total: total
    });
    button.textContent = fill(done ? (wishCopy.doneButton || "Continue") : (wishCopy.nextButton || "Next"));
  }

  function resetWishes() {
    wishes = wishItems();
    wishIndex = 0;
    byId("wishes-list").replaceChildren();
    byId("wishes-live").textContent = "";
    updateWishControls();
  }

  function appendWish(wish) {
    var item = document.createElement("li");
    item.className = "wish";
    var body = document.createElement("div");
    body.className = "wish__body";
    if (wish.emoji) {
      var emoji = document.createElement("span");
      emoji.className = "wish__emoji";
      emoji.setAttribute("aria-hidden", "true");
      emoji.textContent = wish.emoji;
      body.append(emoji);
    }
    var paragraph = document.createElement("p");
    paragraph.textContent = fill(wish.text);
    body.append(paragraph);
    item.append(body);

    if (wish.image) {
      item.classList.add("wish--has-image");
      var image = document.createElement("img");
      image.src = wish.image;
      image.alt = fill(wish.imageAlt);
      image.addEventListener("error", function () {
        item.classList.remove("wish--has-image");
        image.remove();
      });
      item.append(image);
    }

    byId("wishes-list").append(item);
    byId("wishes-live").textContent = fill(wish.text);
    item.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
  }

  function onWishClick() {
    if (wishLock) return;
    if (wishIndex >= wishes.length) {
      go("gallery");
      return;
    }
    appendWish(wishes[wishIndex]);
    wishIndex += 1;
    updateWishControls();
    if (!reducedMotion) {
      wishLock = true;
      window.setTimeout(function () { wishLock = false; }, 280);
    }
  }

  function probeImage(src) {
    return new Promise(function (resolve) {
      var image = new Image();
      var settled = false;
      var timer = window.setTimeout(function () { finish(false); }, 12000);
      function finish(ok) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        image.onload = null;
        image.onerror = null;
        resolve(ok);
      }
      image.onload = function () { finish(true); };
      image.onerror = function () { finish(false); };
      image.src = src;
    });
  }

  function probeVideo(src) {
    return new Promise(function (resolve) {
      var video = document.createElement("video");
      var settled = false;
      var timer = window.setTimeout(function () { finish(false); }, 8000);
      var finish = function (ok) {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        video.onloadedmetadata = null;
        video.onerror = null;
        video.removeAttribute("src");
        video.load();
        resolve(ok);
      };
      video.preload = "metadata";
      video.muted = true;
      video.onloadedmetadata = function () { finish(true); };
      video.onerror = function () { finish(false); };
      video.src = src;
    });
  }

  function mapPool(items, size, task) {
    var results = new Array(items.length);
    var next = 0;
    var workers = Math.min(size, items.length);
    var jobs = [];
    function worker() {
      if (next >= items.length) return Promise.resolve();
      var current = next;
      next += 1;
      return Promise.resolve(task(items[current], current)).then(function (value) {
        results[current] = value;
        return worker();
      });
    }
    for (var i = 0; i < workers; i += 1) jobs.push(worker());
    return Promise.all(jobs).then(function () { return results; });
  }

  function hydrate(slots, options) {
    return mapPool(slots, 4, function (slot) {
      var next = Object.assign({}, slot);
      function missing(attempted) {
        next.attemptedSrc = attempted || "";
        next.src = "";
        next.broken = Boolean(attempted);
        return next;
      }
      if (next.src) {
        return options.probe(next.src).then(function (ok) {
          if (!ok) {
            console.warn("Missing " + options.kind + ": " + next.src);
            return missing(next.src);
          }
          return next;
        });
      }
      if (!options.discover) return Promise.resolve(next);
      var chain = Promise.resolve("");
      options.extensions.forEach(function (extension) {
        chain = chain.then(function (found) {
          if (found) return found;
          var candidate = fileFor(options.dir, slot.number, extension);
          return options.probe(candidate).then(function (ok) { return ok ? candidate : ""; });
        });
      });
      return chain.then(function (found) {
        if (found) {
          next.src = found;
          return next;
        }
        return next;
      });
    });
  }

  var mediaPromise = (function () {
    var plan = window.BirthdayMedia.resolveGallery(config);
    plan.warnings.forEach(function (warning) { console.warn(warning); });
    var gallery = config.gallery || {};
    var discover = gallery.discover === true;
    var photosDir = gallery.photosDir || "media/photos";
    var videosDir = gallery.videosDir || "media/videos";
    return Promise.all([
      hydrate(plan.photos, {
        kind: "photo",
        dir: photosDir,
        discover: discover,
        extensions: extensionsOf(gallery.photoExtensions, ["jpg"]),
        probe: probeImage
      }),
      hydrate(plan.videos, {
        kind: "video",
        dir: videosDir,
        discover: discover,
        extensions: extensionsOf(gallery.videoExtensions, ["mp4"]),
        probe: probeVideo
      })
    ]).then(function (result) {
      mediaReady = true;
      return {
        photos: result[0],
        videos: result[1],
        limits: plan.limits,
        photosDir: photosDir,
        videosDir: videosDir,
        photoExt: extensionsOf(gallery.photoExtensions, ["jpg"])[0] || "jpg",
        videoExt: extensionsOf(gallery.videoExtensions, ["mp4"])[0] || "mp4"
      };
    });
  })();

  function labelFor(kind, slot) {
    var prefix = kind === "video" ? "Video " : "Photo ";
    return slot.title || prefix + padNumber(slot.number);
  }

  function emptyCard(kind, slot, dir, extension) {
    var item = document.createElement("li");
    item.className = "shot shot--empty";
    item.setAttribute("data-kind", kind);
    item.setAttribute("data-slot", String(slot.number));
    var frame = document.createElement("div");
    frame.className = "shot__frame";
    var index = document.createElement("span");
    index.className = "shot__index";
    index.textContent = (kind === "video" ? "Video " : "Photo ") + padNumber(slot.number);
    var hint = document.createElement("span");
    hint.className = "shot__hint";
    hint.textContent = slot.broken
      ? "This file did not load."
      : "Set src in js/config.js, or add the file below.";
    var path = document.createElement("code");
    path.textContent = slot.broken && slot.attemptedSrc
      ? slot.attemptedSrc
      : fileFor(dir, slot.number, extension);
    frame.append(index, hint, path);
    item.append(frame);
    if (slot.title || slot.caption) item.append(copyBlock(slot));
    return item;
  }

  function copyBlock(slot) {
    var copy = document.createElement("div");
    copy.className = "shot__copy";
    if (slot.title) {
      var heading = document.createElement("h3");
      heading.textContent = fill(slot.title);
      copy.append(heading);
    }
    if (slot.caption) {
      var caption = document.createElement("p");
      caption.textContent = fill(slot.caption);
      copy.append(caption);
    }
    return copy;
  }

  function photoCard(slot, index) {
    var item = document.createElement("li");
    item.className = "shot shot--photo";
    item.setAttribute("data-kind", "photo");
    item.setAttribute("data-slot", String(slot.number));
    var button = document.createElement("button");
    button.type = "button";
    button.className = "shot__hit";
    var image = document.createElement("img");
    image.alt = fill(slot.alt || slot.title || "Photo " + padNumber(slot.number));
    image.loading = "lazy";
    image.decoding = "async";
    image.src = slot.src;
    image.addEventListener("error", function () {
      image.alt = "This photo could not be displayed.";
    });
    button.append(image);
    button.addEventListener("click", function () { openViewer("photo", index); });
    item.append(button);
    if (slot.title || slot.caption) item.append(copyBlock(slot));
    return item;
  }

  function videoCard(slot, index) {
    var item = document.createElement("li");
    item.className = "shot shot--video";
    item.setAttribute("data-kind", "video");
    item.setAttribute("data-slot", String(slot.number));
    var frame = document.createElement("div");
    frame.className = "shot__frame";
    var preview = document.createElement("video");
    preview.className = "shot__preview";
    preview.muted = true;
    preview.playsInline = true;
    preview.preload = slot.poster ? "none" : "metadata";
    preview.tabIndex = -1;
    preview.setAttribute("aria-hidden", "true");
    if (slot.poster) preview.poster = slot.poster;
    preview.src = slot.src;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "shot__hit shot__hit--overlay";
    button.setAttribute("aria-label", "Play " + labelFor("video", slot));
    var icon = document.createElement("span");
    icon.className = "play-icon";
    icon.setAttribute("aria-hidden", "true");
    button.append(icon);
    button.addEventListener("click", function () { openViewer("video", index); });
    frame.append(preview, button);
    item.append(frame);
    if (slot.title || slot.caption) item.append(copyBlock(slot));
    return item;
  }

  function drawAlbum(kind, slots, dir, extension) {
    var album = byId(kind === "video" ? "video-album" : "photo-album");
    var grid = byId(kind === "video" ? "video-grid" : "photo-grid");
    var visible = showEmpty ? slots : slots.filter(function (slot) { return slot.src; });
    grid.replaceChildren();
    if (!visible.length) {
      album.hidden = true;
      galleryItems[kind] = [];
      return;
    }
    var playable = [];
    var fragment = document.createDocumentFragment();
    visible.forEach(function (slot) {
      if (slot.src) {
        var index = playable.length;
        playable.push(slot);
        fragment.append(kind === "video" ? videoCard(slot, index) : photoCard(slot, index));
      } else {
        fragment.append(emptyCard(kind, slot, dir, extension));
      }
    });
    grid.append(fragment);
    galleryItems[kind] = playable;
    album.hidden = false;
  }

  function paintGallery() {
    if (painted) return;
    painted = true;
    var status = byId("gallery-status");
    if (!mediaReady) status.hidden = false;
    mediaPromise.then(function (media) {
      drawAlbum("photo", media.photos, media.photosDir, media.photoExt);
      drawAlbum("video", media.videos, media.videosDir, media.videoExt);
      status.hidden = true;
    }).catch(function (error) {
      console.error(error);
      painted = false;
      status.hidden = false;
      status.textContent = "The album could not be prepared.";
    });
  }

  function clearStage() {
    var video = stage.querySelector("video");
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    stage.replaceChildren();
  }

  function renderViewerItem() {
    clearStage();
    var list = galleryItems[viewerKind] || [];
    var item = list[viewerIndex];
    var previous = byId("viewer-prev");
    var next = byId("viewer-next");
    if (!item) {
      dialog.close();
      return;
    }
    var single = list.length < 2;
    previous.hidden = single;
    next.hidden = single;
    setText("viewer-count", (viewerIndex + 1) + " of " + list.length);
    setText("viewer-title", labelFor(viewerKind, item));
    var caption = setText("viewer-caption", fill(item.caption));
    caption.hidden = !item.caption;

    if (viewerKind === "video") {
      var video = document.createElement("video");
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      if (item.poster) video.poster = item.poster;
      video.src = item.src;
      video.addEventListener("error", function () {
        var message = document.createElement("p");
        message.className = "viewer__error";
        message.textContent = "This video could not be played.";
        stage.append(message);
      });
      stage.append(video);
      var playAttempt = video.play();
      if (playAttempt && playAttempt.catch) playAttempt.catch(function () {});
      return;
    }

    var image = document.createElement("img");
    image.alt = fill(item.alt || item.title || "Photo");
    image.src = item.src;
    image.addEventListener("error", function () {
      var message = document.createElement("p");
      message.className = "viewer__error";
      message.textContent = "This photo could not be displayed.";
      stage.append(message);
    });
    stage.append(image);
  }

  function openViewer(kind, index) {
    viewerKind = kind;
    viewerIndex = index;
    renderViewerItem();
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function stepViewer(delta) {
    var list = galleryItems[viewerKind] || [];
    if (list.length < 2) return;
    viewerIndex = (viewerIndex + delta + list.length) % list.length;
    renderViewerItem();
  }

  function restart() {
    if (dialog.open) dialog.close();
    resetWishes();
    if (activeScreen !== "cover") go("cover");
    else showScreen("cover", { focus: true });
  }

  function startFloating() {
    stopFloating();
    if (reducedMotion) return;
    var icons = config.landing && config.landing.floating;
    if (!Array.isArray(icons) || !icons.length) return;
    var spawn = function () {
      if (floatingLayer.childElementCount > 16 && floatingLayer.firstElementChild) {
        floatingLayer.firstElementChild.remove();
      }
      var node = document.createElement("span");
      node.className = "floater";
      node.textContent = icons[Math.floor(Math.random() * icons.length)];
      node.style.setProperty("--x", (Math.random() * 100) + "vw");
      node.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
      node.style.setProperty("--dur", (8 + Math.random() * 5) + "s");
      node.style.fontSize = (16 + Math.random() * 16) + "px";
      node.addEventListener("animationend", function () { node.remove(); });
      floatingLayer.append(node);
    };
    spawn();
    floatTimer = window.setInterval(spawn, 1100);
  }

  function stopFloating() {
    window.clearInterval(floatTimer);
    floatTimer = 0;
    floatingLayer.replaceChildren();
  }

  applyTheme();
  applyIdentity();
  applyStaticCopy();
  resetWishes();

  byId("enter-button").addEventListener("click", function () { go("wishes"); });
  byId("wishes-back").addEventListener("click", function () { go("cover"); });
  byId("wishes-next").addEventListener("click", onWishClick);
  byId("gallery-back").addEventListener("click", function () { go("wishes"); });
  byId("restart-button").addEventListener("click", restart);
  byId("viewer-close").addEventListener("click", function () { dialog.close(); });
  byId("viewer-prev").addEventListener("click", function () { stepViewer(-1); });
  byId("viewer-next").addEventListener("click", function () { stepViewer(1); });
  layout.addEventListener("click", function (event) {
    if (event.target === layout) dialog.close();
  });
  dialog.addEventListener("close", clearStage);
  document.addEventListener("keydown", function (event) {
    if (!dialog.open) return;
    if (event.target && event.target.closest && event.target.closest("video")) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepViewer(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepViewer(-1);
    }
  });
  window.addEventListener("popstate", function () {
    if (dialog.open) dialog.close();
    showScreen(screenFromHash(), { focus: true });
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopFloating();
    else if (activeScreen === "cover") startFloating();
  });

  history.replaceState({ screen: screenFromHash() }, "", location.href);
  showScreen(screenFromHash());
})();
