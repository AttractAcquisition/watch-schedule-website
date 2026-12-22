// Loaded on the public landing page and inside the isolated conversion frame.
const pixelId = '1103170629440459';
const consent = () => document.cookie.split('; ').includes('ws_marketing=allow');
let loading;
function loadPixel() {
  if (!loading) loading = new Promise((resolve, reject) => {
    if (!window.fbq) {
      const fbq = function (...args) {
        if (fbq.callMethod) fbq.callMethod(...args);
        else fbq.queue.push(args);
      };
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = '2.0';
      fbq.queue = [];
      window.fbq = window._fbq = fbq;
    }
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'strict-origin';
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    script.onload = () => {
      if (consent()) {
        window.fbq('consent', 'grant');
        window.fbq('set', 'autoConfig', false, pixelId);
        window.fbq('init', pixelId);
        resolve();
      } else { loading = undefined; reject(new Error('Consent withdrawn')); }
    };
    script.onerror = () => { loading = undefined; reject(new Error('Pixel unavailable')); };
    document.head.appendChild(script);
  });
  return loading;
}
export async function measure(event, eventId) {
  if (!['watchschedule.com', 'www.watchschedule.com'].includes(location.hostname) || !consent()) return false;
  if (!["PageView","FairnessStarted","FairnessManual","FairnessFileSelected","FairnessFileRejected","FairnessScanStarted","FairnessScanFailed","FairnessReviewed","FairnessScoreStarted","FairnessScoreFailed","FairnessScored","FairnessEmailOpened","FairnessEmailEntered","FairnessEmailSubmitted","FairnessEmailFailed","FairnessEmailRequested","FairnessShare","FairnessLearnMore","FairnessPhoto","FairnessUpload","FairnessEmailClosed", 'WalkthroughPlayed', 'SignupFormViewed', 'SignupSubmitted', 'CompleteRegistration', 'FirstWatchScheduleCreated'].includes(event)) return false;
  await loadPixel();
  if (!consent()) return false;
  window.fbq(['PageView', 'CompleteRegistration'].includes(event) ? 'trackSingle' : 'trackSingleCustom',
    pixelId, event, {}, eventId ? { eventID: eventId } : {});
  return true;
}
