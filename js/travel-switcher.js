// Travel breadcrumb preview switcher (homepage, Cape Cod connections).
// Two treatments of the "partying beyond the Cape?" link to
// services.html#side-quest; css/travel-flash.css shows the one named by
// data-travel on <html>. Classic script in <head>, so the choice applies
// before first paint. Choice comes from ?travel=… then localStorage.
// The buttons join the palette bar along the top (js/palette-switcher.js).
// Remove this file (and the losing variant) once one is picked.
(function () {
  var OPTIONS = [
    { id: 'route', name: 'Route' },
    { id: 'tag', name: 'Luggage tag' },
  ];
  var KEY = 'pp-travel';
  var root = document.documentElement;
  var valid = function (id) { return OPTIONS.some(function (o) { return o.id === id; }); };

  function read() {
    var fromUrl = new URLSearchParams(location.search).get('travel');
    if (fromUrl && valid(fromUrl)) return fromUrl;
    try { var s = localStorage.getItem(KEY); if (s && valid(s)) return s; } catch (e) {}
    return OPTIONS[0].id;
  }

  var current = read();
  root.setAttribute('data-travel', current);

  document.addEventListener('DOMContentLoaded', function () {
    var section = document.getElementById('connections');
    if (!section) return;

    // js/palette-switcher.js builds the bar on DOMContentLoaded, before this runs
    var bar = document.querySelector('.pal-bar');
    if (!bar) {   // no palette bar on this page: make one the same way
      bar = document.createElement('div');
      bar.className = 'pal-bar';
      bar.setAttribute('role', 'toolbar');
      document.body.prepend(bar);
      root.classList.add('has-pal-bar');
    }
    var group = document.createElement('div');
    group.className = 'pal-bar__group';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Travel link preview');
    group.innerHTML = '<span class="pal-bar__sep" aria-hidden="true"></span><span class="pal-bar__label">Travel</span>';

    OPTIONS.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o.name;
      b.setAttribute('aria-pressed', String(o.id === current));
      b.addEventListener('click', function () {
        current = o.id;
        root.setAttribute('data-travel', current);
        try { localStorage.setItem(KEY, current); } catch (e) {}
        var url = new URL(location.href);
        url.searchParams.set('travel', current);
        history.replaceState(null, '', url);
        group.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        // bring the section into view if it isn't
        var r = section.getBoundingClientRect();
        if (r.bottom < 120 || r.top > innerHeight - 200) {
          section.querySelector('.travel').scrollIntoView({ block: 'center' });
        }
      });
      group.appendChild(b);
    });

    bar.appendChild(group);
  });
})();
