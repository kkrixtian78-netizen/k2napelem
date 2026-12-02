let started = false;

/** One Google Ads conversion after the /ajanlatkeres thank-you is shown. */
export function sendAjanlatkeresConversion() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  if (path !== '/ajanlatkeres') return;
  if (started) return;
  started = true;

  let sent = false;
  let timer = 0;

  const trySend = () => {
    if (sent) return;
    const gtag = window.gtag;
    if (typeof gtag !== 'function') return;
    sent = true;
    if (timer) window.clearInterval(timer);
    gtag('event', 'conversion', {
      'send_to': 'AW-18609498559/bUJ-CJib68MdEL_T2alF',
      'value': 1.0,
      'currency': 'HUF',
    });
  };

  trySend();
  if (!sent) timer = window.setInterval(trySend, 200);
}
