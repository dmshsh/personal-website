/* ==========================================================================
   gateway.js — language routing for the root page only.
   The root page is a real, readable language selector: without JavaScript the
   visitor simply picks one of the three links. With JavaScript we honour a
   previously chosen language, then the browser's Accept-Language preference.
   ========================================================================== */
(function () {
  'use strict';

  var SUPPORTED = ['kk', 'ru', 'en'];
  var FALLBACK = 'en';

  function stored() {
    try {
      var value = window.localStorage.getItem('dimash.lang');
      return SUPPORTED.indexOf(value) > -1 ? value : null;
    } catch (e) { return null; }
  }

  function fromBrowser() {
    var list = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || ''];
    for (var i = 0; i < list.length; i += 1) {
      var tag = String(list[i]).toLowerCase();
      var primary = tag.split('-')[0];
      /* "kaz" and the legacy "kk-kz" tags both mean Kazakh. */
      if (primary === 'kk' || primary === 'kaz') return 'kk';
      if (primary === 'ru') return 'ru';
      if (primary === 'en') return 'en';
    }
    return null;
  }

  var target = stored() || fromBrowser() || FALLBACK;
  /* replace() keeps the gateway out of the history, so "back" does not loop. */
  window.location.replace(target + '/index.html');
}());
