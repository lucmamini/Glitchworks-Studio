// NAL läuft jetzt online: die Desktop-App öffnet einfach glitchworks.de/dashboard
const URL_ONLINE = 'https://glitchworks.de/dashboard/';
function go() {
  if (!navigator.onLine) { document.getElementById('msg').textContent = 'Keine Internetverbindung.'; document.getElementById('retry').hidden = false; return; }
  location.replace(URL_ONLINE);
}
document.getElementById('retry').onclick = go;
window.addEventListener('online', go);
go();
