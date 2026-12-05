/*
 * Vetro Home's app on the TV. Vetro opens it as its custom launcher (Vetro UI > Launcher > another app).
 * The Home itself is served by the Vetro Home Shard on port 8131; this page waits for it and moves there,
 * so changing the Home never needs this app to be installed again.
 */
(function () {
  // Tizen's Smack refuses this app a loopback connection to Vetro's service (another package), but lets it reach the
  // TV's own LAN address: so the Home is opened on that address, as Tizen reports it. The address that answered last time
  // is tried first; a build can add one more (VETRO_HOME_TV_IP in scripts/build.sh); 127.0.0.1 stays as a last try.
  var PORT = 8131, FALLBACK_IP = '';
  var KEPT = null;
  try { KEPT = localStorage.getItem('vetroHomeHost'); } catch (e) { /* no storage */ }
  var hosts = [], hostIdx = 0, BASE = '';
  var started = Date.now(), done = false;
  function addHost(ip) { if (ip && /^\d+\.\d+\.\d+\.\d+$/.test(ip) && ip !== '0.0.0.0' && hosts.indexOf(ip) < 0) hosts.push(ip); }
  // CH +/- adjust a Home Assistant card; the keys are asked for here, where the tizen object exists.
  try {
    ['ChannelUp', 'ChannelDown'].forEach(function (k) { tizen.tvinputdevice.registerKey(k); });
  } catch (e) { /* not on a TV */ }
  function go() { if (!done) { done = true; try { localStorage.setItem('vetroHomeHost', hosts[hostIdx]); } catch (e) { /* no storage */ } location.replace(BASE + '/?t=' + Date.now()); } }
  function retry() {
    hostIdx = (hostIdx + 1) % hosts.length;
    if (Date.now() - started > 25000) document.getElementById('status').textContent = 'Vetro Home is not answering yet. In Vetro, under Shards, check that the Vetro Home Shard is on.';
    setTimeout(probe, 700);
  }
  function probe() {
    if (done) return;
    var x = new XMLHttpRequest();
    BASE = 'http://' + hosts[hostIdx] + ':' + PORT;
    x.open('GET', BASE + '/api/ping?t=' + Date.now(), true);
    x.timeout = 1500;
    x.onload = function () { if (x.status === 200) go(); else retry(); };
    x.onerror = x.ontimeout = retry;
    x.send();
  }
  document.addEventListener('keydown', function (e) { if (e.keyCode === 10009) e.preventDefault(); });
  var probing = false;
  function startProbing() {
    if (probing) return;
    probing = true;
    if (KEPT && /^\d+\.\d+\.\d+\.\d+$/.test(KEPT)) { var at = hosts.indexOf(KEPT); if (at >= 0) hosts.splice(at, 1); hosts.unshift(KEPT); }
    addHost(FALLBACK_IP); addHost('127.0.0.1'); probe();
  }
  var asked = 0, answered = 0;
  function ask(prop) {
    asked++;
    try {
      tizen.systeminfo.getPropertyValue(prop, function (n) { addHost(n && n.ipAddress); if (++answered === asked) startProbing(); },
        function () { if (++answered === asked) startProbing(); });
    } catch (e) { if (++answered === asked) startProbing(); }
  }
  if (window.tizen && tizen.systeminfo) { ask('ETHERNET_NETWORK'); ask('WIFI_NETWORK'); setTimeout(function () { if (!hosts.length || answered < asked) { answered = asked; startProbing(); } }, 1500); }
  else startProbing();
})();
