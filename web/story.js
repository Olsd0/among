// AMONG 안내 페이지의 움직임 (story.css와 짝). 없어도 그림은 끝난 모습으로 보인다.
// 1) data-reveal 그림이 화면에 들어오면 .in → 처음 모습에서 끝난 모습으로 한 번 움직인다
// 2) 첫 화면 쿠폰 줄 세우기 '다시 보기'
// 3) 핫딜 예시 줄 3초마다 한 장씩
(function () {
  const root = document.documentElement;
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still && 'IntersectionObserver' in window) {
    root.classList.add('story-ready');
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  }

  document.querySelectorAll('[data-replay]').forEach((btn) => {
    const target = document.getElementById(btn.getAttribute('data-replay'));
    if (!target || still) return;
    btn.hidden = false;
    btn.addEventListener('click', () => {
      target.classList.remove('play');
      void target.offsetWidth; // 애니메이션을 처음부터 다시
      target.classList.add('play');
    });
  });

  // 3) 핫딜 예시 줄 (12/01): 실제 홈의 핫딜 줄처럼 3초마다 한 장씩 넘긴다.
  //    마우스를 올렸을 때·화면 밖·다른 탭일 때 멈추고, 움직임 줄이기면 손으로 넘기는 줄 그대로.
  document.querySelectorAll('.rail').forEach((rail) => {
    const track = rail.querySelector('.rail-track');
    const cards = track ? Array.from(track.children) : [];
    if (still || cards.length < 2) return;
    cards.forEach((card) => track.appendChild(card.cloneNode(true))); // 끝에서 처음으로 끊김 없이
    rail.classList.add('stepping');
    const n = cards.length;
    let i = 0, hover = false, seen = !('IntersectionObserver' in window);
    const move = (instant) => {
      track.style.transition = instant ? 'none' : '';
      track.style.transform = 'translateX(' + (-i * (cards[1].offsetLeft - cards[0].offsetLeft)) + 'px)';
    };
    track.addEventListener('transitionend', () => {
      if (i < n) return;
      i = 0; move(true); void track.offsetWidth; track.style.transition = '';
    });
    rail.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
    rail.addEventListener('pointerleave', () => { hover = false; });
    if (!seen) new IntersectionObserver((es) => { seen = es[0].isIntersecting; }).observe(rail);
    setInterval(() => { if (hover || !seen || document.hidden) return; i += 1; move(false); }, 3000);
  });
})();
