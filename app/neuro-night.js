// Both performances share one deadline. The offset is Moscow time, including offline.
window.neuroNight = (() => {
  const deadline = Date.parse('2027-01-29T23:55:00+03:00');
  const ended = () => Date.now() >= deadline;
  function onEnd(done) {
    let timer, finished = false;
    function check() {
      if (finished) return;
      clearTimeout(timer);
      const remaining = deadline - Date.now();
      if (remaining > 0) {
        // Never pass a month-long delay to setTimeout. Recheck on clock changes.
        timer = setTimeout(check, Math.min(remaining, 60000));
        return;
      }
      finished = true;
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', check);
      window.removeEventListener('focus', check);
      done();
    }
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    window.addEventListener('focus', check);
    check();
  }
  return {ended, onEnd};
})();
