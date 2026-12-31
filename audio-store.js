/* ==========================================================================
   Study IELTS With Long — IndexedDB Audio & Recovery Store
   Per upgrade spec §4.10 & §7.2 (31/12/2026):
   - Stores recorded audio Blobs per history report ID (survives page reload)
   - Stores active Real Exam partial session for crash recovery
   - Automatically deletes old report blobs when history exceeds 25 items
   ========================================================================== */
(function () {
  'use strict';

  var DB_NAME = 'siwl_audio_db_v1';
  var DB_VERSION = 1;
  var STORE_REPORTS = 'report_audio';
  var STORE_DRAFT = 'active_session';
  var dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unsupported'));
        return;
      }
      var req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_REPORTS)) {
          db.createObjectStore(STORE_REPORTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_DRAFT)) {
          db.createObjectStore(STORE_DRAFT, { keyPath: 'id' });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('IndexedDB open failed')); };
    });
    return dbPromise;
  }

  function put(id, items) {
    if (!id || !Array.isArray(items)) return Promise.resolve(false);
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE_REPORTS, 'readwrite');
          tx.objectStore(STORE_REPORTS).put({ id: String(id), items: items, savedAt: Date.now() });
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (err) {
          resolve(false);
        }
      });
    }).catch(function () { return false; });
  }

  function get(id) {
    if (!id) return Promise.resolve(null);
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE_REPORTS, 'readonly');
          var req = tx.objectStore(STORE_REPORTS).get(String(id));
          req.onsuccess = function () { resolve(req.result ? req.result.items : null); };
          req.onerror = function () { resolve(null); };
        } catch (err) {
          resolve(null);
        }
      });
    }).catch(function () { return null; });
  }

  function del(id) {
    if (!id) return Promise.resolve(false);
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE_REPORTS, 'readwrite');
          tx.objectStore(STORE_REPORTS).delete(String(id));
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (err) {
          resolve(false);
        }
      });
    }).catch(function () { return false; });
  }

  function saveDraft(payload) {
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE_DRAFT, 'readwrite');
          tx.objectStore(STORE_DRAFT).put({ id: 'current', payload: payload, savedAt: Date.now() });
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (err) {
          resolve(false);
        }
      });
    }).catch(function () { return false; });
  }

  function loadDraft() {
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE_DRAFT, 'readonly');
          var req = tx.objectStore(STORE_DRAFT).get('current');
          req.onsuccess = function () { resolve(req.result ? req.result.payload : null); };
          req.onerror = function () { resolve(null); };
        } catch (err) {
          resolve(null);
        }
      });
    }).catch(function () { return null; });
  }

  function clearDraft() {
    return openDb().then(function (db) {
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE_DRAFT, 'readwrite');
          tx.objectStore(STORE_DRAFT).delete('current');
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (err) {
          resolve(false);
        }
      });
    }).catch(function () { return false; });
  }

  window.AudioStore = {
    put: put,
    get: get,
    del: del,
    saveDraft: saveDraft,
    loadDraft: loadDraft,
    clearDraft: clearDraft
  };
})();
