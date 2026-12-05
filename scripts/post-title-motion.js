(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toUrl = (entry) => entry?.url ? new URL(entry.url) : null;
  const samePath = (first, second) =>
    first.origin === second.origin &&
    first.pathname.replace(/\/$/, '') === second.pathname.replace(/\/$/, '');
  const articlePath = (url) => /^\/(?:en\/)?blog\//.test(url.pathname);
  const nameTitle = (element, transition) => {
    element.setAttribute('data-title-in-flight', '');
    const clear = () => element.removeAttribute('data-title-in-flight');
    transition.finished.then(clear, clear);
  };

  addEventListener('pageswap', (event) => {
    const motion = event.viewTransition;
    if (!motion) return;
    const destination = toUrl(event.activation?.entry);
    const source = destination && [...document.querySelectorAll('.home-writing a[data-post-title-link]')]
      .find((link) => samePath(new URL(link.href), destination));
    if (reduced.matches || !source || !articlePath(destination)) {
      motion.skipTransition();
      return;
    }
    nameTitle(source, motion);
  });

  addEventListener('pagereveal', (event) => {
    const motion = event.viewTransition;
    if (!motion) return;
    const previous = toUrl(window.navigation?.activation?.from);
    const current = new URL(location.href);
    const home = new URL(current.pathname.startsWith('/en/') ? '/en/' : '/', current);
    const title = document.querySelector('main.article-main .article-lead-copy h1');
    if (reduced.matches || !previous || !samePath(previous, home) || !title || !articlePath(current)) {
      motion.skipTransition();
      return;
    }
    // Suppress the existing headline entrance so there is only one title animation.
    title.setAttribute('data-title-arrival', '');
    nameTitle(title, motion);
  });
})();
