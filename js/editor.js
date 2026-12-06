/*
 * Ray Bar editor (edit.html).
 * Every change saves to this device right away, and the preview and the
 * sign pick it up on their own.
 */
(function () {
  'use strict';

  var RB = window.RayBar;
  var canSave = RB.storageAvailable();
  var published = RB.loadPublished(); // the last published menu this device has seen
  var draft = RB.load();
  // A draft that's just the untouched sample (left by a first visit that couldn't reach the sign) isn't anyone's work.
  var hadDraft = !!draft && !RB.isSampleMenu(draft);
  var menu = hadDraft ? draft : (published ? published.menu : RB.sampleMenu());
  // A device opening the editor for the first time waits for the menu on the sign instead of starting from the sample.
  var loading = !hadDraft && !published && !!RB.CONFIG;
  var token = RB.getToken();
  var publishing = false;
  var checkedSign = false;

  var statusEl = document.getElementById('status');
  var sectionsEl = document.getElementById('sections');
  var frame = document.getElementById('preview-frame');
  var stage = document.getElementById('preview-stage');

  var SWATCHES = {
    rust: '#8a4823',
    wood: '#7a5433',
    enamel: '#a3272b',
    caution: '#e3b32a',
    cardboard: '#c49a6c',
    chalk: '#4d6b57',
    diner: '#3b8f84'
  };

  /* ---------- Tiny DOM helper ---------- */

  function h(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value === false || value === null || value === undefined) return;
      if (key === 'text') node.textContent = value;
      else if (key === 'value') node.value = value;
      else if (key === 'style') node.setAttribute('style', value);
      else node.setAttribute(key, value === true ? '' : value);
    });
    (children || []).forEach(function (child) {
      if (child) node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  /* ---------- Saving ---------- */

  var saveTimer = null;

  function setStatus(state, text) {
    statusEl.setAttribute('data-state', state);
    statusEl.textContent = text;
  }

  /* Shows whether this device's edits are on the sign yet. */
  function updateStatus() {
    if (!canSave) return setStatus('error', 'Not saved');
    if (publishing) return setStatus('busy', 'Publishing\u2026');
    if (saveTimer) return setStatus('busy', 'Saving\u2026');
    if (!checkedSign && !published) return setStatus('busy', 'Checking\u2026');
    if (published && RB.sameMenu(menu, published.menu)) return setStatus('ok', 'Published');
    return setStatus('pending', 'Not published');
  }

  function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (canSave) RB.save(menu);
    updateStatus();
    refreshPreview();
  }

  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 300);
    updateStatus();
  }

  function flush() {
    if (saveTimer) saveNow();
  }

  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flush();
  });

  if (!canSave) document.getElementById('storage-warning').hidden = false;

  /* ---------- Undo toast ---------- */

  var toast = document.getElementById('toast');
  var toastText = document.getElementById('toast-text');
  var toastUndo = document.getElementById('toast-undo');
  var toastTimer = null;
  var undoAction = null;

  function showToast(message, onUndo, long) {
    toastText.textContent = message;
    undoAction = onUndo || null;
    toastUndo.hidden = !onUndo;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, onUndo || long ? 9000 : 4000);
  }

  function hideToast() {
    toast.classList.remove('show');
    undoAction = null;
  }

  toastUndo.addEventListener('click', function () {
    if (undoAction) undoAction();
    hideToast();
  });

  /* Runs a change that can be undone from the toast. */
  function undoable(message, change) {
    flush();
    var before = JSON.stringify(menu);
    change();
    renderAll();
    saveNow();
    showToast(message, function () {
      menu = RB.normalize(JSON.parse(before));
      renderAll();
      saveNow();
    });
  }

  /* ---------- Publishing ---------- */

  var publishBtn = document.getElementById('publish');
  var connectedEl = document.getElementById('connected');
  var notConnectedEl = document.getElementById('not-connected');
  var tokenInput = document.getElementById('token-input');
  var connectBtn = document.getElementById('connect');
  var connectError = document.getElementById('connect-error');
  var syncBanner = document.getElementById('sync-banner');

  if (RB.CONFIG) {
    document.getElementById('repo-name').textContent = RB.CONFIG.repo;
    // Pre-fills GitHub's new-key form where GitHub supports it; the steps on screen cover the rest.
    document.getElementById('make-key').href = 'https://github.com/settings/personal-access-tokens/new?' + [
      'name=' + encodeURIComponent('Ray Bar editor'),
      'description=' + encodeURIComponent('Lets the Ray Bar menu editor publish the menu'),
      'target_name=' + encodeURIComponent(RB.CONFIG.owner),
      'expires_in=366',
      'contents=write'
    ].join('&');
  } else {
    document.getElementById('publish-card').hidden = true;
    publishBtn.hidden = true;
  }

  function showConnection() {
    connectedEl.hidden = !token;
    notConnectedEl.hidden = !!token;
  }

  function showConnectError(message) {
    connectError.textContent = message || '';
    connectError.hidden = !message;
  }

  function forgetKey() {
    token = '';
    RB.setToken('');
    showConnection();
  }

  function openConnect(message) {
    showConnectError(message);
    document.getElementById('publish-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { tokenInput.focus({ preventScroll: true }); }, 450);
  }

  connectBtn.addEventListener('click', function () {
    var value = tokenInput.value.trim();
    if (!value) {
      showConnectError('Paste the key from GitHub first.');
      tokenInput.focus();
      return;
    }
    connectBtn.disabled = true;
    showConnectError('');
    RB.checkToken(value).then(function () {
      token = value;
      RB.setToken(token);
      tokenInput.value = '';
      showConnection();
      showToast('Connected. This device can publish to the sign now.');
    }).catch(function (err) {
      showConnectError(err && err.status === 401
        ? 'GitHub didn’t accept that key. Copy it again and paste the whole thing.'
        : 'Couldn’t reach GitHub. Check the internet connection and try again.');
    }).then(function () {
      connectBtn.disabled = false;
    });
  });

  tokenInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') connectBtn.click();
  });

  document.getElementById('disconnect').addEventListener('click', function () {
    forgetKey();
    showToast('Disconnected. This device can no longer publish.');
  });

  function publishErrorMessage(err) {
    var status = err && err.status;
    if (status === 401) return 'GitHub didn’t accept this device’s key. It may have expired. Connect again with a new key.';
    if (status === 403 || status === 404) return 'That key can’t change the menu. Make a new key with access to ' + RB.CONFIG.repo + ' and Contents set to Read and write.';
    if (status === 409 || status === 422) return 'The menu changed while publishing. Tap Publish again.';
    return 'Couldn’t reach GitHub. Check the internet connection and try again.';
  }

  function publish() {
    flush();
    if (publishing) return;
    if (!token) {
      openConnect();
      showToast('Connect this device to GitHub first');
      return;
    }
    if (published && RB.sameMenu(menu, published.menu)) {
      showToast('The sign already shows this menu');
      return;
    }

    publishing = true;
    publishBtn.disabled = true;
    updateStatus();
    var outgoing = RB.normalize(JSON.parse(JSON.stringify(menu)));
    outgoing.updatedAt = new Date().toISOString();

    RB.fetchPublished({ token: token }).then(function (current) {
      var currentSha = current.status === 'ok' ? current.sha : undefined;
      var changedElsewhere = current.status === 'ok' &&
        !RB.sameMenu(current.menu, outgoing) &&
        (!published || (published.sha ? current.sha !== published.sha : !RB.sameMenu(current.menu, published.menu)));
      if (changedElsewhere && !window.confirm('The sign was changed from another device since this one last checked. Replace it with the menu on this device?')) {
        return null;
      }
      return RB.publishMenu(outgoing, token, currentSha);
    }).then(function (result) {
      if (!result) return;
      published = { sha: result.sha, etag: '', menu: outgoing };
      RB.savePublished(published);
      syncBanner.hidden = true;
      showToast('Published. The sign updates within a minute or so.');
    }).catch(function (err) {
      var status = err && err.status;
      if (status === 401 || status === 403 || status === 404) {
        forgetKey();
        openConnect(publishErrorMessage(err));
      }
      showToast(publishErrorMessage(err), null, true);
    }).then(function () {
      publishing = false;
      publishBtn.disabled = false;
      updateStatus();
    });
  }

  publishBtn.addEventListener('click', publish);

  var loadBanner = document.getElementById('load-banner');
  var layoutEl = document.querySelector('.layout');

  /* Locks the editor while a first-time device waits for the sign's menu. state: 'loading', 'error' or null. */
  function showLoad(state) {
    loadBanner.hidden = !state;
    document.getElementById('load-text').textContent = state === 'error'
      ? 'Couldn\u2019t load the menu from the sign. Check the internet connection and try again.'
      : 'Loading the menu from the sign\u2026';
    document.getElementById('load-actions').hidden = state !== 'error';
    document.body.classList.toggle('is-loading', !!state);
    layoutEl.inert = !!state;
    publishBtn.disabled = !!state || publishing;
  }

  function finishLoading() {
    if (!loading) return;
    loading = false;
    if (canSave) RB.save(menu);
    refreshPreview();
    showLoad(null);
  }

  /*
   * On opening, load the menu that's on the sign unless this device has
   * unpublished edits. If GitHub's API can't be reached, it reads the plain
   * file instead.
   */
  function checkSign() {
    if (!RB.CONFIG) {
      checkedSign = true;
      updateStatus();
      return;
    }
    if (loading) showLoad('loading');
    RB.loadSignMenu(token).then(function (result) {
      checkedSign = true;
      if (result.status === 'ok') {
        var before = published;
        published = { sha: result.sha, etag: '', menu: result.menu };
        RB.savePublished(published);
        var untouched = loading || !hadDraft || (before && RB.sameMenu(menu, before.menu));
        if (!RB.sameMenu(menu, result.menu)) {
          if (untouched) {
            menu = RB.normalize(result.menu);
            if (canSave) RB.save(menu);
            renderAll();
            refreshPreview();
          } else {
            syncBanner.hidden = false;
            window.scrollTo(0, 0);
          }
        }
      }
      finishLoading(); // nothing published yet means starting from the sample
    }).catch(function () {
      checkedSign = true;
      if (loading) showLoad('error'); // a first visit that's offline: don't start from the sample by mistake
    }).then(updateStatus);
  }

  document.getElementById('load-retry').addEventListener('click', function () {
    showLoad('loading');
    checkSign();
  });

  document.getElementById('load-sample').addEventListener('click', function () {
    finishLoading();
    updateStatus();
  });

  document.getElementById('use-sign').addEventListener('click', function () {
    syncBanner.hidden = true;
    if (!published) return;
    undoable('Loaded the menu from the sign', function () {
      menu = RB.normalize(published.menu);
    });
  });

  document.getElementById('keep-draft').addEventListener('click', function () {
    syncBanner.hidden = true;
  });

  // The sign on this same device saw a newer published menu.
  window.addEventListener('storage', function (e) {
    if (e.key === RB.PUBLISHED_KEY) {
      published = RB.loadPublished();
      updateStatus();
    }
  });

  /* ---------- Preview ---------- */

  var orientation = 'landscape';
  var PREVIEW_SIZES = { landscape: [1180, 820], portrait: [820, 1180] };

  function sizePreview() {
    var dims = PREVIEW_SIZES[orientation];
    var available = stage.clientWidth;
    if (!available) return;
    var scale = available / dims[0];
    if (orientation === 'portrait') scale = Math.min(scale, (window.innerHeight * 0.62) / dims[1]);
    frame.style.width = dims[0] + 'px';
    frame.style.height = dims[1] + 'px';
    frame.style.transform = 'scale(' + scale + ')';
    frame.style.left = Math.max(0, (available - dims[0] * scale) / 2) + 'px';
    stage.style.height = Math.round(dims[1] * scale) + 'px';
  }

  function refreshPreview() {
    try {
      if (frame.contentWindow && frame.contentWindow.RayBarSign) frame.contentWindow.RayBarSign.reload();
    } catch (e) { /* the preview will catch up on its own */ }
  }

  document.querySelectorAll('input[name="orientation"]').forEach(function (input) {
    input.addEventListener('change', function () {
      orientation = input.value;
      sizePreview();
    });
  });
  if (window.ResizeObserver) new ResizeObserver(sizePreview).observe(stage);
  window.addEventListener('resize', sizePreview);
  sizePreview();

  /* ---------- Sign details and look ---------- */

  function getPath(path) {
    return path.split('.').reduce(function (obj, key) { return obj[key]; }, menu);
  }

  function setPath(path, value) {
    var keys = path.split('.');
    var last = keys.pop();
    keys.reduce(function (obj, key) { return obj[key]; }, menu)[last] = value;
  }

  function buildChoices(containerId, name, choices) {
    var box = document.getElementById(containerId);
    box.textContent = '';
    choices.forEach(function (choice) {
      box.appendChild(h('label', {}, [
        h('input', { type: 'radio', name: name, value: choice.id }),
        h('span', { text: choice.name })
      ]));
    });
  }

  buildChoices('theme-choices', 'theme', RB.THEMES);
  buildChoices('wall-choices', 'wall', RB.WALLS);
  buildChoices('column-choices', 'columns', RB.COLUMN_CHOICES.map(function (c) {
    return { id: c, name: c === 'auto' ? 'Auto' : c };
  }));

  function populateStatic() {
    document.querySelectorAll('[data-bind]').forEach(function (input) {
      var value = getPath(input.getAttribute('data-bind'));
      if (input.type === 'checkbox') input.checked = !!value;
      else input.value = value;
    });
    ['theme', 'wall', 'columns', 'soldOut'].forEach(function (name) {
      document.querySelectorAll('input[name="' + name + '"]').forEach(function (radio) {
        radio.checked = radio.value === String(menu.settings[name]);
      });
    });
    showThemeNotes();
  }

  /* Describes the chosen theme, and sets the Wall choice aside when the theme brings its own. */
  function showThemeNotes() {
    var theme = RB.THEMES.filter(function (t) { return t.id === menu.settings.theme; })[0] || RB.THEMES[0];
    document.getElementById('theme-note').textContent = theme.note + '.';
    var wallNote = document.getElementById('wall-note');
    document.getElementById('wall-choices').classList.toggle('is-off', theme.ownWall);
    wallNote.hidden = !theme.ownWall;
    wallNote.textContent = theme.ownWall ? theme.name + ' brings its own wall. Your choice comes back when you switch themes.' : '';
    showHolidayBox();
  }

  /* The holiday drinks swap: shown with a Christmas theme, or while a holiday menu is in use. */
  function showHolidayBox() {
    var alt = menu.alt;
    var box = document.getElementById('holiday-box');
    var text = document.getElementById('holiday-text');
    var button = document.getElementById('holiday-swap');
    box.hidden = menu.settings.theme === 'none' && !alt;
    if (alt && alt.kind === 'regular') {
      text.textContent = 'are on the sign now. Your regular drinks, tagline, neon and footer are saved.';
      button.textContent = 'Bring back my regular drinks';
    } else if (alt) {
      text.textContent = 'are saved, just as you left them.';
      button.textContent = 'Use holiday drinks again';
    } else {
      text.textContent = 'Start from a ready-made holiday drink list to suit this theme. Your regular drinks, tagline, neon and footer are kept, and you can switch back any time.';
      button.textContent = 'Use holiday drinks';
    }
  }

  document.getElementById('holiday-swap').addEventListener('click', function () {
    var toHoliday = !(menu.alt && menu.alt.kind === 'regular');
    undoable(toHoliday ? 'Holiday drinks are on' : 'Regular drinks are back', function () {
      RB.swapAlt(menu);
    });
  });

  document.querySelectorAll('[data-bind]').forEach(function (input) {
    var path = input.getAttribute('data-bind');
    input.addEventListener(input.type === 'checkbox' ? 'change' : 'input', function () {
      setPath(path, input.type === 'checkbox' ? input.checked : input.value);
      if (input.type === 'checkbox') saveNow(); else saveSoon();
    });
  });

  ['theme', 'wall', 'columns', 'soldOut'].forEach(function (name) {
    document.querySelectorAll('input[name="' + name + '"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        menu.settings[name] = radio.value;
        if (name === 'theme') showThemeNotes();
        saveNow();
      });
    });
  });

  /* ---------- Signs (sections) and drinks ---------- */

  function findSection(id) {
    for (var i = 0; i < menu.sections.length; i++) {
      if (menu.sections[i].id === id) return { section: menu.sections[i], index: i };
    }
    return null;
  }

  function findItem(section, id) {
    for (var i = 0; i < section.items.length; i++) {
      if (section.items[i].id === id) return { item: section.items[i], index: i };
    }
    return null;
  }

  function move(list, index, delta) {
    var to = index + delta;
    if (to < 0 || to >= list.length) return false;
    var moved = list.splice(index, 1)[0];
    list.splice(to, 0, moved);
    return true;
  }

  function iconButton(label, action, symbol, disabled, extraClass) {
    return h('button', {
      type: 'button',
      class: 'icon-btn' + (extraClass ? ' ' + extraClass : ''),
      'data-action': action,
      'aria-label': label,
      title: label,
      disabled: !!disabled,
      text: symbol
    });
  }

  function styleSelect(section, index) {
    var autoName = RB.SIGN_STYLES[index % RB.SIGN_STYLES.length].name;
    var select = h('select', { 'data-field': 'style', 'aria-label': 'Sign style' }, [
      h('option', { value: 'auto', text: 'Auto (' + autoName + ')' })
    ].concat(RB.SIGN_STYLES.map(function (s) {
      return h('option', { value: s.id, text: s.name });
    })));
    select.value = section.style;
    return select;
  }

  function itemRow(item, index, count) {
    var row = h('div', { class: 'item-row' + (item.available ? '' : ' is-out'), 'data-item': item.id }, [
      h('div', { class: 'move' }, [
        iconButton('Move drink up', 'item-up', '↑', index === 0),
        iconButton('Move drink down', 'item-down', '↓', index === count - 1)
      ]),
      h('input', { type: 'text', class: 'name-input', 'data-field': 'name', value: item.name, placeholder: 'Drink name', 'aria-label': 'Drink name', autocomplete: 'off' }),
      h('input', { type: 'text', class: 'price-input', 'data-field': 'price', value: item.price, placeholder: 'Price', 'aria-label': 'Price', autocomplete: 'off', inputmode: 'decimal' }),
      h('div', { class: 'tools' }, [
        h('button', { type: 'button', class: 'chip stock', 'data-action': 'toggle-available', 'aria-pressed': String(item.available), text: item.available ? 'In stock' : 'Out' }),
        h('button', { type: 'button', class: 'chip', 'data-action': 'toggle-featured', 'aria-pressed': String(item.featured), title: 'Mark as a house special', text: '★ Special' }),
        iconButton('Delete drink', 'item-delete', '✕', false, 'delete')
      ]),
      h('input', { type: 'text', class: 'desc-input', 'data-field': 'description', value: item.description, placeholder: 'Description or ingredients (optional)', 'aria-label': 'Description', autocomplete: 'off' })
    ]);
    return row;
  }

  function sectionCard(section, index, count) {
    var resolved = RB.resolveStyle(section, index);
    var items = h('div', { class: 'items' }, section.items.map(function (item, i) {
      return itemRow(item, i, section.items.length);
    }));

    return h('article', {
      class: 'card section' + (section.visible ? '' : ' is-hidden'),
      'data-sec': section.id,
      style: '--swatch:' + SWATCHES[resolved]
    }, [
      h('div', { class: 'section-head' }, [
        h('input', { type: 'text', class: 'title-input', 'data-field': 'title', value: section.title, placeholder: 'Sign title', 'aria-label': 'Sign title', autocomplete: 'off' }),
        styleSelect(section, index),
        h('div', { class: 'section-tools' }, [
          h('button', { type: 'button', class: 'chip', 'data-action': 'toggle-section', 'aria-pressed': String(section.visible), text: section.visible ? 'Shown' : 'Hidden' }),
          iconButton('Move sign up', 'sec-up', '↑', index === 0),
          iconButton('Move sign down', 'sec-down', '↓', index === count - 1),
          iconButton('Delete sign', 'sec-delete', '✕', false, 'delete')
        ])
      ]),
      h('input', { type: 'text', class: 'note-input', 'data-field': 'note', value: section.note, placeholder: 'Small note under the title (optional)', 'aria-label': 'Note under the title', autocomplete: 'off' }),
      items,
      h('button', { type: 'button', class: 'btn add-item', 'data-action': 'add-item', text: '+ Add drink' })
    ]);
  }

  function renderSections(focusSelector) {
    sectionsEl.textContent = '';
    if (!menu.sections.length) {
      sectionsEl.appendChild(h('p', { class: 'empty', text: 'No signs yet. Add one below.' }));
    }
    menu.sections.forEach(function (section, i) {
      sectionsEl.appendChild(sectionCard(section, i, menu.sections.length));
    });
    if (focusSelector) {
      var target = sectionsEl.querySelector(focusSelector);
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  }

  function renderAll() {
    populateStatic();
    renderSections();
  }

  /* Typing in any field inside a sign */
  sectionsEl.addEventListener('input', function (e) {
    var field = e.target.getAttribute('data-field');
    if (!field || field === 'style') return;
    var card = e.target.closest('[data-sec]');
    var found = card && findSection(card.getAttribute('data-sec'));
    if (!found) return;
    var row = e.target.closest('[data-item]');
    if (row) {
      var hit = findItem(found.section, row.getAttribute('data-item'));
      if (hit) hit.item[field] = e.target.value;
    } else {
      found.section[field] = e.target.value;
    }
    saveSoon();
  });

  /* Changing a sign's style */
  sectionsEl.addEventListener('change', function (e) {
    if (e.target.getAttribute('data-field') !== 'style') return;
    var card = e.target.closest('[data-sec]');
    var found = card && findSection(card.getAttribute('data-sec'));
    if (!found) return;
    found.section.style = e.target.value;
    card.style.setProperty('--swatch', SWATCHES[RB.resolveStyle(found.section, found.index)]);
    saveNow();
  });

  /* Buttons */
  document.addEventListener('click', function (e) {
    var button = e.target.closest('[data-action]');
    if (!button) return;
    var action = button.getAttribute('data-action');

    if (action === 'add-section') {
      flush();
      var section = { id: RB.uid(), title: '', note: '', style: 'auto', visible: true, items: [] };
      section.items.push(newItem());
      menu.sections.push(section);
      saveNow();
      renderSections('[data-sec="' + section.id + '"] .title-input');
      return;
    }

    var card = button.closest('[data-sec]');
    var found = card && findSection(card.getAttribute('data-sec'));
    if (!found) return;
    var sec = found.section;
    var row = button.closest('[data-item]');
    var hit = row ? findItem(sec, row.getAttribute('data-item')) : null;

    switch (action) {
      case 'add-item': {
        flush();
        var item = newItem();
        sec.items.push(item);
        saveNow();
        renderSections('[data-item="' + item.id + '"] .name-input');
        break;
      }
      case 'toggle-section':
        sec.visible = !sec.visible;
        saveNow();
        renderSections();
        break;
      case 'sec-up':
      case 'sec-down':
        flush();
        if (move(menu.sections, found.index, action === 'sec-up' ? -1 : 1)) {
          saveNow();
          renderSections('[data-sec="' + sec.id + '"] [data-action="' + action + '"]:not(:disabled)');
        }
        break;
      case 'sec-delete':
        undoable('Deleted the ' + (sec.title.trim() || 'untitled') + ' sign', function () {
          menu.sections.splice(found.index, 1);
        });
        break;
      case 'toggle-available':
        if (!hit) break;
        hit.item.available = !hit.item.available;
        saveNow();
        renderSections('[data-item="' + hit.item.id + '"] [data-action="toggle-available"]');
        break;
      case 'toggle-featured':
        if (!hit) break;
        hit.item.featured = !hit.item.featured;
        saveNow();
        renderSections('[data-item="' + hit.item.id + '"] [data-action="toggle-featured"]');
        break;
      case 'item-up':
      case 'item-down':
        if (!hit) break;
        flush();
        if (move(sec.items, hit.index, action === 'item-up' ? -1 : 1)) {
          saveNow();
          renderSections('[data-item="' + hit.item.id + '"] [data-action="' + action + '"]:not(:disabled)');
        }
        break;
      case 'item-delete':
        if (!hit) break;
        undoable('Deleted ' + (hit.item.name.trim() || 'a drink'), function () {
          sec.items.splice(hit.index, 1);
        });
        break;
    }
  });

  function newItem() {
    return { id: RB.uid(), name: '', description: '', price: '', available: true, featured: false };
  }

  /* ---------- Backup ---------- */

  document.getElementById('export').addEventListener('click', function () {
    flush();
    var stamp = new Date().toISOString().slice(0, 10);
    var blob = new Blob([JSON.stringify(menu, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var link = h('a', { href: url, download: 'ray-bar-menu-' + stamp + '.json' });
    document.body.appendChild(link);
    link.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      link.remove();
    }, 1000);
  });

  document.getElementById('import').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var data;
      try {
        data = JSON.parse(reader.result);
      } catch (err) {
        showToast('That file is not a Ray Bar menu');
        return;
      }
      if (!data || !Array.isArray(data.sections)) {
        showToast('That file is not a Ray Bar menu');
        return;
      }
      undoable('Menu imported', function () {
        menu = RB.normalize(data);
      });
    };
    reader.readAsText(file);
  });

  document.getElementById('reset').addEventListener('click', function () {
    undoable('Started over with the sample menu', function () {
      menu = RB.sampleMenu();
    });
  });

  /* ---------- Start ---------- */

  showConnection();
  renderAll();
  // Keep what's shown as this device's draft, so the preview matches (unless still waiting for the sign).
  if (canSave && !loading && (!hadDraft || !RB.readRaw())) RB.save(menu);
  updateStatus();
  checkSign();
})();
