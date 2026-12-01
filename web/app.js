// AMONG 화면 스크립트 (index.html에서 분리 — CSP로 인라인 스크립트를 막기 위해)
import {
  sortCoupons, matchesFilters, daysLeft, todayKST, usableBy, myPrograms, matchNutrition, sodiumPercent,
  PROGRAM_LABEL, PAY_PROGRAMS, isOpenToEveryone, pickHeadlines, orderHeadlines, compareHeadlines, KINDS, benefitLabel, verificationStatus, moneyDigits, formatMoneyLabel, noticeImageFor, budgetPrice,
  isSideMenu, noticeLinkTarget, textPeriod,
} from './engine.js?v=20261201-1';
import { decodeArtworkUrl } from './artwork-meta.js?v=20261114-1';
import { couponImage, couponPhoto, brandPhoto } from './product-images.js?v=20261201-1';

import { noticePhoto } from './notice-images.js?v=20261201-1';
import { withVerifiedNews } from './verified-news.js?v=20261029-8';
import { withVerifiedEvents } from './verified-events.js?v=20261121-1';
import { withCouponEventNews } from './event-notices.js?v=20261201-1';
import { officialBrandLogo } from './brand-logos.js?v=20261121-1';
import { acHotEligible, acBenefit, acAudience, acPublic } from './app-coupons.js?v=20261029-8';
import { createAppCouponUI } from './app-coupon-ui.js?v=20261103-1';

// ---------- 설정 ----------
const CFG = window.AMONG_CONFIG || {};
const params = new URLSearchParams(location.search);
const API = CFG.apiUrl || '';
const DEMO = params.has('demo') || !API;
const POLL_MS = 15000;
const ONLINE_DEALS_ENABLED = CFG.onlineDeals?.enabled === true;

const CATS = [
  { id: '햄버거', icon: '<path d="M4 11a8 6 0 0 1 16 0z"/><path d="M3.5 14.5h17"/><path d="M5 17.5h14a1 1 0 0 1-1 1.5H6a1 1 0 0 1-1-1.5z"/>' },
  { id: '카페', icon: '<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3.5v2M12 3.5v2"/>' },
  { id: '치킨', icon: '<path d="M14.5 4.5a5 5 0 0 1 2.8 8.6c-1.6 1.6-3.8 1.9-5.5 1.2L8.5 17.6a1.8 1.8 0 1 1-2.1-2.1l3.3-3.3c-.7-1.7-.4-3.9 1.2-5.5a5 5 0 0 1 3.6-2.2z"/>' },
  { id: '피자', icon: '<path d="M12 21 3.5 6.5a14 14 0 0 1 17 0z"/><circle cx="10" cy="10" r="1"/><circle cx="14" cy="13" r="1"/>' },
  { id: '디저트', icon: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.6"/><path d="M8 7.5l.5 1M15.5 7l-.6 1M17 13l-1 .2M7 14.5l1-.3"/>' },
  { id: '전체', icon: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>' },
];
// 우리가 직접 그린 아이콘 (브랜드 상품 그림이 아님).
// 11/12 대표 요청: 분류 아이콘 색을 한 톤으로 — 모든 아이콘이 같은 다섯 색(바나나 i-a · 호박 i-b · 코코아 i-k · 크림 i-p · 코랄 i-c)만 쓰고
// 타일 배경도 한 색. 색 값은 home.css의 --ic-* (어두운 화면 포함). l-k·l-b·l-p·l-c는 같은 색의 선.
const ART = {
  햄버거: '<svg viewBox="0 0 48 48" width="100%" height="100%"><path class="i-a" d="M8 21c0-7.5 7.2-12 16-12s16 4.5 16 12z"/><g class="i-p"><ellipse cx="17" cy="14.5" rx="1.3" ry=".8"/><ellipse cx="24" cy="12" rx="1.3" ry=".8"/><ellipse cx="30.5" cy="15.5" rx="1.3" ry=".8"/></g><rect class="i-c" x="8" y="22.5" width="32" height="3.2" rx="1.6"/><rect class="i-k" x="8" y="28.5" width="32" height="6.5" rx="3.2"/><path class="i-b" d="M7 26.5h34l-2.8 3.2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2z"/><path class="i-a" d="M8.5 36.8h31a4.5 4.5 0 0 1-4.5 4.5H13a4.5 4.5 0 0 1-4.5-4.5z"/></svg>',
  카페: '<svg viewBox="0 0 48 48" width="100%" height="100%"><path class="i-a" d="M13.5 15h21l-2.4 25a3 3 0 0 1-3 2.7H19a3 3 0 0 1-3-2.7z"/><rect class="i-k" x="11" y="11" width="26" height="5" rx="2.5"/><path class="i-b" d="M15.5 8.5h17l1.3 2.5H14.2z"/><rect class="i-p" x="15" y="23" width="18" height="8" rx="1.5"/><path class="l-c" d="M21 27h6" stroke-width="1.8" stroke-linecap="round"/></svg>',
  치킨: '<svg viewBox="0 0 48 48" width="100%" height="100%"><path class="l-b" d="M29 30.5l6.5 6.5" stroke-width="5" stroke-linecap="round"/><circle class="i-b" cx="37.8" cy="35.6" r="3.3"/><circle class="i-b" cx="34.6" cy="39.2" r="3.3"/><ellipse class="i-a" cx="21.5" cy="20.5" rx="13" ry="10.5" transform="rotate(-38 21.5 20.5)"/><path class="l-p" d="M14 17c2-3 5-5 8-5.5" stroke-width="2" stroke-linecap="round"/><path class="l-c" d="M22 27.5l2.4-1.2M17.5 24.5l2-1.4" stroke-width="1.8" stroke-linecap="round"/></svg>',
  피자: '<svg viewBox="0 0 48 48" width="100%" height="100%"><path class="i-a" d="M24 43 7.5 12.5a31 31 0 0 1 33 0z"/><path class="i-b" d="M7.5 12.5a31 31 0 0 1 33 0l-2.3 4.3a26.5 26.5 0 0 0-28.4 0z"/><circle class="i-c" cx="19.5" cy="22" r="3.2"/><circle class="i-c" cx="28.5" cy="26" r="2.8"/><circle class="i-c" cx="23.5" cy="33" r="2.3"/><path class="l-k" d="M30 19.5l2 1M16 29l1.6-1" stroke-width="1.8" stroke-linecap="round"/></svg>',
  디저트: '<svg viewBox="0 0 48 48" width="100%" height="100%"><g mask="url(#m-donut)"><circle class="i-b" cx="24" cy="25" r="16"/><path class="i-a" d="M24 11.5c8 0 14 6 14 13.5 0 1.5-1.6 2.2-2.6 1.2-1.3-1.2-2.6.6-4 0-1.5-.7-2.4 1.6-4.2 1-1.4-.5-2.2 1.3-3.6.8-1.6-.6-2.7 1.4-4.3.5-1.3-.7-2.6.6-3.8-.3-1.2-.8-2.6.3-3.6-.6-.8-.7-1.5-1-1.5-2.4 0-7.5 6-13.5 13.6-13.7z"/></g><g stroke-width="1.8" stroke-linecap="round"><path class="l-p" d="M17 17.5l1.6 1"/><path class="l-c" d="M30 16l-1.2 1.4"/><path class="l-k" d="M33 22.5l-1.8.2"/><path class="l-c" d="M15.5 23.5l1.7-.5"/><path class="l-k" d="M22 14.5l.6 1.6"/></g></svg>',
  free: '<svg viewBox="0 0 48 48" width="100%" height="100%"><rect class="i-a" x="9" y="21" width="30" height="19" rx="3"/><rect class="i-b" x="7" y="15" width="34" height="8" rx="3"/><rect class="i-c" x="21.8" y="15" width="4.4" height="25"/><path class="i-c" d="M24 15c-4-6.5-11-5.5-9.5-1.5 1.2 3 6.5 1.8 9.5 1.5zM24 15c4-6.5 11-5.5 9.5-1.5-1.2 3-6.5 1.8-9.5 1.5z"/></svg>',
  ending: '<svg viewBox="0 0 48 48" width="100%" height="100%"><path class="l-b" d="M12 10l-4 4M36 10l4 4" stroke-width="4" stroke-linecap="round"/><path class="l-k" d="M17 41l-2 3M31 41l2 3" stroke-width="3" stroke-linecap="round"/><circle class="i-a" cx="24" cy="26" r="15"/><circle class="i-p" cx="24" cy="26" r="11"/><path class="l-k" d="M24 19v7.5" stroke-width="2.6" stroke-linecap="round"/><path class="l-c" d="M24 26.5l5 3" stroke-width="2.6" stroke-linecap="round"/></svg>',
  telecom: '<svg viewBox="0 0 48 48" width="100%" height="100%"><rect class="i-k" x="13" y="6" width="22" height="37" rx="5"/><rect class="i-p" x="16" y="11" width="16" height="25" rx="2"/><rect class="i-b" x="18.5" y="27" width="2.6" height="5" rx="1"/><rect class="i-a" x="22.7" y="23.5" width="2.6" height="8.5" rx="1"/><rect class="i-c" x="26.9" y="19" width="2.6" height="13" rx="1"/><circle class="i-p" cx="24" cy="39.6" r="1.4"/></svg>',
  pay: '<svg viewBox="0 0 48 48" width="100%" height="100%"><rect class="i-a" x="6" y="13" width="32" height="24" rx="4.5"/><path class="l-k" d="M6 20h32" stroke-width="3.4"/><rect class="i-p" x="10" y="26" width="9" height="5.5" rx="1.6"/><circle class="i-b" cx="35" cy="34" r="8.5"/><path class="l-p" d="M31.8 31.2l1.4 5.6 1.8-4.2 1.8 4.2 1.4-5.6M31.2 33.4h7.6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  new: '<svg viewBox="0 0 48 48" width="100%" height="100%"><path class="i-a" d="M24 5l5.4 11.2 12.3 1.7-9 8.6 2.2 12.2L24 33l-10.9 5.7 2.2-12.2-9-8.6 12.3-1.7z"/><path class="l-p" d="M24 12.5l3 6.3 6.9 1" stroke-width="2" stroke-linecap="round"/><circle class="i-c" cx="39" cy="38" r="3"/><circle class="i-b" cx="9" cy="37" r="2.2"/></svg>',
};
const ICON = {
  store: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-4h4v4"/></svg>',
  cal: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  down: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  ext: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16 16 8M10 8h6v6"/></svg>',
  heart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  share: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  flag: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4h11l-1.5 4L16 12H5"/></svg>',
};
const TELECOMS = ['SKT', 'KT', 'LGU+'];
// 공식 링크가 멤버십·결제 서비스면 버튼 이름도 그쪽으로
const LINK_LABELS = [[/tworld\.co\.kr|sktmembership/, 'T멤버십'], [/membership\.kt\.com/, 'KT 멤버십'], [/lguplus\.com/, 'U+ 멤버십'], [/naver\.com/, '네이버페이'], [/happypointcard/, '해피포인트']];

// ---------- 저장소 (이 기기에만 · 실패해도 동작) ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
const sid = (() => {
  let s = store.get('among_sid', null);
  if (!s) { s = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)).replace(/-/g, '').slice(0, 20); store.set('among_sid', s); }
  return s;
})();

// ---------- 상태 ----------
const prefs0 = store.get('among_prefs', {});
// v5 홈: 카테고리 탭 대신 아이콘. 예전 설정의 기본 탭(햄버거)·빠른 칩(통신사·곧 끝나는)은 아이콘으로 옮겨져 처음 한 번 초기화
const prefs = prefs0.v === 5 ? prefs0 : { ...prefs0, category: '전체', kind: '', quick: { ...(prefs0.quick || {}), programsOnly: false, endingSoon: false } };
const storedBrands = store.get('among_following', []);
const readSaved = () => {
  const saved = store.get('among_saved', []);
  return new Set(Array.isArray(saved) ? saved.filter(id => typeof id === 'string' && id.length > 0) : []);
};
// 예산(쿠폰 적용가 기준): 목록 위 버튼과 필터 시트가 같은 state.filters.maxPrice를 쓴다.
const BUDGETS = [['', '제한 없음'], ['5000', '5000원 이하'], ['8000', '8000원 이하'], ['10000', '10000원 이하'], ['15000', '15000원 이하']];
const budgetValue = (v) => { const s = String(v ?? ''); return BUDGETS.some(([k]) => k === s) ? s : ''; };
const budgetLabel = (v) => (BUDGETS.find(([k]) => k === budgetValue(v)) || BUDGETS[0])[1];
const state = {
  view: 'all', brand: '', brandQuery: '',
  following: new Set(Array.isArray(storedBrands) ? storedBrands.filter((x) => typeof x === 'string' && x.length < 80) : []),
  category: CATS.some((c) => c.id === prefs.category) ? prefs.category : '전체',
  kind: KINDS.some((k) => k.id === prefs.kind) ? prefs.kind : '',
  // 메인 메뉴 / 사이드메뉴 (햄버거·치킨·피자의 사이드·음료·소스·디저트는 따로 본다). 기본은 메인 메뉴
  menu: prefs.menu === 'side' ? 'side' : 'main',
  sort: ['best', 'price', 'rate', 'deadline'].includes(prefs.sort) ? prefs.sort : 'best',
  filters: { itemType: '', channel: '', everyoneOnly: false, maxPrice: '', ...(prefs.filters || {}) },
  quick: { mine: false, programsOnly: false, fresh: false, endingSoon: false, saved: false, ...(prefs.quick || {}) },
  profile: store.get('among_profile', null),      // { telecom, pays: [], newMember }
  saved: readSaved(),
  q: '',
  coupons: [],
  appCoupons: [],
  appCouponRefs: [],
  news: [],
  hotExpanded: false,
  meta: {},
  loading: true,
  checkingNetwork: false,
  loadFailed: false,
  open: new Set(),
  listKey: '', listLimit: 15, revealId: '',   // 쿠폰 목록 더 보기 (12/01)
  syncing: false,
  nutrition: null,          // { items, updated_at } — 처음 상세를 열 때 불러옴
  nutritionLoading: null,
};
// 저장된 예산이 목록에 없는 값(예: 예전 버전·직접 고친 값)이면 '제한 없음'으로 시작한다.
state.filters.maxPrice = budgetValue(state.filters.maxPrice);
// '새로 생긴 혜택' 기준 = 지난 방문 시각 (이 기기에만 저장, 30분 안에 다시 열면 같은 방문으로 봄)
const visit = (() => {
  const v = store.get('among_visit', null);
  const now = Date.now();
  if (!v) { store.set('among_visit', { prev: null, last: now }); return { since: null }; }
  if (now - v.last > 30 * 60e3) { store.set('among_visit', { prev: v.last, last: now }); return { since: new Date(v.last).toISOString() }; }
  store.set('among_visit', { ...v, last: now });
  return { since: v.prev ? new Date(v.prev).toISOString() : null };
})();
const savePrefs = () => store.set('among_prefs', { v: 5, category: state.category, kind: state.kind, menu: state.menu, sort: state.sort, filters: state.filters, quick: { ...state.quick, saved: false } });
const profileObj = () => (state.profile ? { programs: [state.profile.telecom, ...(state.profile.pays || [])].filter(Boolean), newMember: state.profile.newMember !== false } : null);

const $ = (s) => document.querySelector(s);
// 같은 내용은 DOM을 유지해 이미지·포커스·스크롤을 다시 만들지 않는다.
const renderedHTML = new WeakMap();
function setHTML(el, html) {
  if (renderedHTML.get(el) === html) return false;
  el.innerHTML = html;
  renderedHTML.set(el, html);
  return true;
}
const scrollBehavior = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const has = (v) => v !== null && v !== undefined && v !== '';
const won = (n) => (!has(n) || Number.isNaN(+n) ? '' : Number(n).toLocaleString('ko-KR'));
// 금액은 5900원·15000원처럼 축약·쉼표 없이 (영양성분 숫자는 won 그대로)
const money = (n) => moneyDigits(n);
// 공식 링크는 https 주소만 (주소가 여러 개 붙어 있으면 첫 번째). 이상한 주소(javascript: 등)는 버림
const safeUrl = (u) => { try { const x = new URL(String(u || '').trim().split(/\s+/)[0]); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
// 확인한 공식 로고를 우선한다. 미등록 브랜드는 기존 아이콘 경로를 유지한다.
const siteDomain = (u) => { const h = host(u).split('.'); return h.slice(/\.(co|or|go|ne)\.kr$/.test(host(u)) ? -3 : -2).join('.'); };
const brandSite = (c) => (LINK_LABELS.some(([re]) => re.test(c.source_url || '')) ? '' : safeUrl(c.source_url)) || safeUrl(c.official_link);
const logoUrl = (c) => { const known = officialBrandLogo(c.brand); if (known) return known.image; const d = siteDomain(brandSite(c)); return d && !LINK_LABELS.some(([re]) => re.test(d)) ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=64` : ''; };
const logoAlt = (c) => { const known = officialBrandLogo(c.brand); if (known) return known.fallback || ''; const u = brandSite(c); try { return u ? `${new URL(u).origin}/favicon.ico` : ''; } catch { return ''; } };
// 구글 아이콘 서비스는 아이콘이 없으면 16px 지구본을 준다 → 공식 사이트 favicon.ico로 한 번 더, 그래도 없으면 카테고리 아이콘
const logoFail = (img) => {
  const alt = img.dataset.alt;
  if (alt && img.src !== alt) { img.dataset.alt = ''; img.src = alt; return; }
  if (img.classList.contains('notice-brand-logo')) {
    const preview = img.parentElement;
    const name = document.createElement('b');
    name.className = 'fallback-brand';
    name.textContent = img.dataset.brand;
    preview.classList.add('notice-placeholder');
    preview.replaceChildren(name);
  } else img.remove();
};
const logoCheck = (img) => { if (img.naturalWidth <= 16 && img.src.includes('google.com/s2/')) logoFail(img); };
// 연도가 다른 날짜는 연도까지 보여줘 이미 지난 날짜처럼 오해하지 않게 한다.
const md = (iso) => (iso ? `${iso.slice(0, 4) !== todayKST().slice(0, 4) ? `${iso.slice(0, 4)}년 ` : ''}${+iso.slice(5, 7)}/${+iso.slice(8, 10)}` : '');
// 확인된 HTTPS 이미지와 공식 행사 이미지 폴더만 허용한다.
const safeImg = (u) => {
  try {
    const value = String(u || '').trim();
    // 공식 행사에서 확인해 저장한 이미지 폴더만 같은 출처의 상대 주소로 허용한다.
    if (/^\.\/event-images\/[a-z0-9-]+\.(?:webp|jpg|png)$/.test(value)) {
      const x = new URL(value, location.href);
      return x.origin === location.origin && /^https?:$/.test(x.protocol) ? x.href : '';
    }
    const x = new URL(value);
    if (x.protocol === 'https:') return x.href;
    // state.news에서 이미 절대 주소로 바뀐 로컬 개발 이미지도 다시 검증할 수 있어야 한다.
    const localFolder = new URL('./event-images/', location.href).href;
    return x.protocol === 'http:' && x.origin === location.origin && value.startsWith(localFolder)
      && /^[a-z0-9-]+\.(?:webp|jpg|png)$/.test(value.slice(localFolder.length)) ? x.href : '';
  } catch { return ''; }
};
const imageRenderRecovered = new Set();
const phFail = (img) => {
  const original = img.dataset.originalSrc || img.src;
  try {
    const u = new URL(original);
    if (u.origin === location.origin && /\/event-images\//.test(u.pathname) && !img.dataset.retried) {
      img.dataset.retried = '1';
      img.dataset.originalSrc = original;
      u.searchParams.set('image_retry', '1');
      img.src = u.href;
      return;
    }
  } catch { /* invalid source uses the normal fallback */ }
  if (!imageRenderRecovered.has(original)) {
    imageRenderRecovered.add(original);
    const container = img.closest('#hotRail, #allHotNotices');
    if (container) renderedHTML.delete(container);
  }
  // 공식 공지 이미지를 못 불러오면 같은 브랜드의 관련 상품 사진으로 한 번 더 (표시 문구도 함께 바꿈)
  const fb = img.dataset.fb;
  if (fb) {
    img.removeAttribute('data-fb');
    const label = img.parentElement && img.parentElement.querySelector('.notice-image-label');
    if (label) label.textContent = img.dataset.fbLabel || '';
    if (img.dataset.fbAlt) img.alt = img.dataset.fbAlt;
    if (img.closest('.news-hero')) {
      const original = $('#newsBody .notice-original');
      if (original) original.hidden = true;
      const note = $('#newsBody .img-note');
      if (note) note.textContent = ' 사진은 공식 메뉴의 상품 이미지예요(행사 이미지 아님).';
    }
    img.src = fb;
    return;
  }
  img.closest('.hot-visual')?.classList.remove('has-fill');
  const box = img.closest('.hcard') || img.parentElement;
  if (box) {
    box.classList.remove('has-ph'); box.classList.add('noph');
    if (box.classList.contains('news-hero')) {
      const original = $('#newsBody .notice-original');
      if (original) original.hidden = true;
      const note = $('#newsBody .notice-image-error');
      if (note) note.hidden = false;
    }
  }
  img.remove();
};
const phCheck = (img) => { if (img.naturalWidth && img.naturalWidth < 80) phFail(img); else fitPh(img); };
/**
 * 12/01 대표 "핫딜 이미지 크기에 맞춰서 비율도 어느 정도 조정, 빈 공간은 없었으면":
 * · 고정 칸(핫딜 카드·전체 보기 타일·브랜드 행사 배너) — 비율이 비슷하면 칸을 꽉 채우고(긴 포스터는 위쪽 제목부터),
 *   칸보다 훨씬 넓은 배너·공식 캡처는 글자가 잘리지 않게 전체를 보이고 남는 위아래는 같은 사진을 흐리게 깔아 채운다.
 * · 공지 상세 사진·쿠폰 상세 행사 사진·쿠폰 칸의 행사 사진 — 칸 비율을 사진에 맞춘다(정해진 범위 안). 범위 밖은 잘라서 채운다.
 */
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const frameRatio = (el) => {
  const m = /^\s*([\d.]+)\s*\/\s*([\d.]+)/.exec(getComputedStyle(el).aspectRatio || '');
  if (m && +m[1] > 0 && +m[2] > 0) return +m[1] / +m[2];
  const b = el.getBoundingClientRect();
  return b.width > 0 && b.height > 0 ? b.width / b.height : 4 / 3;
};
function fitPh(img) {
  const w = img.naturalWidth, h = img.naturalHeight;
  if (!w || !h || img.closest('.ph-parts')) return;
  const r = w / h;
  const adapt = img.closest('.news-hero.has-ph') || img.closest('.coupon-artwork:not(.parts)') || img.closest('.stub.campaign-photo');
  if (adapt) {
    // 상세: 정사각 ~ 2.6:1(공식 배너 2.3~2.6:1은 잘리지 않게), 쿠폰 칸: 0.9 ~ 1.9:1
    const [lo, hi] = adapt.classList.contains('stub') ? [0.9, 1.9] : [1, 2.6];
    const ratio = clampN(r, lo, hi);
    img.style.setProperty('--fit-ratio', ratio.toFixed(3));
    img.classList.add('fit');
    img.classList.toggle('fit-top', r < ratio - 0.01);
    adapt.classList.add('fitted');
    return;
  }
  const frame = img.closest('.hot-visual');
  if (!frame) return;
  const k = r / frameRatio(frame);
  const wide = k > 1.25 || img.classList.contains('official-contain');
  img.classList.toggle('fit-wide', wide);
  img.classList.toggle('fit-tall', !wide && k < 0.8);
  frame.classList.toggle('has-fill', wide);
  if (wide) frame.style.setProperty('--fill', `url("${img.currentSrc || img.src}")`);
}
// load·error는 위로 전달되지 않으므로 캡처 단계에서 한 번에 받는다 (그려지기 전에 등록됨)
document.addEventListener('load', (e) => { const t = e.target; if (t.tagName !== 'IMG') return; if (t.classList.contains('ph')) phCheck(t); else if (t.classList.contains('logo')) logoCheck(t); else if (t.closest('.coupon-artwork')) fitPh(t); }, true);
document.addEventListener('error', (e) => { const t = e.target; if (t.tagName !== 'IMG') return; if (t.classList.contains('ph')) phFail(t); else if (t.classList.contains('logo')) logoFail(t); }, true);

function fmtChecked(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const k = new Date(d.getTime() + 9 * 3600e3);
  const hm = `${String(k.getUTCHours()).padStart(2, '0')}:${String(k.getUTCMinutes()).padStart(2, '0')}`;
  const day = k.toISOString().slice(0, 10);
  return day === todayKST() ? `오늘 ${hm}` : `${md(day)} ${hm}`;
}

// ---------- 예시 데이터 (가상의 브랜드) ----------
function demoData() {
  const t = todayKST();
  const plus = (n) => new Date(Date.parse(t + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const now = new Date().toISOString();
  const old = new Date(Date.now() - 9 * 864e5).toISOString();
  const c = (o) => ({ discount_type: 'price', audience: '전체', app_only: true, start_date: plus(-3), conditions: '', programs: [], program_note: '', how_to_use: '', stackable: '', source_url: 'https://example.com/promotion', official_link: 'https://example.com/app', checked_at: now, first_seen: old, ...o });
  return {
    last_checked_at: now,
    coupons: [
      c({ id: 'd1', brand: 'A버거', category: '햄버거', menu: '불고기버거 세트', item_type: '세트', regular_price: 8000, coupon_price: 5500, discount_rate: 31, channels: ['매장', '픽업'], end_date: plus(3), conditions: '1인 1회 · 일부 매장 제외', stackable: 'no', how_to_use: 'A버거 앱 쿠폰함에서 받아 키오스크에서 바코드를 찍어요', first_seen: now }),
      c({ id: 'd2', brand: 'B버거', category: '햄버거', menu: '치즈버거 세트', item_type: '세트', regular_price: 8100, coupon_price: 5900, discount_rate: 27, channels: ['매장'], end_date: plus(5) }),
      c({ id: 'd3', brand: 'C버거', category: '햄버거', menu: '클래식버거', item_type: '단품', regular_price: 4900, coupon_price: 3200, discount_rate: 35, channels: ['픽업'], end_date: plus(0), app_only: false }),
      c({ id: 'd4', brand: 'D버거', category: '햄버거', menu: '싸이버거 단품', item_type: '단품', regular_price: 4900, coupon_price: 3500, discount_rate: 29, channels: ['매장', '픽업', '배달'], end_date: plus(9), audience: '신규회원', conditions: '첫 주문 1회' }),
      c({ id: 'd5', brand: 'B버거', category: '햄버거', menu: '전 메뉴', item_type: '기타', coupon_price: null, discount_type: 'percent', discount_value: 20, discount_rate: 20, channels: ['매장', '픽업'], audience: '멤버십', programs: ['SKT', 'KT'], program_note: 'VIP 20% · 일반 10%', app_only: false, end_date: plus(20), official_link: 'https://m.tworld.co.kr/membership/benefit/brand', how_to_use: '결제 전에 통신사 멤버십 바코드를 보여줘요', first_seen: now }),
      c({ id: 'd6', brand: 'E커피', category: '카페', menu: '아메리카노 (R)', item_type: '단품', regular_price: 3200, coupon_price: 1900, discount_rate: 41, channels: ['매장', '픽업'], end_date: plus(4), audience: '전체' }),
      c({ id: 'd7', brand: 'E커피', category: '카페', menu: '전 메뉴', item_type: '기타', coupon_price: null, discount_type: 'point_back', discount_value: 500, discount_rate: null, min_order: 2000, channels: ['매장'], programs: ['네이버페이'], app_only: false, end_date: plus(6), conditions: '현장결제(QR) 2천원 이상, 기간 중 1회' }),
      c({ id: 'd8', brand: 'F피자', category: '피자', menu: '모든 피자', item_type: '기타', coupon_price: null, discount_type: 'percent', discount_value: 50, discount_rate: 50, channels: ['픽업'], audience: '멤버십', programs: ['KT'], program_note: '방문포장 · 2만5천원 이상', app_only: false, end_date: plus(2), stackable: 'no', official_link: 'https://membership.kt.com/discount/partner/PartnerList.do', how_to_use: 'KT 멤버십 앱에서 쿠폰 받기 → F피자 앱 포장 주문 때 쿠폰번호 입력' }),
      c({ id: 'd9', brand: 'G베이커리', category: '디저트', menu: '전 제품', item_type: '기타', coupon_price: null, discount_type: 'percent', discount_value: 20, discount_rate: 20, channels: ['매장'], programs: ['해피포인트'], app_only: true, end_date: plus(1), conditions: '해피포인트 앱 바코드 스캔 시', first_seen: now }),
      c({ id: 'd10', brand: 'H치킨', category: '치킨', menu: '오리지널 치킨', item_type: '단품', discount_type: 'free_item', channels: ['픽업'], end_date: plus(2), conditions: '매주 수요일 1+1', first_seen: now }),
      c({ id: 'd11', brand: 'A버거', category: '햄버거', menu: '감자튀김 (M)', item_type: '단품', regular_price: 2300, coupon_price: 1000, discount_rate: 57, channels: ['매장', '픽업'], end_date: plus(6) }),
      c({ id: 'd12', brand: 'F피자', category: '피자', menu: '치즈 오븐 스파게티', item_type: '단품', regular_price: 7900, coupon_price: 4900, discount_rate: 38, channels: ['픽업', '배달'], end_date: plus(8) }),
    ],
    news: [
      { id: 'n1', brand: 'F피자', category: '피자', title: 'F피자 화요일 포장 반값', summary: '매주 화요일 F피자 앱에서 포장 주문하면 모든 피자를 반값에 살 수 있어요. KT 멤버십 회원은 쿠폰을 받아 함께 쓸 수 있어요.', discount_label: '50%', start_date: plus(-2), end_date: plus(2), programs: [], image_url: '', related_ids: ['d8'], source_url: 'https://example.com/event', first_seen: now, checked_at: now },
      { id: 'n2', brand: 'E커피', category: '카페', title: 'E커피 아메리카노 1,900원 주간', summary: '이번 주 E커피 앱 주문 시 아메리카노(R)를 1,900원에 팔아요.', discount_label: '1,900원', start_date: plus(-1), end_date: plus(4), programs: [], image_url: '', related_ids: ['d6'], source_url: 'https://example.com/event2', first_seen: now, checked_at: now },
    ],
  };
}
const DEMO_NUTRITION = [
  { brand: 'A버거', name: '불고기버거', serving: '149g', kcal: 386, protein_g: 17.2, sugar_g: 9, sodium_mg: 715, source: '예시 값' },
  { brand: 'C버거', name: '클래식버거', serving: '180g', kcal: 452, protein_g: 21, sugar_g: 7.5, sodium_mg: 820, source: '예시 값' },
  { brand: 'E커피', name: '아메리카노', serving: '355ml', kcal: 10, protein_g: 0.6, sugar_g: 0, sodium_mg: 5, source: '예시 값' },
];

// ---------- 서버 통신 ----------
// 새 백엔드(Cloudflare D1, 11/17 1단계): 조회 세 가지는 먼저 같은 사이트의 /api/public에서 받고, 안 되면 기존 Apps Script로 받는다.
const DB_API = typeof CFG.dbApi === 'string' && /^\/[a-z/]+$/.test(CFG.dbApi) && location.protocol === 'https:' ? CFG.dbApi : '';
const DB_ACTIONS = new Set(['coupons', 'nutrition', 'app_coupons']);
let dbFreshAfter = '';  // '바로 확인'이 끝난 시각 — 그 뒤에 받아 온 응답을 달라고 한다
async function api(action) {
  if (DB_API && DB_ACTIONS.has(action)) {
    const u = new URL(DB_API, location.origin); u.searchParams.set('action', action);
    if (dbFreshAfter) u.searchParams.set('min', dbFreshAfter);
    try { return await apiGet(u, 8000); } catch { /* 기존 서버로 */ }
  }
  const u = new URL(API); u.searchParams.set('action', action);
  return apiGet(u, 20000);
}
async function apiGet(u, ms) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(u, { redirect: 'follow', signal: controller.signal });
    if (!res.ok) throw new Error('서버 연결 오류');
    const j = await res.json();
    if (!j.ok) throw new Error(j.error || '응답 오류');
    return j;
  } finally { clearTimeout(timeout); }
}
async function apiPost(body) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow', signal: controller.signal });
    if (!res.ok) throw new Error('서버 연결 오류');
    return await res.json();
  } finally { clearTimeout(timeout); }
}
// 이용 기록은 끌 수 있다: 개인정보처리방침 페이지의 '이용 기록 보내지 않기' 또는 브라우저의 추적 거부(GPC) 신호
const noTrack = () => store.get('among_notrack', false) === true || navigator.globalPrivacyControl === true;
function track(type, extra = {}) {
  if (DEMO || noTrack()) return;
  const body = JSON.stringify({ action: 'event', sid, type, ...extra });
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return;
  } catch { /* 다음 방법으로 */ }
  fetch(API, { method: 'POST', body, keepalive: true, mode: 'no-cors', headers: { 'content-type': 'text/plain;charset=utf-8' } }).catch(() => {});
}

let couponRequest;
function loadCoupons() {
  if (!couponRequest) couponRequest = readCoupons().finally(() => { couponRequest = null; });
  return couponRequest;
}
async function readCoupons() {
  if (DEMO) { applyData(demoData()); return true; }
  const cached = store.get('among_cache', null);
  if (cached && Array.isArray(cached.coupons) && (!cached.news || Array.isArray(cached.news)) && !state.coupons.length) {
    state.checkingNetwork = true;
    applyData(cached);
  }
  try {
    const data = await api('coupons');
    if (!Array.isArray(data.coupons) || (data.news && !Array.isArray(data.news))) throw new Error('잘못된 혜택 응답');
    store.set('among_cache', { coupons: data.coupons, news: data.news || [], last_checked_at: data.last_checked_at });
    state.checkingNetwork = false;
    state.loadFailed = false;
    applyData(data);
    return true;
  } catch (e) {
    state.checkingNetwork = false;
    state.loadFailed = true;
    state.loading = false; render();
    return false;
  }
}
function applyData(data) {
  // 공식 원문으로 확인한 행사만 보강한다. 쿠폰과 공지는 같은 행사·기간을 공유한다.
  if (!DEMO) data = withVerifiedEvents(data);
  state.appCoupons = (data.app_coupons || []).filter(c => acPublic(c));
  state.appCouponRefs = data.app_coupon_refs || [];
  // 수집기가 찾은 행사 썸네일(주소 뒤 '#among-artwork=' 표시, official_event)은 event_image로 따로 둔다 — image_url은 상품 사진 자리
  state.coupons = (data.coupons || []).filter((c) => !c.end_date || c.end_date >= todayKST()).map((c) => {
    const art = decodeArtworkUrl(c.image_url);
    const event = art.meta && art.meta.kind === 'official_event' ? safeImg(art.url) : '';
    return { ...c, image_url: couponImage(c), event_image: event, event_image_source: event ? art.meta.source : '', programs: c.programs || [] };
  });
  const notices = DEMO ? (data.news || []) : withCouponEventNews(withVerifiedNews(data.news || []), state.coupons.map(c => ({ status: 'published', ...c })));
  state.news = notices.map(n => {
    // 기간 칸이 비었는데 요약에 시작·끝이 함께 적혀 있으면 그 기간으로 (끝난 행사가 계속 남지 않게 — 수집기 normalizeNews와 같은 규칙)
    if (!n.start_date && !n.end_date) {
      const p = textPeriod(n.summary, Number.isFinite(Date.parse(n.checked_at || '')) ? new Date(n.checked_at) : new Date());
      if (p) n = { ...n, start_date: p.start, end_date: p.end };
    }
    const art = decodeArtworkUrl(n.image_url);
    return art.meta ? { ...n, image_url: art.url, image_kind: art.meta.kind, image_source_url: art.meta.source, image_checked_at: art.meta.checkedAt, image_credit: art.meta.credit, image_fit: 'contain' } : n;
  }).filter((n) => (!n.status || n.status === 'published') && (!n.end_date || n.end_date >= todayKST())).map((n) => ({ ...n, image_url: noticeImageFor(n, safeImg(n.image_url)), discount_label: formatMoneyLabel(n.discount_label), programs: n.programs || [], related_ids: n.related_ids || [] }));
  state.meta = { last_checked_at: data.last_checked_at };
  state.loading = false;
  render();
}

// 영양성분: 상세를 처음 열 때 한 번만 불러오고, 이 기기에 하루 보관
async function loadNutrition() {
  if (state.nutrition) return state.nutrition;
  if (state.nutritionLoading) return state.nutritionLoading;
  state.nutritionLoading = (async () => {
    if (DEMO) return (state.nutrition = { items: DEMO_NUTRITION });
    const cached = store.get('among_nutrition', null);
    if (cached && Date.now() - cached.saved_at < 864e5) return (state.nutrition = cached);
    try {
      const j = await api('nutrition');
      state.nutrition = { items: j.items || [], updated_at: j.updated_at, saved_at: Date.now() };
      store.set('among_nutrition', state.nutrition);
    } catch { state.nutrition = cached || { items: [] }; }
    return state.nutrition;
  })();
  return state.nutritionLoading;
}

// ---------- 브랜드 탐색 · 기기에 저장하는 구독 ----------
const brandMatch = (item) => (!state.brand || item.brand === state.brand) && (state.view !== 'following' || state.following.has(item.brand));
function brandNames() {
  return [...new Set([...state.coupons.map((c) => c.brand), ...state.news.map((n) => n.brand), ...state.following])].filter(Boolean).sort((a, b) => a.localeCompare(b, 'ko'));
}
const followButton = (brand) => `<button class="follow${state.following.has(brand) ? ' active' : ''}" data-follow="${esc(brand)}" aria-pressed="${state.following.has(brand)}" aria-label="${esc(brand)} ${state.following.has(brand) ? '구독 취소' : '구독'}">${state.following.has(brand) ? '✓ 구독 중' : '+ 구독'}</button>`;
function brandAvatar(brand) {
  const c = state.coupons.find((x) => x.brand === brand) || state.news.find((x) => x.brand === brand) || { brand };
  const url = logoUrl(c);
  return `<span class="brand-avatar"><span aria-hidden="true">${esc(brand.slice(0, 1))}</span>${url ? `<img class="logo" src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-alt="${esc(logoAlt(c))}">` : ''}</span>`;
}
/** 브랜드 공식 행사 목록 주소: 그 브랜드 혜택·소식의 공식 링크 중 가장 많이 쓰인 것 (통신사·페이 제휴 페이지 제외) */
function brandEventsUrl(brand) {
  const count = new Map();
  for (const x of [...state.coupons, ...state.news]) {
    if (x.brand !== brand) continue;
    const u = safeUrl(x.official_link);
    if (!u || LINK_LABELS.some(([re]) => re.test(u))) continue;
    count.set(u, (count.get(u) || 0) + 1);
  }
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
}
const freshItem = (x) => verificationStatus(x.checked_at) === 'fresh';
/** 지금 보는 범위(전체·브랜드·구독)의 진행 중 공지 — 핫딜 줄과 브랜드 머리의 개수가 같은 기준 */
function liveNotices() {
  const today = todayKST();
  const managedLinks = new Set(state.appCoupons.map(c => c.official_link));
  return state.news.filter(n => freshItem(n) && brandMatch(n) && (!n.end_date || n.end_date >= today)
    && !state.appCouponRefs.includes('news:' + n.id) && !managedLinks.has(n.official_link))
    .map(n => ({ ...n, kind: 'news' })).sort((a, b) => compareHeadlines(a, b, today));
}
/**
 * 브랜드 화면의 '진행 중인 행사' (버거킹 앱 이벤트 목록처럼 배너로): 공지 전부 +
 * 공지는 없지만 공식 행사 배너를 가진 쿠폰(행사 글마다 하나). 공지가 그 행사 글을 이미 다루면 넣지 않는다.
 */
function brandEvents() {
  if (!state.brand) return [];
  const today = todayKST();
  const notices = liveNotices();
  const posts = new Set(notices.map((n) => safeUrl(n.source_url)).filter(Boolean));
  const related = new Set(notices.flatMap((n) => n.related_ids || []));
  const seen = new Set();
  const fromCoupons = [];
  for (const c of state.coupons) {
    if (c.brand !== state.brand || !c.event_image || !freshItem(c) || c.audience === '개인') continue;
    if (c.start_date && c.start_date > today) continue;
    const post = postUrl(c);
    if (post ? posts.has(post) : related.has(c.id)) continue;
    const key = post || c.event_image_source || c.event_image;
    if (seen.has(key)) continue;
    seen.add(key);
    fromCoupons.push({ kind: 'coupon', asEvent: true, id: c.id, brand: c.brand, category: c.category, title: `${c.menu} ${benefitLabel(c)}`, label: '',
      reason: '', post: post || safeUrl(c.source_url), start_date: c.start_date || null, end_date: c.end_date || null, first_seen: c.first_seen || '', usable: true });
  }
  return [...notices, ...fromCoupons].sort((a, b) => compareHeadlines(a, b, today));
}
function renderBrandDirectory() {
  const names = brandNames().filter((b) => (state.view !== 'following' || state.following.has(b)) && b.toLowerCase().includes(state.brandQuery.toLowerCase()));
  setHTML($('#brandDirectory'), names.map((brand) => `<div class="brand-tile"><button class="brand-open" data-brand-open="${esc(brand)}">${brandAvatar(brand)}<span><b>${esc(brand)}</b><small>혜택 ${state.coupons.filter((c) => c.brand === brand).length}개</small></span></button>${followButton(brand)}</div>`).join('') || '<p class="brand-empty">검색한 브랜드가 없어요.</p>');
}
function renderBrands() {
  $('#followingCount').textContent = state.following.size || '';
  const panel = $('#brandPanel');
  panel.hidden = state.view === 'all' || state.view === 'appCoupons';
  if (panel.hidden) return;
  if (state.brand) {
    // 11/21 버거킹 앱 흐름: 브랜드 → 진행 중인 행사(배너) → 혜택 → 공식 행사 글. 머리에는 개수와 공식 행사 페이지만.
    const events = brandEvents().length;
    const coupons = state.coupons.filter((c) => c.brand === state.brand).length;
    const site = brandEventsUrl(state.brand);
    setHTML(panel, `<button class="brand-back" data-brand-back>← ${state.view === 'following' ? '구독 브랜드' : '브랜드 목록'}</button><div class="brand-heading">${brandAvatar(state.brand)}<div><h2 tabindex="-1" id="brandTitle">${esc(state.brand)}</h2><p>${events ? `진행 중인 행사 ${events}개 · ` : ''}혜택 ${coupons}개</p></div>${followButton(state.brand)}</div>${site ? `<a class="brand-events" href="${esc(site)}" target="_blank" rel="noopener">${esc(state.brand)} 공식 행사 페이지<span class="sr"> (새 탭)</span>${ICON.ext}</a>` : ''}`);
    return;
  }
  const following = state.view === 'following';
  setHTML(panel, `<div class="brand-intro"><h2>${following ? '내가 구독한 브랜드' : '어떤 브랜드를 좋아하세요?'}</h2><p>구독한 브랜드의 혜택을 이 기기에서 모아봐요.</p></div>${following && !state.following.size ? '<div class="follow-empty"><span aria-hidden="true">♡</span><h3>좋아하는 브랜드부터 담아보세요</h3><p>브랜드 옆 + 구독을 누르면 여기에 모여요.</p><button class="browse-brands" data-browse>브랜드 둘러보기</button></div>' : '<label class="sr" for="brandSearch">브랜드 찾기</label><input id="brandSearch" class="brand-search" type="search" placeholder="브랜드 이름 검색" autocomplete="off"><div class="brand-directory" id="brandDirectory"></div>'}`);
  if ($('#brandDirectory')) { $('#brandSearch').value = state.brandQuery; renderBrandDirectory(); }
}
// 온라인 특가는 쿠폰 탐색 상태와 데이터를 공유하지 않는다. 돌아올 때 원래 위치를 복원한다.
let onlineReturn = null;
let onlineScroll = 0;
let onlineDealsUI = null;
let onlineDealsLoading = null;
function renderViewNav() {
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
  // 기존 앱 쿠폰 공유 주소는 계속 열 수 있다. 기능을 끄면 원래 네 개 메뉴로 돌아간다.
  $('[data-view="appCoupons"]').hidden = ONLINE_DEALS_ENABLED && state.view !== 'appCoupons';
  $('[data-view="onlineDeals"]').hidden = !ONLINE_DEALS_ENABLED || state.view === 'appCoupons';
}
function showOnlineDeals() {
  if (onlineDealsUI) { onlineDealsUI.show(); return; }
  if (onlineDealsLoading) return;
  const panel = $('#onlineDeals');
  panel.innerHTML = '<div class="empty" role="status">온라인 특가를 불러오고 있어요.</div>';
  // 코드·스타일·상품 JSON 모두 실제로 이 탭을 열 때만 요청한다.
  onlineDealsLoading = import('./online-deals.js?v=20261124-1').then(({ createOnlineDealsUI }) => {
    // 실제 상품은 Apps Script(online_deals)에서, 예시 모드는 같은 출처의 빈 JSON에서 읽는다.
    onlineDealsUI = createOnlineDealsUI(panel, { apiUrl: DEMO ? '' : API, dataUrl: CFG.onlineDeals.dataUrl, goldboxUrl: CFG.onlineDeals.goldboxUrl, shortcutLinks: CFG.onlineDeals.shortcutLinks, foodBest: CFG.onlineDeals.foodBest });
    if (state.view === 'onlineDeals') onlineDealsUI.show();
    else onlineDealsUI.hide();
  }).catch(() => {
    panel.innerHTML = '<div class="empty" role="status"><b>온라인 특가를 불러오지 못했어요</b>연결을 확인한 뒤 다시 시도해 주세요.<br><button class="chip-btn" data-online-retry>다시 불러오기</button></div>';
  }).finally(() => { onlineDealsLoading = null; });
}
$('#onlineDeals').addEventListener('click', (e) => { if (e.target.closest('[data-online-retry]')) showOnlineDeals(); });
function changeView(view) {
  if (!['all', 'appCoupons', 'brands', 'following', 'onlineDeals'].includes(view)) return;
  if (view === 'onlineDeals') {
    if (!ONLINE_DEALS_ENABLED || state.view === view) return;
    onlineReturn = { view: state.view, scrollY: window.scrollY };
    state.view = view;
    render(); showOnlineDeals();
    window.scrollTo({ top: onlineScroll, behavior: 'instant' });
    return;
  }
  if (state.view === 'onlineDeals') {
    onlineScroll = window.scrollY;
    onlineDealsUI?.hide();
    if (view === onlineReturn?.view) {
      state.view = view;
      render();
      window.scrollTo({ top: onlineReturn.scrollY, behavior: 'instant' });
      return;
    }
  }
  if (state.brand) brandUrl('');
  state.view = view; state.brand = ''; state.brandQuery = ''; state.q = ''; $('#q').value = '';
  state.category = '전체'; state.kind = ''; state.menu = 'main'; state.filters = { itemType: '', channel: '', everyoneOnly: false, maxPrice: '' };
  Object.keys(state.quick).forEach((k) => { state.quick[k] = false; });
  state.open.clear(); render(); window.scrollTo({ top: 0, behavior: 'auto' });
}
// 11/22 점검표 11: 브랜드 화면에 주소(?brand=버거킹)를 붙여 공유·북마크·뒤로 가기가 되게.
// 브랜드를 열 때 기록을 하나 쌓고(push), 탭을 바꾸거나 목록으로 돌아갈 때는 주소만 지운다.
function brandUrl(brand, push = false) {
  const url = brand ? `${location.pathname}?brand=${encodeURIComponent(brand)}` : location.pathname;
  if (`${location.pathname}${location.search}` === url) return;
  try { history[push ? 'pushState' : 'replaceState'](brand ? { brand } : null, '', url); } catch { /* 주소를 못 바꿔도 화면은 그대로 */ }
}
addEventListener('popstate', () => {
  const b = new URLSearchParams(location.search).get('brand') || '';
  if (b && b !== state.brand && brandNames().includes(b)) openBrand(b, { push: false });
  else if (!b && state.brand) { state.brand = ''; render(); }
});
function openBrand(brand, { push = true } = {}) {
  if (!brandNames().includes(brand)) return;
  brandUrl(brand, push);
  if (state.view !== 'following') state.view = 'brands';
  state.brand = brand; state.q = ''; $('#q').value = ''; state.category = '전체'; state.kind = ''; state.menu = 'main';
  state.filters = { itemType: '', channel: '', everyoneOnly: false, maxPrice: '' };
  Object.keys(state.quick).forEach((k) => { state.quick[k] = false; });
  state.open.clear(); render(); $('#brandTitle')?.focus({ preventScroll: true });
  $('#brandPanel').scrollIntoView({ block: 'start', behavior: scrollBehavior() });
}
function toggleFollow(brand) {
  if (!brandNames().includes(brand)) return;
  const next = new Set(state.following); const adding = !next.has(brand);
  if (adding) next.add(brand); else next.delete(brand);
  if (!store.set('among_following', [...next])) { toast('이 기기에 저장하지 못했어요. 브라우저 저장 설정을 확인해 주세요.'); return; }
  state.following = next;
  if (state.view === 'following' && state.brand === brand && !adding) state.brand = '';
  render();
  document.querySelector(`[data-follow="${CSS.escape(brand)}"]`)?.focus({ preventScroll: true });
  toast(adding ? `${brand}를 구독했어요` : `${brand} 구독을 취소했어요`);
}
$('.budget-jump').addEventListener('click', (event) => {
  event.preventDefault();
  $('#budget').scrollIntoView({ block: 'start' });
  $('#budget button[aria-pressed="true"]').focus({ preventScroll: true });
});
$('#viewNav').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) changeView(b.dataset.view); });
$('#brandPanel').addEventListener('click', (e) => {
  const f = e.target.closest('[data-follow]'); if (f) { toggleFollow(f.dataset.follow); return; }
  const b = e.target.closest('[data-brand-open]'); if (b) { openBrand(b.dataset.brandOpen); return; }
  if (e.target.closest('[data-brand-back]')) { if (history.state?.brand) { history.back(); return; } brandUrl(''); state.brand = ''; render(); }
  if (e.target.closest('[data-browse]')) changeView('brands');
});
$('#brandPanel').addEventListener('input', (e) => { if (e.target.id === 'brandSearch') { state.brandQuery = e.target.value; renderBrandDirectory(); } });
addEventListener('storage', (e) => {
  if (e.storageArea !== localStorage || (e.key !== null && !['among_following', 'among_saved'].includes(e.key))) return;
  if (e.key === null || e.key === 'among_following') {
    const saved = store.get('among_following', []);
    state.following = new Set(Array.isArray(saved) ? saved.filter((x) => typeof x === 'string' && x.length < 80) : []);
    if (state.view === 'following' && state.brand && !state.following.has(state.brand)) state.brand = '';
  }
  if (e.key === null || e.key === 'among_saved') state.saved = readSaved();
  renderSavedChange();
});

// ---------- 화면 조각 ----------
const KIND_LABEL = Object.fromEntries(KINDS.map((k) => [k.id, k.label]));
/** 아이콘 그리드: 위 줄 음식 종류, 아래 줄 혜택 종류. 숫자 = 그 아이콘을 눌렀을 때 보일 개수 */
function renderGrid() {
  const n = (over) => visibleWith(over).length;
  const tile = (key, val, label, art, on, count) => `<button class="gi" data-${key}="${esc(val)}" aria-pressed="${on}"><span class="ic" aria-hidden="true">${art}</span>${esc(label)}<span class="n${count ? '' : ' z'}">${count}</span></button>`;
  const cats = CATS.filter((c) => c.id !== '전체').map((c) => tile('cat', c.id, c.id, ART[c.id], state.category === c.id, n({ category: c.id })));
  const kinds = KINDS.map((k) => tile('kind', k.id, k.label, ART[k.id], state.kind === k.id, n({ kind: k.id })));
  setHTML($('#grid'), cats.join('') + '<hr>' + kinds.join(''));
  const kl = state.kind ? KIND_LABEL[state.kind] : '';
  const parts = [state.category === '전체' ? '' : state.category, kl, state.menu === 'side' ? '사이드메뉴' : ''].filter(Boolean);
  $('#listTitle').textContent = parts.length ? `${parts.join(' · ')} 혜택` : '전체 혜택';
  $('#clearGrid').hidden = state.category === '전체' && !state.kind;
}

/** 오늘의 핫딜: 공식 소식 + 마감 임박·새로 시작한 큰 혜택 (엔진 pickHeadlines) */
function noticeSource(n) {
  const value = noticePhoto(n)?.source || String(n.source_url || '').trim().split(/\s+/)[0];
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}
// 사진이 하나도 없을 때(또는 못 불러왔을 때) 바탕: 공식 브랜드 로고. 요약문을 이미지 대신 반복하지 않고, 우리 일러스트로 채우지 않는다.
function noticePreview(n) {
  const logo = officialBrandLogo(n.brand)?.image;
  return logo ? `<span class="notice-preview"><img class="logo notice-brand-logo" src="${esc(logo)}" data-brand="${esc(n.brand)}" alt="${esc(n.brand)} 공식 브랜드 로고" loading="lazy" referrerpolicy="no-referrer"><span class="notice-brand-label">브랜드 로고</span></span>` : `<span class="notice-preview notice-placeholder" aria-hidden="true"><b class="fallback-brand">${esc(n.brand)}</b></span>`;
}
const relatedCoupons = (n) => (n.related_ids || []).map((id) => state.coupons.find((c) => c.id === id)).filter(Boolean);
const asVisual = (p) => { const src = p && safeImg(p.url); return src ? { src, label: p.label || '', alt: `${p.name || ''} ${p.label || ''}`.trim(), source: p.source || '', official: false } : null; };
/**
 * 핫딜·소식 상세의 사진 순서: 그 공지의 공식 이미지 → 같은 브랜드의 관련 상품 사진(연결 쿠폰·공지 글에 나온 메뉴·대표 메뉴) → 로고.
 * 공식 이미지를 못 불러오면 data-fb로 관련 상품 사진을 한 번 더 시도한다.
 */
function noticeVisual(n, detail = false) {
  const verified = noticePhoto(n);
  const verifiedDetail = detail ? (verified?.detailImage || verified?.image) : '';
  const official = safeImg(detail ? (verifiedDetail || n.detail_image_url || n.image_url) : n.image_url);
  const product = n.notice_only ? null : asVisual(brandPhoto(n.brand, `${n.title || ''} ${n.summary || ''}`, relatedCoupons(n)));
  if (official) {
    const registryPoster = !!verifiedDetail || (!detail && safeImg(verified?.image) === official);
    const capture = !registryPoster && n.image_kind === 'official_capture';
    const related = !registryPoster && n.image_kind === 'official_related';
    const campaign = !registryPoster && n.image_kind === 'official_campaign';
    const press = !registryPoster && /^press_(?:related|event)$/.test(n.image_kind || '');
    const label = press ? '기사 관련 이미지' : capture ? '공식 페이지 캡처' : campaign ? '공식 캠페인 이미지' : related ? '공식 관련 이미지' : '공식 공지 이미지';
    return { src: official, label, alt: `${n.brand} ${label}`, official: true, capture, related, campaign, press, source: registryPoster ? '' : safeUrl(n.image_source_url), contain: capture || n.image_fit === 'contain', fallback: product };
  }
  // 공지 자체 이미지가 없으면 연결된 쿠폰의 행사 썸네일(같은 행사 글의 목록 칸) — 상품·대표 메뉴 사진보다 먼저 (11/19)
  const event = relatedCoupons(n).filter((c) => noticeAbout(n, c)).map((c) => safeImg(c.event_image)).find(Boolean);
  if (event) return { src: event, label: '공식 행사 이미지', alt: `${n.brand} 공식 행사 이미지`, official: true, campaign: true, source: '', fallback: product };
  return product;
}
/**
 * 11/19 대표 요청 "쿠폰에도 이미지 없는 것들 보완해줘": 상품 사진이 없거나 브랜드 대표 메뉴뿐이면 같은 행사의 공식 이미지.
 * ① 수집기가 그 행사 글의 목록 칸에서 찾은 썸네일 → ② 이 쿠폰이 연결된 같은 브랜드 공지의 공식 이미지(기사·캡처·관련 이미지 제외)
 */
function couponEventPhoto(c) {
  if (!c) return null;
  const own = safeImg(c.event_image);
  if (own) return { url: own, source: c.event_image_source || '', name: c.menu || '', kind: 'campaign', label: '공식 행사 이미지', detailUrl: own };
  if (!c.id) return null;
  // 같은 공식 행사 글에서 읽은 쿠폰이면 그 글의 포스터를 그대로 쓴다 (11/22 파파이스 두배로데이: 버거·치킨 1+1 쿠폰 = /event/72 포스터)
  const post = postUrl(c);   // 공식 목록과 다른, 같은 사이트의 행사 글에서 읽은 쿠폰만 (여러 행사가 섞인 목록 주소로는 잇지 않는다)
  // 같은 글이어도 혜택 종류는 맞아야 한다(1+1 쿠폰 ↔ '1+1'·'증정' 공지, 할인 쿠폰 ↔ 같은 숫자) — 한 글에 다른 행사가 함께 있을 수 있다
  const samePost = (x) => !!post && safeUrl(x.source_url) === post && benefitMatches(x, c);
  const n = state.news.find((x) => x.brand === c.brand && ((x.related_ids || []).includes(c.id) || samePost(x)) && safeImg(x.image_url)
    && (!x.image_kind || /^official_(?:event|campaign|poster)$/.test(x.image_kind)) && (samePost(x) || noticeAbout(x, c)));
  const url = n ? safeImg(n.image_url) : '';
  return url ? { url, source: n.source_url || '', name: n.title || '', kind: 'campaign', label: '공식 행사 이미지', detailUrl: url } : null;
}
/**
 * 연결된 공지가 정말 이 쿠폰의 행사인지 (같은 목록에서 읽었다는 이유만으로 연결된 다른 행사의 포스터를 붙이지 않게 · 11/19 점검:
 * '파리바게뜨 전 메뉴' 결제 할인에 홀리데이 케이크 포스터, '버거킹 전 메뉴'에 트머와 세트 이미지가 붙음)
 * - 메뉴에 고유한 낱말이 있으면 그중 하나가 공지 제목·요약·라벨에 있어야 하고
 * - '전 메뉴'처럼 고유 낱말이 없으면 쿠폰의 할인율·금액이 공지에 같은 숫자로 있어야 한다
 */
const MENU_GENERIC = /^(전|메뉴|전메뉴|모든|전체|품목|상품|제품|단품|세트|구성|사이즈|이상|외|및|또는|할인|증정|무료|\d+종|\d+개|[sml])$/i;
const plainKey = (t) => String(t || '').normalize('NFKC').toLowerCase().replace(/[^0-9a-z가-힣%]/g, '');
function noticeAbout(n, c) {
  const text = plainKey(`${n.title || ''} ${n.summary || ''} ${n.discount_label || ''}`);
  const words = String(c.menu || '').normalize('NFKC').split(/[\s·,+/()\[\]&]+/).map(plainKey).filter((t) => t.length >= 2 && !MENU_GENERIC.test(t));
  if (words.length) return words.some((t) => text.includes(t));
  return benefitMatches(n, c);
}
/** 공지 글자에 쿠폰과 같은 혜택이 있는가: 1+1·증정 쿠폰은 '1+1'·'증정'·'무료', 할인 쿠폰은 같은 할인율·금액 */
function benefitMatches(n, c) {
  const raw = `${n.title || ''} ${n.summary || ''} ${n.discount_label || ''}`.normalize('NFKC');
  if (c.discount_type === 'free_item') return /1\s*\+\s*1|증정|무료|하나\s*더|두\s*배/.test(raw);
  const text = plainKey(raw);
  const nums = [];
  if (Number(c.discount_rate) > 0) nums.push(`${Number(c.discount_rate)}%`);
  for (const v of [c.discount_value, c.coupon_price]) if (Number(v) >= 100) nums.push(`${Number(v)}원`);
  const money = text.replace(/(\d+)만(?=원)/g, (_, x) => String(x * 10000)).replace(/(\d+)천(?=원)/g, (_, x) => String(x * 1000));
  return nums.some((x) => money.includes(x));
}
function couponPhotoFor(c, today) {
  const p = couponPhoto(c, today);
  return p && p.kind !== 'representative' ? p : couponEventPhoto(c) || p;
}
function couponVisual(c, title = '') {
  const p = c ? couponPhotoFor(c) : null;
  if (p) { const v = asVisual(p); if (v) return { ...v, parts: p.kind === 'parts' ? p.parts : null, alt: `${c.brand} ${p.name}${p.label ? ` ${p.label}` : ''}`, label: p.label || '' }; }
  return asVisual(brandPhoto(c?.brand || '', c?.menu || title, []));
}
function visualImg(v, i) {
  if (!v) return '';
  if (v.parts) return `${partsImgs(v.parts, i >= 3)}${v.label ? `<span class="notice-image-label">${esc(v.label)}</span>` : ''}`;
  const fb = v.fallback ? ` data-fb="${esc(v.fallback.src)}" data-fb-label="${esc(v.fallback.label)}" data-fb-alt="${esc(v.fallback.alt)}"` : '';
  return `<img class="ph${v.contain ? ' official-contain' : ''}" src="${esc(v.src)}" alt="${esc(v.alt)}" loading="${i >= 3 ? 'lazy' : 'eager'}" decoding="async" referrerpolicy="no-referrer"${fb}>${v.label ? `<span class="notice-image-label">${esc(v.label)}</span>` : ''}`;
}
/** 공지의 확인된 행사 기간 한 줄 (끝나는 날이 가까우면 D-n을 함께) */
function noticePeriod(n, today = todayKST()) {
  const d = daysLeft(n.end_date, today);
  if (n.start_date && n.start_date > today) return { text: n.start_date === n.end_date ? `${md(n.start_date)} 하루` : `${md(n.start_date)} 시작`, due: false };
  if (d === 0) return { text: '오늘 마감', due: true };
  if (d !== null && d <= 3) return { text: `D-${d} · ${md(n.end_date)}까지`, due: true };
  if (d !== null) return { text: `${md(n.end_date)}까지`, due: false };
  return { text: '', due: false };
}
// 11/22 점검표 2: 브랜드 이름이 바로 위에 따로 보이는 곳에서는 제목 앞의 같은 이름을 뺀다
// ('도미노피자 / 도미노피자 1434 피자어택 50%' → '1434 피자어택 50%'). 남는 말이 두 글자 미만이면 그대로.
function dropBrand(title, brand) {
  const t = String(title || '').trim();
  if (!brand || !t.startsWith(brand)) return t;
  const rest = t.slice(brand.length).replace(/^[\s·:|,~\-–—]+/, '').trim();
  return rest.length >= 2 ? rest : t;
}
function hotCard(h, i) {
  const why = h.reason === 'NEW' ? '새 혜택' : h.reason || '';
  const whyCls = /마감|D-/.test(why) ? '' : h.reason === 'NEW' ? ' n' : ' d';
  const title = h.kind === 'coupon' ? h.title.replace(h.brand, '').trim() || h.title : dropBrand(h.title, h.brand);
  const lbl = h.kind === 'news' ? '' : h.label || '';
  const hc = h.kind === 'coupon' ? state.coupons.find(c => c.id === h.id) : null;
  const tone = hc ? stubParts(hc).tone : 'sale';
  const size = /[0-9]원/.test(lbl) ? ' money-label' : lbl.length > 9 ? ' long-label' : lbl.length > 6 ? ' medium-label' : '';
  if (h.kind === 'news') {
    const n = state.news.find(n => n.id === h.id) || h;
    const v = noticeVisual(n);
    const source = noticeSource(n);
    const target = noticeLinkTarget(source);
    // 공지 카드: 공지 이미지 · 제목 · 확인된 행사 기간만. 할인 숫자·1+1·혜택 배지는 붙이지 않는다.
    // 마감 정보는 아래 기간 줄에 한 번만 (위 배지는 새 혜택·요일 한정·시작 예정만)
    const badge = /^(오늘 마감|D-\d+|\d+\/\d+까지|\d+\/\d+ 시작)$/.test(h.reason || '') ? '' : why;
    const p = noticePeriod(n);
    return `<article class="hcard hot-notice${v ? ' has-ph' : ' noph'}" data-hot="news:${esc(h.id)}">
      <button class="hot-open" type="button" aria-label="${esc(`${i + 1}번째 ${state.brand ? '행사' : '핫딜'}: ${h.brand} ${title}${p.text ? ` · ${p.text}` : ''} · 공지 상세 보기`)}">
        <span class="hot-visual">${noticePreview(n)}${visualImg(v, i)}</span>
        <span class="hot-copy"><span class="top"><span class="br">${esc(h.brand)}</span>${badge ? `<span class="why${whyCls}">${esc(badge)}</span>` : ''}</span><span class="tt">${esc(title)}</span><span class="hot-meta">${p.text ? `<span class="period${p.due ? ' due' : ''}">${ICON.cal}${esc(p.text)}</span>` : ''}<span class="kind">상세 보기 ›</span></span></span>
      </button>
      ${source ? `<a class="hot-source" href="${esc(source)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(target.kind === 'detail' ? `${h.brand} 공식 행사 글 보기 (새 탭)` : `${h.brand} 소식이 실린 ${target.label} 보기 (새 탭)`)}" data-link-kind="${target.kind}"><span class="source-host">${esc(host(source))}</span><span>${esc(target.label)} ↗</span></a>` : '<span class="hot-source source-unavailable">원문 주소 확인 중</span>'}
    </article>`;
  }
  const v = h.kind === 'coupon' ? couponVisual(hc || { brand: h.brand, menu: title }) : couponVisual({ brand: h.brand, menu: h.title });
  if (h.asEvent) {
    const p = noticePeriod(h);
    return `<article class="hcard hot-notice${v ? ' has-ph' : ' noph'}" data-hot="coupon:${esc(h.id)}">
      <button class="hot-open" type="button" aria-label="${esc(`${i + 1}번째 행사: ${h.brand} ${title}${p.text ? ` · ${p.text}` : ''} · 혜택 상세 보기`)}">
        <span class="hot-visual">${visualImg(v ? { ...v, alt: v.alt || title } : null, i)}</span>
        <span class="hot-copy"><span class="top"><span class="br">${esc(h.brand)}</span></span><span class="tt">${esc(title)}</span><span class="hot-meta">${p.text ? `<span class="period${p.due ? ' due' : ''}">${ICON.cal}${esc(p.text)}</span>` : ''}<span class="kind">상세 보기 ›</span></span></span>
      </button>
      ${h.post ? `<a class="hot-source" href="${esc(h.post)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(`${h.brand} 공식 행사 글 보기 (새 탭)`)}" data-link-kind="detail"><span class="source-host">${esc(host(h.post))}</span><span>공식 행사 글 ↗</span></a>` : ''}
    </article>`;
  }
  return `<button class="hcard${v ? ' has-ph' : ' noph'}" data-hot="${esc(h.kind)}:${esc(h.id)}" aria-label="${esc(`${i + 1}번째 ${state.brand ? '행사' : '핫딜'}: ${h.brand} ${title} ${lbl}`)}">
    <span class="hot-visual">${noticePreview(h)}${visualImg(v ? { ...v, alt: v.alt || title } : null, i)}</span>
    <span class="hot-copy"><span class="top"><span class="br">${esc(h.brand)}</span>${why ? `<span class="why${whyCls}">${esc(why)}</span>` : ''}</span>
    <span class="tt">${esc(title)}</span><span class="hot-meta">${lbl ? `<span class="lbl tone-${tone}${size}">${esc(lbl)}</span>` : ''}<span class="kind">상세 보기 ›</span></span></span>
  </button>`;
}
/** 기간 근거 (11/10 기간 팩트체크): 공식 원문 | 공식 공지 이미지 | 언론 보도 — 주소는 https 기사만 */
function periodFact(n) {
  if (!n.period_source || !n.start_date || !n.end_date) return null;
  const refs = String(n.period_refs || '').split('\n').map((l) => l.split('|')).filter((p) => p.length >= 2 && /^https:\/\//.test(p[1]))
    .map(([outlet, url, published = '']) => ({ outlet: outlet || host(url), url, published: /^\d{4}-\d{2}-\d{2}$/.test(published) ? published : '' })).slice(0, 3);
  if (n.period_source === '언론 보도') return { note: `(언론 보도 ${refs.length}건 기준 · 공식 공지에서 다시 확인하세요)`, refs };
  if (n.period_source === '공식 공지 이미지') return { note: '(공식 공지 이미지 기준)', refs: [] };
  if (n.period_source === '공식 원문') return { note: '(공식 공지 기준)', refs: [] };
  return null;
}
const kstDate = (iso) => (iso && Number.isFinite(Date.parse(iso)) ? todayKST(new Date(iso)) : null);
function renderHot() {
  if (state.view === 'onlineDeals') { $('#hot').hidden = true; return; }
  // 오래됐거나 확인 시각을 알 수 없는 출처는 '오늘의' 핫딜로 추천하지 않는다.
  const fresh = (x) => verificationStatus(x.checked_at) === 'fresh';
  const managedLinks = new Set(state.appCoupons.map(c => c.official_link));
  const base = pickHeadlines(state.coupons.filter(x => fresh(x) && brandMatch(x) && !state.appCouponRefs.includes('coupon:' + x.id) && !managedLinks.has(x.official_link)), state.news.filter(x => fresh(x) && brandMatch(x) && !state.appCouponRefs.includes('news:' + x.id) && !managedLinks.has(x.official_link)), { today: todayKST(), profile: profileObj(), limit: 8 });
  const appHeads = state.appCoupons.filter(c => acHotEligible(c) && brandMatch(c)).map(c => ({
    id: c.id, kind: 'app_coupon', brand: c.brand, title: c.product_name, label: acBenefit(c), reason: acAudience(c),
    category: ['버거킹', '맥도날드', '쉐이크쉑'].includes(c.brand) ? '햄버거' : '디저트',
    usable: c.audience_type === 'all_members',
    // 11/10 핫딜 순서(임박 → 진행 중·공지 최신 → 시작 전 → 상시)에 맞춰 발급 기간을 날짜로. 매달 반복되는 쿠폰은 상시
    start_date: kstDate(c.issue_start), end_date: kstDate(c.issue_end), first_seen: c.issue_start || c.updated_at || c.checked_at || '', weekly: !!c.recurring,
  }));
  const hideHot = state.q || state.view === 'appCoupons' || (state.view === 'brands' && !state.brand);
  // 브랜드 화면 (11/21 버거킹 앱 참고): 넘기는 핫딜 대신 '진행 중인 행사'를 배너로 세로로 모두. 쿠폰 추천은 아래 목록에 이미 있다.
  const stack = !hideHot && !!state.brand;
  const hot = hideHot || stack ? [] : orderHeadlines([...base, ...appHeads], { today: todayKST(), limit: 8 });
  const allNotices = hideHot || stack ? [] : liveNotices();
  // 11/16 대표 요청: "8개만 보이게 하지 말고 슬라이드하면 다 볼 수 있게" — 고른 8장 뒤에 나머지 공지를 같은 순서 기준으로 모두 잇는다.
  // 11/21 대표 요청: "공지 전체 보기 말고 핫딜 전체 보기로, 전체 보기할 때 타일식으로" — 넘기는 줄의 모든 핫딜을 같은 순서로 타일에 펼치고,
  // 펼친 동안에는 넘기는 줄을 숨긴다(같은 카드가 두 번 보이지 않게).
  const shown = new Set(hot.filter(h => h.kind === 'news').map(h => h.id));
  const rail = stack ? [...brandEvents(), ...appHeads] : [...hot, ...allNotices.filter(n => !shown.has(n.id))];
  state.hot = rail;
  const sec = $('#hot');
  sec.classList.toggle('stack', stack);
  sec.setAttribute('aria-label', stack ? `${state.brand} 진행 중인 행사` : '오늘의 핫딜');
  sec.querySelector('.sec-h h2').textContent = stack ? '진행 중인 행사' : '오늘의 핫딜';
  sec.querySelector('.sec-h small').textContent = stack ? '공식 행사 글에서 확인한 기간' : '놓치기 아쉬운 공식 소식';
  sec.hidden = !rail.length;
  const allButton = $('#showAllNotices');
  const canExpand = !stack && rail.length > 1;
  const expanded = canExpand && state.hotExpanded;
  allButton.hidden = !canExpand;
  allButton.textContent = expanded ? '핫딜 접기' : `핫딜 전체 보기 (${rail.length})`;
  allButton.setAttribute('aria-expanded', String(expanded));
  sec.classList.toggle('tiles', expanded);
  // 펼친 동안 '핫딜 접기'는 제목 줄 오른쪽에(타일 위에 빈 줄이 생기지 않게), 접으면 넘기는 줄 아래 제자리로. 초점은 유지한다.
  const head = sec.querySelector('.sec-h');
  const hadFocus = document.activeElement === allButton;
  if (expanded && allButton.parentElement !== head) head.append(allButton);
  else if (!expanded && allButton.parentElement === head) $('#hotDots').after(allButton);
  if (hadFocus && document.activeElement !== allButton) allButton.focus({ preventScroll: true });
  $('#allHotNotices').hidden = !expanded;
  $('#hotRail').hidden = expanded;
  $('#hotDots').hidden = expanded;
  $('#hotCount').hidden = expanded;
  setHTML($('#allHotNotices'), expanded ? rail.map(hotCard).join('') : '');
  if (!rail.length) {
    setHTML($('#hotRail'), '');
    $('#hotDots').innerHTML = '';
    $('#hotCount').textContent = '';
    $('#railControls').hidden = true;
    return;
  }
  if (!setHTML($('#hotRail'), rail.map(hotCard).join(''))) return;
  $('#hotRail').scrollLeft = 0;
  updateRailControls();
  if (expanded) $('#railControls').hidden = true;
  if (stack) { $('#railControls').hidden = true; $('#hotDots').innerHTML = ''; $('#hotCount').textContent = ''; return; }
  // 점 표시는 12장까지만 (그보다 많으면 'n / N' 숫자만)
  $('#hotDots').innerHTML = rail.length > 1 && rail.length <= 12 ? rail.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('') : '';
  $('#hotCount').textContent = rail.length > 1 ? `1 / ${rail.length}` : '';
}

/**
 * 카드 셋째 줄 '언제까지' (11/21 외부 피드백: 얼마나 → 쓸 수 있는지 → 언제까지가 모든 카드에서 같은 자리에).
 * 날짜는 늘 보이고, 일주일 안이면 D-n을 붙인다. 끝나는 날을 모르면 비워 두지 않고 모른다고 쓴다.
 */
function dueChip(c, today) {
  if (c.start_date && c.start_date > today) return `<span class="chip soon">${ICON.cal}${md(c.start_date)}부터${c.end_date ? ` ${md(c.end_date)}까지` : ''}</span>`;
  const d = daysLeft(c.end_date, today);
  if (d === null) return `<span class="chip none">${ICON.cal}종료일 미정</span>`;
  if (d === 0) return `<span class="chip due today">${ICON.cal}오늘 종료</span>`;
  if (d > 7) return `<span class="chip">${ICON.cal}${md(c.end_date)}까지</span>`;
  return `<span class="chip${d <= 3 ? ' due' : ''}">${ICON.cal}${md(c.end_date)}까지<span class="dday">D-${d}</span></span>`;
}

const upTo = (c) => /^최대/.test(c.program_note || '');
// 11/22 정확도 점검: 피자헛 '주말 1+1'이 메뉴 'M SIZE + M SIZE'로만 적혀 '46400원 결제 시 함께 증정'(무엇을 주는지 없음)으로 보였다
// → 증정 혜택의 메뉴가 '+' 양쪽 모두 사이즈가 붙은 피자 두 판이면 1+1 (굿즈를 주는 '슈프림 + 피자헛 클리커'는 사이즈가 없어 그대로 증정)
const SIZE_MARK = /(?:^|[^A-Za-z])[SMLR]\s*(?:SIZE|사이즈)|(?:^|[^A-Za-z])[SML]\s*$/i;
const isOnePlusOne = (c) => /1\s*\+\s*1/.test(`${c.menu} ${c.conditions || ''}`)
  || (c.discount_type === 'free_item' && (c.category === '피자' || /피자/.test(c.menu || '')) && (() => { const parts = String(c.menu || '').split('+'); return parts.length === 2 && parts.every((x) => SIZE_MARK.test(x.replace(/[()]/g, ' ').trim())); })());
// 쿠폰 사진 종류 표시 (정확한 상품 사진은 표시 없음)
const PHOTO_LABEL = { campaign: '공식 행사', related: '관련 상품', representative: '대표 메뉴', parts: '구성 상품' };
/** 두 가지 상품·세트: 함께 나온 사진이 없을 때 각 상품의 공식 사진을 나란히 */
function partsImgs(parts, lazy) {
  return `<span class="ph-parts n${parts.length}">${parts.map((p) => `<img class="ph" src="${esc(safeImg(p.url))}" alt="${lazy ? '' : esc(p.name)}" loading="${lazy ? 'lazy' : 'eager'}" decoding="async" referrerpolicy="no-referrer">`).join('')}</span>`;
}
/** 티켓 왼쪽(절취선 앞) 큰 글자 */
function stubParts(c) {
  const up = upTo(c);
  if (c.discount_type === 'point_back') return { tone: 'pt', big: has(c.discount_rate) ? String(c.discount_rate) : moneyDigits(+c.discount_value), unit: has(c.discount_rate) ? '%' : '원', sub: `${up ? '최대 ' : ''}적립` };
  if (c.discount_type === 'free_item') return { tone: 'gift', big: isOnePlusOne(c) ? '1+1' : '증정', sub: c.discount_rate ? `${c.discount_rate}% 효과` : isOnePlusOne(c) ? '하나 더' : '함께 드려요' };
  if (c.discount_type === 'amount' && c.discount_value) return { tone: 'sale', big: moneyDigits(+c.discount_value), unit: '원', sub: up ? '최대 할인' : '할인' };
  if (has(c.discount_rate)) return { tone: 'sale', big: String(c.discount_rate), unit: '%', sub: up ? '최대 할인' : '할인' };
  if (has(c.coupon_price)) return { tone: 'plain', big: moneyDigits(+c.coupon_price), unit: '원', sub: '특가' };
  return { tone: 'plain', big: '혜택', sub: '앱에서 확인' };
}
/**
 * 티켓 오른쪽 가격 줄: 적용가가 있으면 가격이 가운데(정상가는 확인된 경우만 흐리게),
 * 없으면 혜택 종류를 분명하게 ("3000원 할인", "주문 금액 20% 할인", "결제 후 5% 적립").
 */
function priceLine(c) {
  const price = budgetPrice(c);
  if (price !== null && c.discount_type !== 'free_item') {
    const reg = Number(c.regular_price);
    return `<b>${money(price)}원</b>${Number.isFinite(reg) && reg > price && c.discount_type !== 'point_back' ? `<s>${money(reg)}원</s>` : ''}`;
  }
  const up = upTo(c) ? '최대 ' : '';
  // 1+1·증정: 확인된 구성 가격이 있으면 그 가격을 내고 받는 혜택으로 (개당 가격으로 나누지 않음)
  if (c.discount_type === 'free_item') return `${price !== null ? `<b>${money(price)}원</b>` : ''}<span class="what">${price !== null ? '결제 시 ' : ''}${isOnePlusOne(c) ? '하나 더 (1+1)' : '함께 증정'}</span>`;
  if (c.discount_type === 'percent' && c.discount_rate) return `<span class="what">주문 금액 ${up}${esc(c.discount_rate)}% 할인</span>`;
  if (c.discount_type === 'amount' && c.discount_value) {
    const min = Number(c.min_order), v = Number(c.discount_value);
    // '21000원 이상 주문 시 4000원 할인' → '21000원 주문하면 17000원' (최소 주문 금액은 이 줄에 있으니 조건 줄에서는 뺀다)
    if (!up && min > v) return `<span class="what">${money(min)}원 주문하면</span><b>${money(min - v)}원</b>`;
    return `<span class="what">${up}${money(v)}원 할인</span>`;
  }
  if (c.discount_type === 'point_back' && c.discount_value) return `<span class="what">결제 후 ${up}${has(c.discount_rate) ? `${esc(c.discount_rate)}%` : `${money(c.discount_value)}원`} 적립</span>`;
  return '<span class="what">공식 페이지에서 혜택 확인</span>';
}

const AUD = { 신규회원: '앱 신규가입 혜택', 멤버십: '멤버십 회원', 개인: '받은 사람만 (개인 쿠폰)' };
const progLabel = (p) => PROGRAM_LABEL[p] || p;

/**
 * 접힌 카드에서도 보이는 핵심 조건 한 줄: 내 혜택/필요한 멤버십·결제수단 → 대상(신규가입·회원) → 앱 전용 → 주문 방법 → 최소 주문.
 * 긴 유의사항·제외 매장은 펼친 상세에 둔다. 확인 시각·'새로 생긴' 같은 상태 문구는 붙이지 않는다.
 */
const minInPrice = (c) => c.discount_type === 'amount' && !upTo(c) && budgetPrice(c) === null && Number(c.min_order) > Number(c.discount_value) && Number(c.discount_value) > 0;
/** 필요한 프로그램 이름: 통신사 멤버십은 '…회원', 페이·포인트는 '…결제'처럼 무엇을 해야 하는지로 */
function needLabel(progs) {
  if (progs.length > 2) return progs.every((p) => TELECOMS.includes(p)) ? '통신사 멤버십 회원' : progs.map(progLabel).slice(0, 2).join(' · ') + ' 외';
  const pay = progs.every((p) => PAY_PROGRAMS.includes(p));
  return progs.map(progLabel).join(' · ') + (pay ? ' 결제' : ' 회원');
}
function conditionLine(c) {
  const mine = profileObj() ? myPrograms(c, profileObj()) : [];
  const progs = c.programs || [];
  const out = [];
  // 첫 마디 = 쓸 수 있는지: 내 혜택 / 필요한 멤버십·결제 / 신규가입·받은 사람만 / 누구나
  if (mine.length) out.push(`<span class="c-mine">내 ${esc(mine.map((p) => (TELECOMS.includes(p) ? p : progLabel(p))).join('·'))} 혜택</span>`);
  else if (progs.length) out.push(`<span class="c-prog">${esc(needLabel(progs))}</span>`);
  if (c.audience === '신규회원' || c.audience === '개인' || (c.audience === '멤버십' && !progs.length)) out.push(`<span class="c-aud">${esc(AUD[c.audience])}</span>`);
  if (!out.length) out.push('<span class="c-all">누구나</span>');
  if (c.app_only) out.push('<span>앱 전용</span>');
  // 주문 방법이 하나뿐일 때만 제한 조건으로 (여러 개면 브랜드 옆에 작게)
  const ch = c.channels || [];
  if (ch.length === 1) out.push(`<span>${esc(ch[0])} 전용</span>`);
  if (Number(c.min_order) > 0 && !minInPrice(c)) out.push(`<span>${money(c.min_order)}원 이상 주문</span>`);
  return out.join('');
}

/**
 * 혜택을 읽은 공식 행사 글 (11/21 버거킹 /event/detail/1793): 출처 첫 주소가 공식 링크와 같은 사이트의 다른 글이면 그 글.
 * 행사 목록·게시판 첫 화면이 아니라 그 행사 글로 바로 보낸다. 제휴(통신사·페이) 페이지는 그대로 둔다.
 */
function postUrl(c) {
  const first = safeUrl(c.source_url), off = safeUrl(c.official_link);
  if (!first || !off || first === off || host(first) !== host(off)) return '';
  return LINK_LABELS.some(([re]) => re.test(first)) ? '' : first;
}
function ctaLabel(c) {
  const hit = LINK_LABELS.find(([re]) => re.test(safeUrl(c.official_link)));
  // 짧게: '11/26까지 D-5' 옆에 한 줄로 들어가도록 (줄바꿈되면 카드마다 높이·순서가 달라 보인다)
  if (hit) return hit[1];
  return postUrl(c) ? '공식 행사 보기' : '공식 페이지';
}

/** 쓰는 법: 페이지에 적힌 방법이 있으면 그것, 없으면 조건으로 안내 문장을 만든다 */
function howTo(c) {
  const steps = [];
  if (c.how_to_use) steps.push(c.how_to_use);
  const progs = c.programs || [];
  const tel = progs.filter((p) => TELECOMS.includes(p));
  if (!c.how_to_use) {
    if (tel.length) steps.push(`${tel.map(progLabel).join(' 또는 ')} 앱에서 바코드·쿠폰을 준비해요`);
    if (progs.includes('해피포인트')) steps.push('계산할 때 해피포인트 앱 바코드를 보여줘요');
    ['네이버페이', '카카오페이', '토스페이'].filter((p) => progs.includes(p)).forEach((p) => steps.push(`${p}로 결제해요`));
    if (c.audience === '신규회원') steps.push(`${c.brand} 앱에서 신규 회원 혜택과 적용 조건을 확인해요`);
    else if (c.app_only && !progs.length) steps.push(`${c.brand} 앱의 행사 안내에서 적용 방법을 확인해요`);
  }
  // 주문 방법(배달·포장…)은 위 '주문' 칸에 있으니 되풀이하지 않는다
  return steps;
}

function nutritionBlock(c) {
  if (!state.nutrition) return state.nutritionLoading ? '<section><h4>영양성분</h4><p class="src">불러오는 중…</p></section>' : '';
  const m = matchNutrition(c, state.nutrition.items);
  if (!m) return '';
  const it = m.item;
  const cell = (v, unit, label) => (has(v) ? `<div><b>${won(v)}<small class="nutrition-unit">${unit}</small></b><span>${label}</span></div>` : '');
  const sp = sodiumPercent(it.sodium_mg);
  const basis = [
    m.set ? `세트 중 ${esc(it.name)} 기준 (음료·사이드 제외)` : `${esc(it.name)}${m.basis === 'exact' ? '' : ' 기준'}`,
    it.serving ? esc(String(it.serving).replace(' 기준', '')) : '',
  ].filter(Boolean).join(' · ');
  return `<section><h4>영양성분</h4>
    <div class="nut">${cell(it.kcal, 'kcal', '열량')}${cell(it.protein_g, 'g', '단백질')}${cell(it.sugar_g, 'g', '당류')}${cell(it.sodium_mg, 'mg', `나트륨${has(sp) ? ` ${sp}%` : ''}`)}</div>
    <p class="nut-basis">${basis} · ${esc(it.source || '식약처 공공데이터')}</p></section>`;
}

/** 펼친 상세 '혜택' 칸: 혜택 + 최소 주문 + 한도 (목록 카드의 첫 줄을 말로 풀어 쓴 것) */
function benefitText(c) {
  const price = budgetPrice(c);
  const reg = Number(c.regular_price);
  const up = upTo(c) ? '최대 ' : '';
  let what;
  if (c.discount_type === 'free_item') what = `${price !== null ? `${money(price)}원 결제 시 ` : ''}${isOnePlusOne(c) ? '하나 더 (1+1)' : '함께 증정'}`;
  else if (price !== null) what = `${money(price)}원${Number.isFinite(reg) && reg > price && c.discount_type !== 'point_back' ? ` (정상가 ${money(reg)}원)` : ''}`;
  else if (c.discount_type === 'percent' && c.discount_rate) what = `주문 금액 ${up}${c.discount_rate}% 할인`;
  else if (c.discount_type === 'amount' && c.discount_value) what = `${up}${money(c.discount_value)}원 할인`;
  else if (c.discount_type === 'point_back' && c.discount_value) what = `결제 후 ${up}${has(c.discount_rate) ? `${c.discount_rate}%` : `${money(c.discount_value)}원`} 적립`;
  else what = '공식 페이지에서 혜택 확인';
  const cap = c.max_discount ? (c.discount_type === 'point_back' ? `최대 ${moneyDigits(c.max_discount)}P 적립` : `최대 ${moneyDigits(c.max_discount)}원 할인`) : '';
  const min = Number(c.min_order) > 0 ? `${money(c.min_order)}원 이상 주문 시` : '';
  const note = !(c.programs || []).length && c.program_note && !/^최대/.test(c.program_note) ? c.program_note : (upTo(c) && !cap ? c.program_note : '');
  return { line: [min, what].filter(Boolean).join(' '), extra: [cap, note].filter(Boolean).join(' · '),
    pay: minInPrice(c) ? `${money(c.min_order)}원 주문하면 ${money(Number(c.min_order) - Number(c.discount_value))}원을 내요` : '' };
}
/**
 * 원문 조건 글에서 이미 위 칸(혜택·대상·주문·기간)에 나온 말은 뺀다
 * (11/21: '21000원 이상 주문 · 21,000원 이상 주문 시'처럼 같은 말이 두 번 보이던 것)
 */
function extraConditions(c) {
  const digits = (t) => String(t).replace(/(\d),(?=\d{3})/g, '$1');
  const min = Number(c.min_order) > 0 ? String(Number(c.min_order)) : '';
  const seen = new Set();
  return String(c.conditions || '').split(/\s*(?:·|\n|;|,\s+)\s*/).map((t) => t.trim()).filter((t) => {
    if (!t) return false;
    const d = digits(t);
    if (min && d.includes(min) && /이상|주문/.test(t) && d.replace(new RegExp(`${min}\\s*원?\\s*이상\\s*(주문|결제|구매)?\\s*(시|때)?\\s*(적용|가능)?`), '').replace(/[\s,.()]/g, '').length < 4) return false;
    if (/^(앱|APP)\s*전용$|^(배달|포장|매장|픽업|딜리버리)\s*전용$/i.test(t)) return false;
    if (c.stackable === 'no' && /중복[\s가-힣/]{0,12}(불가|안\s*돼|안\s*됨|할\s*수\s*없)/.test(t) && t.length < 32) return false;
    const k = t.replace(/\s+/g, '');
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).join(' · ');
}

function detailHtml(c, today) {
  const photo = couponPhotoFor(c, today);
  const progs = c.programs || [];
  const d = daysLeft(c.end_date, today);
  const period = c.end_date
    ? `${c.start_date ? md(c.start_date) + ' ~ ' : ''}${md(c.end_date)}까지 (${d === 0 ? '오늘 끝나요' : d + '일 남음'})`
    : `${c.start_date ? md(c.start_date) + '부터 · ' : ''}종료일 정보 없음 · 공식 페이지에서 확인해요`;
  const need = progs.length ? `${needLabel(progs)}${c.program_note && !/^최대/.test(c.program_note) ? ` (${c.program_note})` : ''}`
    : c.audience === '전체' ? (c.app_only ? `누구나 (${c.brand} 앱 회원)` : '누구나') : AUD[c.audience];
  const ch = c.channels || [];
  const how = [c.app_only ? `${c.brand} 앱 주문` : '', ch.length ? `${ch.join(' · ')}${ch.length === 1 ? '만' : ''}` : ''].filter(Boolean).join(' · ');
  const b = benefitText(c);
  const extra = extraConditions(c);
  const src = safeUrl(c.source_url);
  const post = postUrl(c);
  const steps = howTo(c);
  const saved = state.saved.has(c.id);
  // 11/22 상세 흐름 통일: 공지 상세처럼 맨 아래에 공식 페이지 큰 버튼 → 그 아래 찜·공유·제보 (펼쳐 읽은 뒤 바로 공식 페이지로)
  const link = post || safeUrl(c.official_link) || src;
  const hit = LINK_LABELS.find(([re]) => re.test(safeUrl(c.official_link)));
  const go = hit ? `${hit[1]}에서 확인` : post ? '공식 행사 보기' : '공식 페이지 보기';
  // 사진은 행사 포스터·구성 상품만 크게 (브랜드 대표 메뉴 사진은 '전 메뉴' 할인과 상관없어 펼친 상세에서는 뺀다)
  return `
    ${photo?.kind === 'parts' ? `<figure class="coupon-artwork parts">${photo.parts.map((p) => `<span><img src="${esc(safeImg(p.url))}" alt="${esc(`${c.brand} ${p.name}`)}" loading="lazy" referrerpolicy="no-referrer"><small>${esc(p.name)}</small></span>`).join('')}<figcaption>구성 상품 이미지 (각 상품의 공식 메뉴 사진) · <a href="${esc(photo.source)}" target="_blank" rel="noopener noreferrer">공식 메뉴 ↗</a></figcaption></figure>` : ''}
    ${photo && (photo.kind === 'campaign' || photo.kind === 'related') ? `<figure class="coupon-artwork"><img src="${esc(photo.url)}" alt="${esc(`${c.brand} ${photo.name} ${photo.label}`)}" loading="lazy" referrerpolicy="no-referrer"><figcaption>${esc(photo.label)} · <a href="${esc(photo.source)}" target="_blank" rel="noopener noreferrer">공식 출처 ↗</a>${photo.kind === 'campaign' ? ` · <a href="${esc(photo.detailUrl)}" target="_blank" rel="noopener noreferrer">포스터 원본 ↗</a>` : ''}</figcaption></figure>` : ''}
    <section><h4>꼭 확인할 조건</h4><dl>
      ${String(c.menu || '').length > 16 ? `<dt>메뉴</dt><dd>${esc(c.menu)}</dd>` : ''}
      <dt>혜택</dt><dd>${esc(b.line)}${b.extra ? ` <span class="dd-sub">${esc(b.extra)}</span>` : ''}${b.pay ? `<span class="dd-pay">${esc(b.pay)}</span>` : ''}</dd>
      <dt>대상</dt><dd>${esc(need)}</dd>
      ${how ? `<dt>주문</dt><dd>${esc(how)}</dd>` : ''}
      <dt>기간</dt><dd>${esc(period)}</dd>
      ${c.stackable === 'no' ? '<dt>중복</dt><dd class="warn-line">다른 쿠폰·할인과 같이 못 써요</dd>' : c.stackable === 'yes' ? '<dt>중복</dt><dd>다른 할인과 같이 쓸 수 있어요</dd>' : ''}
      ${extra ? `<dt>유의</dt><dd>${esc(extra)}</dd>` : ''}
    </dl></section>
    ${steps.length ? `<section><h4>이렇게 쓰세요</h4><ol class="howto">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>` : ''}
    <div data-nut="${esc(c.id)}">${nutritionBlock(c)}</div>
    ${src ? `<section><p class="src">출처 <a href="${esc(src)}" target="_blank" rel="noopener">${esc(host(src))} ${post ? '공식 행사 글' : '공식 페이지'}</a> · ${fmtChecked(c.checked_at) ? `${esc(fmtChecked(c.checked_at))} 확인` : '확인 시각 정보 없음'}${photo && photo.kind !== 'representative' ? ` · <a href="${esc(photo.source)}" target="_blank" rel="noopener">${photo.kind === 'product' ? '공식 상품 사진' : photo.label} 출처</a>` : ''}</p></section>` : ''}
    ${link ? `<a class="btn primary detail-cta" href="${esc(link)}" target="_blank" rel="noopener" data-click="${esc(c.id)}">${esc(go)}<span class="sr"> (새 탭)</span>${ICON.ext}</a>` : ''}
    <div class="acts">
      <button class="act-btn" data-save="${esc(c.id)}" aria-pressed="${saved}">${ICON.heart}${saved ? '찜함' : '찜'}</button>
      <button class="act-btn" data-share="${esc(c.id)}">${ICON.share}공유</button>
      <button class="act-btn" data-report="${esc(c.id)}">${ICON.flag}정보가 달라요</button>
    </div>`;
}

function card(c, today) {
  const open = state.open.has(c.id);
  const link = postUrl(c) || safeUrl(c.official_link) || safeUrl(c.source_url);
  const conds = conditionLine(c);
  const st = stubParts(c);
  const photo = couponPhotoFor(c, today);
  const img = photo?.url || '';
  // 표시할 글자와 단위를 분리해 HTML을 제거하는 정규식 없이 길이를 계산한다.
  const bigLen = st.big.length + (st.unit || '').length;
  // 적용가가 있는 상품은 오른쪽 가격이 중심 → 왼쪽 할인율은 한 단계 작게 (같은 강도로 겹쳐 강조하지 않음)
  const quiet = st.unit === '%' && budgetPrice(c) !== null && c.discount_type !== 'free_item';
  const bigClass = st.unit === '원' || quiet ? '' : bigLen > 6 ? ' long-label' : bigLen > 4 ? ' medium-label' : '';
  // 정보 순서(모든 카드 같은 자리): 브랜드·메뉴 → 얼마나(가격·혜택) → 쓸 수 있는지(누가·앱·주문 방법·최소 주문) → 언제까지 → 공식 행사.
  // 펼치기는 '상세 보기' 버튼(카드 빈 곳을 눌러도 열림)
  return `
  <article class="card" data-id="${esc(c.id)}" id="card-${esc(c.id)}">
    <div class="tk"><div class="ticket">
      <div class="stub ${st.tone}${img ? ' has-ph' : ''}${photo?.kind === 'campaign' ? ' campaign-photo' : ''}" aria-hidden="true">
        ${img ? (photo.kind === 'parts' ? partsImgs(photo.parts, true) : `<img class="ph" src="${esc(img)}" alt="" width="80" height="62" loading="lazy" decoding="async" referrerpolicy="no-referrer">`) : ''}
        ${photo?.label ? `<span class="coupon-image-label">${PHOTO_LABEL[photo.kind] || ''}</span>` : ''}
        <span class="cat-art">${ART[c.category] || ''}</span>
        <div class="lbl-w"><div class="big${st.unit === '원' ? ' money' : ''}${quiet ? ' quiet' : ''}${bigClass}">${esc(st.big)}${st.unit ? `<small>${esc(st.unit)}</small>` : ''}</div><div class="sub">${esc(st.sub)}</div></div>
      </div>
      <div class="body">
        <div class="who"><span class="bn"><button class="brand-link" data-brand-open="${esc(c.brand)}" aria-label="${esc(c.brand)} 브랜드 보기">${esc(c.brand)}</button>${(c.channels || []).length > 1 ? `<span class="chn"> · ${esc(c.channels.join(' · '))}</span>` : ''}</span>${logoUrl(c) ? `<img class="logo" src="${esc(logoUrl(c))}" alt="" width="22" height="22" loading="lazy" referrerpolicy="no-referrer" data-alt="${esc(logoAlt(c))}">` : ''}<button type="button" class="more" data-toggle="${esc(c.id)}" aria-expanded="${open}" aria-controls="dt-${esc(c.id)}">${open ? '상세 닫기' : '상세 보기'}${ICON.down}</button></div>
        <h3 class="menu"><span class="sr">${esc(c.brand)} </span>${esc(c.menu)}</h3>
        <div class="price">${priceLine(c)}</div>
        <p class="conds">${conds}</p>
        <div class="foot">
          ${dueChip(c, today)}
          ${link ? `<a class="cta" href="${esc(link)}" target="_blank" rel="noopener" data-click="${esc(c.id)}">${esc(ctaLabel(c))}<span class="sr"> (새 탭)</span>${ICON.ext}</a>` : ''}
        </div>
      </div>
    </div></div>
    <div class="detail" id="dt-${esc(c.id)}" ${open ? '' : 'hidden'}>${open ? detailHtml(c, today) : ''}</div>
  </article>`;
}

// ---------- 목록 ----------
// 통신사·곧 마감은 아이콘(아래 줄)으로 옮김
const QUICK = [
  { key: 'mine', label: '내가 쓸 수 있는' },
  { key: 'fresh', label: '새로 생긴' },   // 지난 방문 이후 (첫 방문이면 오늘)
  { key: 'saved', label: '찜' },
];
function baseFilters() {
  return { category: state.category, kind: state.kind, menu: state.menu, ...state.filters, q: state.q };
}
/** 지금 조건에서 카테고리·혜택 종류만 바꿔 보면 몇 개인지 (아이콘 숫자용) */
function visibleWith(over) {
  const ctx = { today: todayKST(), profile: profileObj() || {}, since: visit.since };
  return state.coupons.filter((c) => brandMatch(c) && matchesFilters(c, { ...baseFilters(), ...quickFilters(), ...over }, ctx));
}
function quickFilters(q = state.quick) {
  return { mine: q.mine, fresh: q.fresh, ids: q.saved ? state.saved : null };
}
function visible(extra = quickFilters()) {
  const today = todayKST();
  const ctx = { today, profile: profileObj() || {}, since: visit.since };
  return state.coupons.filter((c) => brandMatch(c) && matchesFilters(c, { ...baseFilters(), ...extra }, ctx));
}

function renderQuick() {
  // 각 칩 옆 숫자 = 그 칩만 켰을 때 지금 화면에서 보일 개수
  setHTML($('#quick'), QUICK.map(({ key, label }) => {
    if (key === 'saved' && !state.saved.size && !state.quick.saved) return '';
    const n = visible({ ...quickFilters({ mine: false, fresh: false, saved: false }), ...quickFilters({ [key]: true }) }).length;
    if (!n && !state.quick[key] && key !== 'mine') return '';
    return `<button class="chip-btn" data-quick="${key}" aria-pressed="${!!state.quick[key]}">${label} <span class="n">${n}</span></button>`;
  }).join(''));
}

/**
 * '내 조건' 첫 설정 (11/22 로드맵 2번): 처음 온 사람이 홈에서 바로 2~3번 눌러 끝낸다 — 창을 띄우지 않고 이 줄 안에서.
 * ① 통신사(누르면 바로 다음) ② 자주 쓰는 결제(여러 개, 건너뛰기 가능) → 저장하고 '내가 쓸 수 있는' 목록으로.
 * 닫으면 7일 동안 다시 묻지 않는다. 이미 설정한 사람에게는 지금처럼 요약 + 변경.
 */
const ME_SNOOZE_DAYS = 7;
const meSnoozed = () => {
  const at = Date.parse(store.get('among_me_dismissed_at', '') || '');
  if (Number.isFinite(at)) return Date.now() - at < ME_SNOOZE_DAYS * 864e5;
  return false;
};
// 예전 '안내 닫기'(영구)를 받은 사람은 지금부터 7일로 바꿔 준다
if (store.get('among_me_dismissed', false) === true && !store.get('among_me_dismissed_at', '')) { store.set('among_me_dismissed_at', new Date().toISOString()); store.set('among_me_dismissed', false); }
const meFlow = { step: 'telecom', telecom: '', pays: [] };
const payOptions = () => [...document.querySelectorAll('#meSheet [data-me="pays"] [data-v]')].map((b) => [b.dataset.v, b.dataset.label || b.textContent.replace(/\s*\d+$/, '')]);
const mineCount = (p) => { const o = { programs: [p.telecom, ...(p.pays || [])].filter(Boolean), newMember: p.newMember !== false }; return state.coupons.filter((c) => usableBy(c, o)).length; };
function renderMeBar() {
  const bar = $('#meBar');
  const p = state.profile;
  bar.classList.remove('flow');
  if (p) {
    const items = [p.telecom ? `${p.telecom === 'LGU+' ? 'LG U+' : p.telecom} 멤버십` : '', ...(p.pays || [])].filter(Boolean);
    const n = state.coupons.length ? mineCount(p) : 0;
    setHTML(bar, `<span class="grow">${items.length ? `<b>${esc(items.join(' · '))}</b> 기준으로` : '조건 없는 쿠폰 기준으로'} 내가 쓸 수 있는 혜택${n ? ` <b>${n}개</b>` : ''}를 먼저 보여드려요</span><button class="act" data-open-me>변경</button>`);
    bar.hidden = false;
  } else if (!meSnoozed() && state.coupons.length && state.view === 'all' && !state.brand && !state.q) {
    // 11/22 점검표 3: 첫 방문 질문은 전체 혜택 첫 화면에서만 (브랜드 화면·검색 중에는 내용을 아래로 밀지 않게)
    bar.classList.add('flow');
    if (meFlow.step === 'telecom') {
      setHTML(bar, `<div class="me-q"><b>어느 통신사를 쓰세요?</b><small>통신사·페이 할인 중 내가 쓸 수 있는 것만 골라드려요 · 1/2</small></div>
        <button class="x" data-dismiss-me aria-label="7일 동안 묻지 않기">✕</button>
        <div class="me-opts" role="group" aria-label="통신사">${[['SKT', 'SKT'], ['KT', 'KT'], ['LGU+', 'LG U+'], ['', '알뜰폰·없음']].map(([v, l]) => `<button type="button" class="chip-btn" data-me-telecom="${esc(v)}">${esc(l)}</button>`).join('')}</div>`);
    } else {
      const opts = payOptions();
      setHTML(bar, `<div class="me-q"><b>자주 쓰는 결제·포인트는요?</b><small>여러 개 골라도 돼요 · 2/2</small></div>
        <button class="x" data-dismiss-me aria-label="7일 동안 묻지 않기">✕</button>
        <div class="me-opts pays" role="group" aria-label="결제·포인트">${opts.map(([v, l]) => `<button type="button" class="chip-btn" data-me-pay="${esc(v)}" aria-pressed="${meFlow.pays.includes(v)}">${esc(l)}</button>`).join('')}</div>
        <div class="me-go"><button type="button" class="ghost" data-me-back>이전</button><button type="button" class="act" data-me-done>${meFlow.pays.length ? '내 혜택 보기' : '없음 · 내 혜택 보기'}</button></div>`);
    }
    bar.hidden = false;
  } else bar.hidden = true;
  const picked = p ? [p.telecom === 'LGU+' ? 'LG U+' : p.telecom, ...(p.pays || [])].filter(Boolean) : [];
  $('#meLabel').textContent = p ? (picked.length ? picked.join('·') : '조건 없음') : '내 조건';
  $('#meBtn').classList.toggle('set', !!p);
}
function saveProfile(profile, how) {
  state.profile = profile; store.set('among_profile', profile);
  state.quick.mine = true; state.sort = 'best'; savePrefs(); render();
  track('filter', { value: `profile:${[profile.telecom || '없음', ...profile.pays].join(',')}${how ? `:${how}` : ''}` });
  const n = mineCount(profile);
  toast(n ? `내가 쓸 수 있는 혜택 ${n}개를 먼저 보여드려요.` : '내가 쓸 수 있는 혜택을 먼저 보여드려요.');
}

/**
 * 맨 위 안내 줄은 실제로 연결에 문제가 있을 때만 (11/21 대표: 빨간 안내 없애기).
 * '일부 혜택의 출처를 최근에 확인하지 못했어요'처럼 늘 떠 있던 안내는 없앴다 — 혜택마다 확인 시각은 펼친 상세의 출처 줄에 있다.
 * 색: 실패만 빨강(err), 저장본을 먼저 보여 주는 중·오래된 전체 확인 시각은 차분한 안내(sync).
 */
function renderFreshness() {
  let message = '', tone = 'sync';
  if (state.loadFailed) {
    message = state.coupons.length || state.news.length
      ? '연결이 불안정해 마지막으로 받은 혜택을 보여드려요. 결제 전 공식 페이지에서 확인해 주세요.'
      : state.view === 'all' ? '' : '혜택을 불러오지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.';
    tone = 'err';
  } else if (state.checkingNetwork) message = '저장된 혜택을 먼저 보여드려요. 최신 정보를 확인하고 있어요.';
  else if (!state.loading && state.view !== 'appCoupons' && state.meta.last_checked_at && verificationStatus(state.meta.last_checked_at) === 'stale') {
    // 수집이 이틀 넘게 멈춘 경우만 (일부 출처가 늦은 것은 알리지 않는다)
    message = '혜택을 확인한 지 이틀이 지났어요. 결제 전 공식 페이지를 확인해 주세요.';
  }
  const retry = state.loadFailed && (state.coupons.length || state.news.length) && !state.loading;
  const note = $('#errNote');
  note.classList.toggle('err', tone === 'err');
  note.classList.toggle('sync', tone !== 'err');
  setHTML(note, message ? `${esc(message)}${retry ? ' <button type="button" class="note-retry" data-retry>다시 시도</button>' : ''}` : '');
  note.hidden = !message;
}

/** 예산 버튼: 실제 필터(state.filters.maxPrice)를 그대로 보여 준다. 고른 버튼이 줄 밖에 있으면 줄 안에서만 넘겨 보이게 */
let shownBudget = null;
function renderBudget() {
  const v = budgetValue(state.filters.maxPrice);
  document.querySelectorAll('#budgetOpts [data-budget]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.budget === v)));
  $('#budgetNote').hidden = !v;
  if (shownBudget === v) return;
  shownBudget = v;
  const row = $('#budgetOpts');
  const on = row.querySelector('[aria-pressed="true"]');
  if (!on || row.scrollWidth <= row.clientWidth) return;
  if (on.offsetLeft < row.scrollLeft || on.offsetLeft + on.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = Math.max(0, on.offsetLeft - 28);
  row.classList.toggle('scrolled', row.scrollLeft > 2);
}
/** 메인 메뉴 / 사이드메뉴 전환. 숫자 = 지금 조건에서 그쪽으로 바꾸면 보일 개수. 사이드가 하나도 없으면(카페만 보는 중 등) 줄을 숨긴다 */
function renderMenuType() {
  const row = $('#menuType');
  const count = (menu) => visible({ ...quickFilters(), menu }).length;
  const n = { main: count('main'), side: count('side') };
  row.hidden = $('#budget').hidden || (state.menu === 'main' && !n.side);
  row.querySelectorAll('[data-menu]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.menu === state.menu));
    b.querySelector('.n').textContent = n[b.dataset.menu];
  });
}
function setMenu(v, from = 'tab') {
  const next = v === 'side' ? 'side' : 'main';
  if (next === state.menu) return;
  state.menu = next;
  state.open.clear(); savePrefs(); render();
  track('filter', { value: `menu:${next}${from === 'tab' ? '' : `:${from}`}` });
}
/** 목록 가까이의 짧은 조건 요약: '햄버거 · 5000원 이하 · 세트'. 제목에 이미 보이는 카테고리는 반복하지 않는다 */
function conditionSummary() {
  const f = state.filters;
  const titleShowsGrid = !state.q && !state.brand && state.view !== 'following';
  return [
    titleShowsGrid || state.category === '전체' ? '' : state.category,
    titleShowsGrid || !state.kind ? '' : KIND_LABEL[state.kind],
    titleShowsGrid || state.menu !== 'side' ? '' : '사이드메뉴',
    f.maxPrice ? budgetLabel(f.maxPrice) : '',
    f.itemType || '',
    f.channel || '',
    f.everyoneOnly ? '조건 없는 쿠폰만' : '',
  ].filter(Boolean);
}

const LIST_PAGE = 15;
const listKey = () => JSON.stringify([state.view, state.brand, state.q, state.category, state.kind, state.menu, state.sort, state.quick, state.filters, state.profile]);
function render() {
  renderViewNav();
  const onlineView = state.view === 'onlineDeals';
  $('#onlineDeals').hidden = !onlineView;
  $('.hero').hidden = state.view !== 'all';
  $('#introDetail').hidden = state.view !== 'all';
  const section = { all: 'list', onlineDeals: 'onlineDeals', appCoupons: 'appCoupons', brands: 'brandPanel', following: 'brandPanel' }[state.view];
  const skip = $('.skip-link');
  skip.href = '#' + section;
  skip.textContent = `${document.getElementById(section).getAttribute('aria-label')} 바로 가기`;
  for (const el of [$('#searchBtn'), $('#meBtn'), $('#refreshBtn'), $('#searchRow'), $('#lastChecked'), $('#couponFooterNotes')]) el.hidden = onlineView;
  $('#footerHint').textContent = onlineView ? '상품 가격과 구매 조건은 쿠팡에서 최종 확인하세요.' : '실제 혜택과 영양정보는 공식 앱·매장에서 최종 확인하세요.';
  $('#demoNote').hidden = onlineView || !DEMO;
  $('#syncNote').hidden = onlineView || !state.syncing;
  if (onlineView) {
    for (const el of [$('.intro'), $('#appCoupons'), $('#brandPanel'), $('#hot'), $('#grid'), $('.list-h'), $('#menuType'), $('#budget'), $('#budgetNote'), $('.tools'), $('#summary'), $('.list-meta'), $('#list'), $('#meBar'), $('#errNote')]) el.hidden = true;
    return;
  }
  for (const el of [$('#grid'), $('.list-h'), $('#budget'), $('.tools'), $('#summary'), $('.list-meta'), $('#list')]) el.hidden = false;
  const today = todayKST();
  renderFreshness();
  renderMeBar();
  renderBrands();
  renderGrid();
  renderHot();
  const appView = state.view === 'appCoupons';
  $('#appCoupons').hidden = !appView;
  $('.intro').hidden = appView;
  $('.intro').classList.toggle('sr', state.view === 'brands' || state.view === 'following');
  appCouponUI.update(state.appCoupons, { loading: state.loading, failed: state.loadFailed });
  if (appView) {
    for (const el of [$('#grid'), $('.list-h'), $('#menuType'), $('#budget'), $('#budgetNote'), $('.tools'), $('#summary'), $('.list-meta'), $('#list'), $('#meBar')]) el.hidden = true;
    return;
  }
  renderBudget();
  renderMenuType();
  $('#sortSel').value = state.sort;
  const f = state.filters;
  $('#filterBtn').dataset.on = String(!!(f.itemType || f.channel || f.everyoneOnly || f.maxPrice));

  const list = $('#list');
  list.setAttribute('aria-busy', String(state.loading));
  // 11/22 오류 화면 정리: 저장본도 없이 불러오기에 실패하면 쓸 수 없는 예산·분류·정렬은 숨기고 오류 안내와 '다시 시도'만 앞에 둔다
  const failedEmpty = state.loadFailed && !state.loading && !state.coupons.length;
  if (state.loading && !state.coupons.length) {
    setHTML(list, '<div class="skel" aria-hidden="true"><span class="sk-stub"></span><span class="sk-lines"><i></i><i></i><i></i><i></i></span></div>'.repeat(3));
    $('#summary').textContent = '';
    setHTML($('#quick'), '');
    return;
  }
  renderQuick();
  document.body.classList.toggle('searching', !!state.q);
  if (state.q) $('#listTitle').textContent = `‘${state.q}’ 검색 결과`;
  else if (state.brand) $('#listTitle').textContent = `${state.brand} 혜택`;
  else if (state.view === 'following') $('#listTitle').textContent = '구독 브랜드 혜택';
  const directory = state.view === 'brands' && !state.brand;
  for (const el of [$('#grid'), $('.list-h'), $('#budget'), $('.tools'), $('#summary'), $('.list-meta'), $('#list')]) el.hidden = directory || (state.view === 'following' && !state.following.size);
  if ($('#budget').hidden) { $('#budgetNote').hidden = true; $('#menuType').hidden = true; }
  if (state.brand && !state.q) $('#grid').hidden = true;
  if (failedEmpty) for (const el of [$('#grid'), $('#budget'), $('#budgetNote'), $('#menuType'), $('.tools'), $('#summary'), $('.list-meta')]) el.hidden = true;
  const shown = sortCoupons(visible(), state.sort, today, profileObj());
  const brands = new Set(shown.map((c) => c.brand)).size;
  const usable = profileObj() ? shown.filter((c) => usableBy(c, profileObj())).length : shown.filter(isOpenToEveryone).length;
  const conds = conditionSummary();
  $('#summary').textContent = shown.length
    ? `${conds.length ? `${conds.join(' · ')} · ` : ''}${shown.length}개 · 브랜드 ${brands}곳${profileObj() ? ` · 쓸 수 있는 ${usable}개` : ''}`
    : conds.length ? `${conds.join(' · ')} · 0개` : '';

  if (!shown.length) {
    const inCat = state.coupons.some((c) => state.category === '전체' || c.category === state.category);
    const anyQuick = Object.values(state.quick).some(Boolean);
    const popular = Object.entries(state.coupons.reduce((m, c) => { m[c.brand] = (m[c.brand] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([b]) => b);
    // 불러오기 실패(데이터 없음)와 '조건에 맞는 결과 없음'을 구분한다. 결과가 없다고 예산을 넘는 혜택을 섞지 않는다.
    // 다른 메뉴 종류(메인↔사이드)에는 같은 조건의 혜택이 있으면 그쪽으로 안내한다 (검색어 '콜라'로 메인 메뉴를 보고 있을 때 등)
    const other = state.menu === 'side' ? 'main' : 'side';
    const otherN = visible({ ...quickFilters(), menu: other }).length;
    const otherLabel = other === 'side' ? '사이드메뉴' : '메인 메뉴';
    setHTML(list, state.loadFailed && !state.coupons.length
      ? '<div class="empty" role="alert"><b>혜택을 불러오지 못했어요</b>인터넷 연결을 확인한 뒤 다시 시도해 주세요.<br><button class="chip-btn" data-retry>다시 시도</button></div>'
      : otherN
      ? `<div class="empty"><b>${state.menu === 'side' ? '사이드메뉴' : '메인 메뉴'}에는 맞는 혜택이 없어요</b>${otherLabel}에 ${otherN}개 있어요.<br><button class="chip-btn" data-menu-go="${other}">${otherLabel} 보기</button></div>`
      : state.filters.maxPrice
      ? `<div class="empty"><b>이 예산에 맞는 혜택이 없어요</b>예산을 풀면 다른 혜택을 볼 수 있어요.<br><button class="chip-btn" data-clear-budget>예산만 해제</button></div>`
      : state.q
      ? `<div class="empty"><b>‘${esc(state.q)}’에 맞는 혜택이 없어요</b>브랜드 이름이나 메뉴 이름으로 찾아보세요. 자주 찾는 브랜드:${popular.length ? `<div class="suggest">${popular.map((b) => `<button class="chip-btn" data-suggest="${esc(b)}">${esc(b)}</button>`).join('')}</div>` : ''}</div>`
      : inCat
      ? `<div class="empty"><b>조건에 맞는 혜택이 없어요</b>${anyQuick || state.kind ? '위 아이콘이나 빠른 필터를 꺼 보세요.' : '필터나 검색어를 바꿔 보세요.'}${anyQuick || state.kind ? '<br><button class="chip-btn" data-clear-quick>조건 모두 끄기</button>' : ''}</div>`
      : `<div class="empty"><b>${esc(state.category)} 혜택은 준비 중이에요</b>브랜드를 차례로 늘려가고 있어요.</div>`);
  } else {
    // 12/01 대표 "쿠폰이 너무 많으면 어느 정도만 보이고 더보기 — 화면에 전체가 나와 스크롤이 너무 길다":
    // 처음엔 LIST_PAGE개만, '혜택 더 보기'로 LIST_PAGE개씩. 보는 조건(탭·브랜드·검색·분류·필터·정렬)이 바뀌면 처음 개수로.
    // 공유 링크·핫딜에서 이동한 혜택(state.revealId)이 뒤쪽에 있으면 그 혜택까지 펼쳐 둔다.
    const key = listKey();
    if (key !== state.listKey) { state.listKey = key; state.listLimit = LIST_PAGE; }
    if (state.revealId) {
      const at = shown.findIndex((c) => c.id === state.revealId);
      if (at >= state.listLimit) state.listLimit = Math.ceil((at + 1) / LIST_PAGE) * LIST_PAGE;
      state.revealId = '';
    }
    const page = shown.slice(0, state.listLimit);
    const rest = shown.length - page.length;
    setHTML(list, page.map((c) => card(c, today)).join('') + (rest ? `<div class="more-coupons"><button type="button" class="more-btn" data-more-coupons>혜택 ${Math.min(LIST_PAGE, rest)}개 더 보기${ICON.down}</button><span class="more-count">${page.length} / ${shown.length}개</span></div>` : ''));
  }
  $('#lastChecked').textContent = fmtChecked(state.meta.last_checked_at) ? `매일 공식 페이지 확인을 시도해요 · 마지막 수집 ${fmtChecked(state.meta.last_checked_at)}` : '';
  $('#freshLine').textContent = fmtChecked(state.meta.last_checked_at) ? `${fmtChecked(state.meta.last_checked_at)} 확인` : '';
}

// ---------- 30일 최저 알림 (11/06 대표 결정: 먼저 사이트 안 알림, 이 기기에만 저장) ----------
// 알림을 켠 상품이 있을 때만 온라인 특가 정보를 받아, AMONG 확인 30일 최저가 된 상품을 맨 위에 알린다(같은 가격은 한 번만).
function checkPriceWatch() {
  if (DEMO || !ONLINE_DEALS_ENABLED) return;
  let n = 0;
  try { n = (JSON.parse(localStorage.getItem('among_price_watch') || '[]') || []).length; } catch { n = 0; }
  if (!n) return;
  import('./online-deals.js?v=20261124-1').then(async (m) => {
    const list = await m.checkPriceWatch({ apiUrl: API, dataUrl: CFG.onlineDeals.dataUrl });
    if (!list.length) return;
    try { navigator.setAppBadge?.(list.length); } catch { /* 지원 안 함 */ }
    const b = $('#watchBanner');
    setHTML(b, `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
      <p><b>알림을 켠 상품${list.length > 1 ? ` ${list.length}개가` : '이'} 30일 최저예요</b><span>${esc(list[0].title)}${list.length > 1 ? ` 외 ${list.length - 1}개` : ''} · AMONG 확인 가격 기준</span></p>
      <button type="button" class="wb-go" data-watch-go>보기</button><button type="button" class="wb-close" data-watch-close aria-label="알림 닫기">×</button>`);
    b.hidden = false;
    b.onclick = (e) => {
      if (e.target.closest('[data-watch-go]')) {
        b.hidden = true; changeView('onlineDeals');
        const t0 = Date.now();
        const go = () => { const el = $('#onlineDeals .od-watch-section:not([hidden])'); if (el) el.scrollIntoView({ block: 'start' }); else if (Date.now() - t0 < 8000) setTimeout(go, 300); };
        go();
      } else if (e.target.closest('[data-watch-close]')) { b.hidden = true; m.markWatchSeen(list); }
    };
  }).catch(() => {});
}

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2800);
}

// ---------- 즉시 갱신 (매일 00시 자동 + 버튼) ----------
function setSync(on, text) {
  state.syncing = on;
  $('#refreshBtn').classList.toggle('spin', on);
  $('#syncNote').hidden = !on || state.view === 'onlineDeals';
  if (text) $('#syncNote').textContent = text;
}

async function pollUntilDone(sinceIso) {
  const before = new Set(state.coupons.map((c) => c.id));
  const started = Date.now();
  while (Date.now() - started < 30 * 60e3) {
    await new Promise((r) => setTimeout(r, POLL_MS));
    if (document.hidden) continue; // 보지 않는 탭에서는 갱신 상태 요청을 쉰다.
    let st;
    try { st = await api('status'); } catch { continue; }
    if (st.state === 'running') setSync(true, '공식 페이지를 확인하고 있어요… 보통 3~5분 걸려요.');
    if (st.state === 'idle' && (!sinceIso || (st.last_finished_at && st.last_finished_at > sinceIso))) {
      dbFreshAfter = st.last_finished_at || new Date().toISOString();
      const loaded = await loadCoupons();
      setSync(false);
      if (!loaded) { toast('갱신한 혜택을 가져오지 못했어요. 다시 시도해 주세요.'); return; }
      const added = state.coupons.filter((c) => !before.has(c.id)).length;
      toast(st.last_state === 'failed' ? '일부 출처를 확인하지 못했어요. 나중에 다시 시도해 주세요.' : added ? `갱신 완료 · 새 혜택 ${added}개` : '갱신 완료 · 바뀐 혜택이 없어요');
      return;
    }
  }
  setSync(false);
}

async function refresh() {
  if (state.syncing) { toast('이미 확인하고 있어요. 조금만 기다려 주세요.'); return; }
  if (DEMO) { toast('예시 모드에서는 실제 갱신이 일어나지 않아요.'); return; }
  setSync(true, '최신 혜택 확인을 요청했어요…');
  const reqAt = new Date().toISOString();
  try {
    const r = await apiPost({ action: 'refresh' });
    if (!r.ok) throw new Error(r.error);
    if (r.accepted) { setSync(true, '최신 혜택을 확인하고 있어요. 보통 3~5분 걸려요.'); pollUntilDone(reqAt); return; }
    if (r.reason === 'cooldown') { setSync(false); toast(`방금 확인했어요. ${Math.ceil(r.retry_after_s / 60)}분 뒤에 다시 할 수 있어요.`); return; }
    if (r.reason === 'daily_limit') { setSync(false); toast('오늘은 바로 확인을 다 썼어요. 매일 00시에 자동으로 새로 확인해요.'); return; }
    setSync(true, '이미 확인하고 있어요. 끝나면 자동으로 바뀌어요.'); pollUntilDone(null);
  } catch (e) {
    setSync(false); toast('지금은 갱신할 수 없어요. 잠시 후 다시 시도해 주세요.');
  }
}

async function checkStatusOnLoad() {
  if (DEMO) return;
  try {
    const st = await api('status');
    if (st.last_checked_at && !state.meta.last_checked_at) { state.meta.last_checked_at = st.last_checked_at; render(); }
    if (st.state !== 'idle') { setSync(true, '최신 혜택을 확인하고 있어요. 끝나면 자동으로 바뀌어요.'); pollUntilDone(null); }
  } catch { /* 상태 확인 실패는 무시 */ }
}

// ---------- 이벤트 ----------
$('#menuType').addEventListener('click', (e) => { const b = e.target.closest('[data-menu]'); if (b) setMenu(b.dataset.menu); });
$('#grid').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cat],[data-kind]'); if (!b) return;
  if (b.dataset.cat) state.category = state.category === b.dataset.cat ? '전체' : b.dataset.cat;
  else state.kind = state.kind === b.dataset.kind ? '' : b.dataset.kind;
  state.open.clear(); savePrefs(); render();
  track('filter', { value: b.dataset.cat ? `cat:${state.category}` : `kind:${state.kind || 'off'}` });
});
$('#clearGrid').addEventListener('click', () => { state.category = '전체'; state.kind = ''; savePrefs(); render(); });
// 핫딜 카드: 소식이면 소식 상세, 쿠폰이면 그 쿠폰으로 이동
$('#showAllNotices').addEventListener('click', () => {
  state.hotExpanded = !state.hotExpanded;
  renderHot();
  // 접으면 핫딜 머리로 돌아온다 (긴 타일 목록 아래에 남아 있지 않게)
  if (!state.hotExpanded && $('#hot').getBoundingClientRect().top < 0) $('#hot').scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'instant' : 'smooth' });
  track('filter', { value: state.hotExpanded ? 'hot:tiles' : 'hot:rail' });
});
$('#hot').addEventListener('click', (e) => {
  if (e.target.closest('a')) return;
  const b = e.target.closest('[data-hot]'); if (!b) return;
  const [kind, id] = b.dataset.hot.split(/:(.+)/);
  track('detail', { value: `hot:${kind}`, coupon_id: kind === 'coupon' ? id : '' });
  if (kind === 'app_coupon') appCouponUI.open(id); else if (kind === 'news') openNews(id); else jumpTo(id);
});
const rail = $('#hotRail');
function updateRailControls() {
  const end = rail.scrollWidth - rail.clientWidth;
  $('#railControls').hidden = end < 2;
  $('#previousDeal').disabled = rail.scrollLeft <= 1;
  $('#nextDeal').disabled = rail.scrollLeft >= end - 1;
}
for (const [id, direction] of [['#previousDeal', -1], ['#nextDeal', 1]]) {
  $(id).addEventListener('click', () => {
    const step = rail.children[1]?.offsetLeft - rail.firstElementChild?.offsetLeft;
    if (step) rail.scrollBy({ left: direction * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
}
if ('ResizeObserver' in window) new ResizeObserver(updateRailControls).observe(rail);

// ---------- 오늘의 핫딜 자동 넘김 (11/12 대표 요청: "핫딜 배너는 자동으로 스크롤되게, 한 3초") ----------
// 3초마다 다음 카드로, 끝이면 처음으로. 멈추는 때: 사용자가 만지는 동안(손가락·마우스·키보드 초점) + 그 뒤 6초,
// 화면이 안 보일 때(다른 탭·스크롤로 지나감), 소식 상세·대화상자가 열렸을 때, '동작 줄이기' 설정, 멈춤 버튼(기기에 기억).
const HOT_AUTO_MS = 3000;
const HOT_AUTO_REST_MS = 6000;
const hotAuto = { off: store.get('among_hot_auto', 'on') === 'off', holdUntil: 0, hover: false, focus: false, visible: true };
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function syncHotAutoButton() {
  const b = $('#hotAuto');
  const running = !hotAuto.off && !reducedMotion();
  b.hidden = reducedMotion();
  b.setAttribute('aria-pressed', String(running));
  b.setAttribute('aria-label', running ? '핫딜 자동 넘김 멈추기' : '핫딜 자동 넘김 켜기');
  // 12/01: 글자 기호(❚❚ ▶) 대신 그림 아이콘 — 보이는 아이콘은 aria-pressed로 CSS가 고른다
}
function hotAutoTick() {
  if (hotAuto.off || reducedMotion() || document.hidden || !hotAuto.visible || hotAuto.hover || hotAuto.focus) return;
  if (Date.now() < hotAuto.holdUntil || document.querySelector('dialog[open]') || $('#hot').hidden) return;
  const end = rail.scrollWidth - rail.clientWidth;
  if (end < 2 || rail.children.length < 2) return;
  const step = rail.children[1].offsetLeft - rail.firstElementChild.offsetLeft;
  if (rail.scrollLeft >= end - 1) rail.scrollTo({ left: 0, behavior: 'smooth' });
  else rail.scrollBy({ left: step, behavior: 'smooth' });
}
const hotAutoHold = () => { hotAuto.holdUntil = Date.now() + HOT_AUTO_REST_MS; };
for (const type of ['pointerdown', 'touchstart', 'wheel', 'keydown']) $('#hot').addEventListener(type, hotAutoHold, { passive: true });
rail.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hotAuto.hover = true; });
rail.addEventListener('pointerleave', () => { hotAuto.hover = false; });
$('#hot').addEventListener('focusin', (e) => { hotAuto.focus = e.target.matches(':focus-visible'); });
$('#hot').addEventListener('focusout', () => { hotAuto.focus = false; });
if ('IntersectionObserver' in window) new IntersectionObserver((es) => { hotAuto.visible = es[0].isIntersecting; }, { threshold: 0.4 }).observe(rail);
$('#hotAuto').addEventListener('click', () => {
  hotAuto.off = !hotAuto.off;
  store.set('among_hot_auto', hotAuto.off ? 'off' : 'on');
  syncHotAutoButton();
});
syncHotAutoButton();
setInterval(hotAutoTick, HOT_AUTO_MS);
rail.addEventListener('scroll', () => {
  updateRailControls();
  const rail = $('#hotRail'); const first = rail.firstElementChild; if (!first) return;
  const i = Math.round(rail.scrollLeft / (first.offsetWidth + 12));
  $('#hotDots').querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === i));
  if (state.hot && state.hot.length > 1) $('#hotCount').textContent = `${Math.min(i + 1, state.hot.length)} / ${state.hot.length}`;
}, { passive: true });
addEventListener('scroll', () => $('header.top').classList.toggle('scrolled', scrollY > 4), { passive: true });

/** 쿠폰 하나로 이동해 펼치기 (핫딜·소식·공유 링크에서) */
function jumpTo(id) {
  const c = state.coupons.find((x) => x.id === id);
  if (!c) { toast('이 혜택은 이미 끝났거나 바뀌었어요.'); return; }
  if (state.brand) brandUrl('');
  state.view = 'all'; state.brand = '';
  state.category = c.category || '전체';
  state.kind = '';
  state.menu = isSideMenu(c) ? 'side' : 'main';
  state.q = ''; $('#q').value = '';
  Object.keys(state.quick).forEach((k) => { state.quick[k] = false; });
  state.open.add(id);
  state.revealId = id;
  render();
  loadNutrition().then(() => { const box = document.querySelector(`[data-nut="${CSS.escape(id)}"]`); if (box) box.innerHTML = nutritionBlock(c); });
  const el = document.getElementById(`card-${id}`);
  if (el) { el.scrollIntoView({ block: 'start', behavior: scrollBehavior() }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2400); }
}

// 소식 상세 (공식 이벤트·공지를 사실만 짧게 정리 + 원문 링크)
const newsSheet = $('#newsSheet');
function openNews(id) {
  const n = state.news.find((x) => x.id === id);
  if (!n) { toast('이 소식은 이미 끝났거나 바뀌었어요.'); return; }
  const today = todayKST();
  const rel = relatedCoupons(n);
  const originalVisual = noticeVisual(n, true);
  const cardVisual = noticeVisual(n);
  // Our optimized card crops stay readable; the full poster opens separately.
  const localPreview = cardVisual?.src && /^\/event-images\/[a-z0-9-]+\.(?:webp|jpg|png)$/.test(new URL(cardVisual.src).pathname) && new URL(cardVisual.src).origin === location.origin;
  const v = localPreview ? cardVisual : originalVisual;
  const img = v?.src || '';
  const originalImg = originalVisual?.src || img;
  const d = daysLeft(n.end_date, today);
  // 끝나는 날이 공개되지 않은 행사는 공식 페이지에서 마지막으로 확인한 날을 함께 적는다 (11/09 공식 이벤트 목록의 가격 행사)
  const seen = Number.isFinite(Date.parse(n.checked_at || '')) ? todayKST(new Date(n.checked_at)) : '';
  const period = n.end_date && n.start_date === n.end_date ? `${md(n.end_date)} 하루${d === 0 ? ' (오늘)' : d > 0 ? ` (${d}일 뒤)` : ''}`
    : n.end_date ? `${n.start_date ? `${md(n.start_date)} ~ ` : ''}${md(n.end_date)}까지${d === 0 ? ' (오늘 끝나요)' : d !== null ? ` (${d}일 남음)` : ''}`
    : `${n.start_date ? `${md(n.start_date)}부터 · ` : ''}끝나는 날 공지 없음${seen ? ` · ${md(seen)} 공식 페이지에서 진행 중 확인` : ''}`;
  // 11/10 기간 팩트체크: 공식 공지에 글자로 없던 기간은 근거를 함께 적는다 (기사 근거면 언론사 이름 링크)
  const pf = periodFact(n);
  const need = (n.programs || []).length ? `${n.programs.map(progLabel).join(' 또는 ')} 필요` : '';
  const src = noticeSource(n);
  const target = noticeLinkTarget(src);
  // 상세 공지가 아니면(혜택·이벤트 목록, 홈페이지) 버튼과 안내문에 실제 목적지를 쓴다
  const via = target.kind === 'detail' ? '' : ` 이 행사의 개별 공지 주소는 확인하지 못해 ${target.label}${/[가-힣]/.test(target.label.slice(-1)) && (target.label.slice(-1).charCodeAt(0) - 0xac00) % 28 ? '으로' : '로'} 연결해요.`;
  $('#newsBody').innerHTML = `
    <div class="news-hero news-notice${img ? ' has-ph' : ''}">
      ${noticePreview(n)}
      ${v ? visualImg(v, 0) : ''}
      ${n.discount_label ? `<span class="lbl${/[0-9]원/.test(n.discount_label) ? ' money' : ''}">${esc(n.discount_label)}</span>` : ''}
      <button class="x-close" type="button" data-close aria-label="닫기">✕</button>
    </div>
    ${v?.official ? `<a class="notice-original" href="${esc(originalImg)}" target="_blank" rel="noopener">${originalVisual?.press ? '기사 관련 이미지' : originalVisual?.capture ? '공식 페이지 캡처' : originalVisual?.campaign ? '공식 캠페인 이미지' : originalVisual?.related ? '공식 관련 이미지' : '공지 이미지'} 크게 보기 ↗</a>` : ''}
    ${v?.source ? `<p class="notice-image-credit">이미지 출처: <a href="${esc(v.source)}" target="_blank" rel="noopener noreferrer">${esc(host(v.source))} ↗</a></p>` : ''}
    <p class="notice-image-error" role="status" hidden>이미지를 불러오지 못했어요. 공식 행사 글에서 확인해 주세요.</p>
    <p class="news-meta">${esc(n.brand)} · ${esc(pf ? `${md(n.start_date)} ~ ${md(n.end_date)} ${pf.note}` : period)}${need ? ` · ${esc(need)}` : ''}</p>
    ${pf && pf.refs.length ? `<p class="news-period-refs">기간을 확인한 기사: ${pf.refs.map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.outlet)}${r.published ? ` (${esc(md(r.published))})` : ''}</a>`).join(', ')}</p>` : ''}
    <h2 class="news-title" id="newsTitle">${esc(dropBrand(n.title, n.brand))}</h2>
    ${n.summary ? `<p class="news-sum">${esc(n.summary)}</p>` : ''}
    ${rel.length ? `<div class="detail"><h4>이 소식의 쿠폰</h4></div><div class="news-rel">${rel.map((c) => `<button class="rel" type="button" data-rel="${esc(c.id)}"><b>${esc(benefitLabel(c))}</b><span>${esc(c.menu)}</span>${ICON.chev}</button>`).join('')}</div>` : ''}
    ${/* 11/22 상세 흐름 통일(점검표 1번): 같은 공식 링크가 위 줄과 아래 버튼에 두 번 나오던 것 → 쿠폰 상세와 같은 순서로
       출처 한 줄 → 공식 행사 보기(가로 전체) → 공유 */ ''}
    ${src ? `<a class="notice-source-link" href="${esc(src)}" target="_blank" rel="noopener noreferrer" data-link-kind="${target.kind}">출처 <span>${esc(target.label)}</span> · <strong>${esc(host(src))}</strong> <span aria-hidden="true">↗</span></a>` : ''}
    ${src ? `<a class="btn primary detail-cta" href="${esc(src)}" target="_blank" rel="noopener" data-news-src="${esc(n.id)}">${esc(target.kind === 'detail' ? '공식 행사 보기' : `${target.label} 보기`)}${ICON.ext}</a>` : ''}
    <div class="acts"><button class="act-btn" type="button" data-news-share="${esc(n.id)}">${ICON.share}공유</button></div>
    <p class="news-note">AMONG이 ${esc(host(src) || '공식 페이지')}의 행사 내용을 사실만 짧게 정리했어요. 정확한 조건은 공식 공지에서 확인하세요.${esc(via)}<span class="img-note">${v ? (v.press ? ' 사진은 기사에 실린 브랜드 관련 홍보 이미지예요. 이 결제 행사의 전용 포스터는 아니에요.' : v.capture ? ' 이미지는 공식 행사 페이지를 캡처한 화면이에요.' : v.campaign ? ' 이미지는 이번 프로모션과 함께 브랜드가 공개한 공식 캠페인 포스터예요. 결제 혜택의 조건은 행사 안내를 확인해 주세요.' : v.related ? ' 사진은 공식 출처의 관련 상품·매장 이미지예요. 행사 포스터와는 구분해 주세요.' : v.official ? ' 사진은 공식 공지 이미지예요.' : ' 사진은 공식 메뉴의 상품 이미지예요(행사 이미지 아님).') : ''}</span></p>`;
  if (!newsSheet.open) newsSheet.showModal();
  history.replaceState(history.state, '', `${location.pathname}?n=${encodeURIComponent(id)}`);
}
// 소식 시트는 저장할 값이 없어서 닫을 때 주소만 정리 (close 이벤트가 오지 않는 웹뷰도 있으므로 닫는 버튼에서도 처리)
function closeNews() { if (newsSheet.open) newsSheet.close(); history.replaceState(history.state, '', state.brand ? `${location.pathname}?brand=${encodeURIComponent(state.brand)}` : location.pathname); }
newsSheet.addEventListener('click', async (e) => {
  if (e.target === newsSheet || e.target.closest('[data-close]')) { closeNews(); return; }
  const r = e.target.closest('[data-rel]');
  if (r) { closeNews(); jumpTo(r.dataset.rel); return; }
  const sh = e.target.closest('[data-news-share]');
  if (sh) {
    const n = state.news.find((x) => x.id === sh.dataset.newsShare); if (!n) return;
    const url = `${location.origin}${location.pathname}?n=${encodeURIComponent(n.id)}`;
    track('share', { value: `news:${n.id}`, brand: n.brand });
    try {
      if (navigator.share) { await navigator.share({ title: 'AMONG 어몽', text: `${n.title}${n.end_date ? ` (~${md(n.end_date)})` : ''}`, url }); return; }
      await navigator.clipboard.writeText(`${n.title}\n${url}`); toast('링크를 복사했어요.');
    } catch { /* 공유 취소 */ }
    return;
  }
  const out = e.target.closest('[data-news-src]');
  if (out) { const n = state.news.find((x) => x.id === out.dataset.newsSrc); track('click', { value: `news:${out.dataset.newsSrc}`, brand: n?.brand }); }
});
$('#sortSel').addEventListener('change', (e) => { state.sort = e.target.value; savePrefs(); render(); });
/**
 * 예산 바꾸기: maxPrice 하나만 바꾼다. 카테고리·검색어·정렬·다른 필터·내 조건·구독·찜은 그대로.
 * 이미 받은 혜택으로만 다시 그린다 (API·수집 호출 없음).
 */
function setBudget(v, from) {
  const next = budgetValue(v);
  if (state.filters.maxPrice === next) return;
  state.filters = { ...state.filters, maxPrice: next };
  savePrefs(); render();
  track('filter', { value: `budget:${next || 'none'}:${from}` });
}
$('#budgetOpts').addEventListener('click', (e) => { const b = e.target.closest('[data-budget]'); if (b) setBudget(b.dataset.budget, 'top'); });
$('#budgetOpts').addEventListener('scroll', (e) => e.currentTarget.classList.toggle('scrolled', e.currentTarget.scrollLeft > 2), { passive: true });
// 저장본을 보여 주는 중 연결이 실패했을 때: 혜택 목록만 다시 받는다 (공식 출처 수집인 '새로 확인'과 별개)
$('#errNote').addEventListener('click', (e) => { if (e.target.closest('[data-retry]')) retryLoad(); });
function retryLoad() { state.loading = true; state.loadFailed = false; render(); loadCoupons(); }
$('#quick').addEventListener('click', (e) => {
  const b = e.target.closest('[data-quick]'); if (!b) return;
  const k = b.dataset.quick;
  if (k === 'mine' && !state.profile && !state.quick.mine) { openMe(true); return; }
  state.quick[k] = !state.quick[k]; savePrefs(); render();
  track('filter', { value: `quick:${k}:${state.quick[k] ? 'on' : 'off'}` });
});

$('#list').addEventListener('click', async (e) => {
  if (e.target.closest('[data-retry]')) { retryLoad(); return; }
  if (e.target.closest('[data-more-coupons]')) {
    const from = state.listLimit;
    state.listLimit += LIST_PAGE;
    render();
    // 새로 나온 첫 혜택으로 키보드 초점을 옮긴다(화면은 그대로 — 버튼 자리에 이어서 보임)
    $('#list').querySelectorAll('.card')[from]?.querySelector('button, a')?.focus({ preventScroll: true });
    return;
  }
  const sug = e.target.closest('[data-suggest]');
  if (sug) { $('#q').value = sug.dataset.suggest; state.q = sug.dataset.suggest; render(); return; }
  const brand = e.target.closest('[data-brand-open]');
  if (brand) { openBrand(brand.dataset.brandOpen); return; }
  const cta = e.target.closest('[data-click]');
  if (cta) { const c = state.coupons.find((x) => x.id === cta.dataset.click); track('click', { coupon_id: c?.id, brand: c?.brand }); return; }
  const rep = e.target.closest('[data-report]');
  if (rep) { openReport(rep.dataset.report); return; }
  const sv = e.target.closest('[data-save]');
  if (sv) { toggleSave(sv.dataset.save); return; }
  const sh = e.target.closest('[data-share]');
  if (sh) { shareCoupon(sh.dataset.share); return; }
  if (e.target.closest('[data-clear-quick]')) { Object.keys(state.quick).forEach((k) => { state.quick[k] = false; }); state.kind = ''; savePrefs(); render(); return; }
  if (e.target.closest('[data-clear-budget]')) { setBudget('', 'empty'); $('#list').focus({ preventScroll: true }); return; }
  const go = e.target.closest('[data-menu-go]');
  if (go) { setMenu(go.dataset.menuGo, 'empty'); $('#list').focus({ preventScroll: true }); return; }
  const tg = e.target.closest('[data-toggle]');
  if (tg) { toggleCard(tg.closest('.card')); return; }
  // 카드의 빈 곳(링크·버튼 밖)을 눌러도 상세가 열린다. 키보드는 '상세 보기' 버튼으로.
  const main = e.target.closest('.body');
  if (main && !e.target.closest('a, button')) toggleCard(main.closest('.card'));
});
function toggleCard(cardEl) {
  renderedHTML.delete($('#list')); // 아래에서 상세 DOM을 직접 바꾸므로 다음 전체 렌더는 상태를 다시 반영한다.
  const id = cardEl.dataset.id;
  const dt = document.getElementById('dt-' + id);
  const open = dt.hidden;
  const c = state.coupons.find((x) => x.id === id);
  if (open) {
    state.open.add(id);
    dt.innerHTML = detailHtml(c, todayKST());
    track('detail', { coupon_id: id, brand: c?.brand });
    if (!state.nutrition) loadNutrition().then(() => {
      for (const box of document.querySelectorAll('[data-nut]')) {
        const cc = state.coupons.find((x) => x.id === box.dataset.nut);
        if (cc) box.innerHTML = nutritionBlock(cc);
      }
    });
  } else state.open.delete(id);
  dt.hidden = !open;
  const btn = cardEl.querySelector('[data-toggle]');
  if (btn) { btn.setAttribute('aria-expanded', String(open)); btn.innerHTML = `${open ? '상세 닫기' : '상세 보기'}${ICON.down}`; }
}

function renderSavedChange() {
  const active = document.activeElement;
  const savedId = active?.dataset.save;
  const quickKey = active?.dataset.quick;
  render();
  // 목록이 바뀌어도 키보드 초점을 잃지 않는다. 다른 탭의 변경은 다른 입력의 초점을 뺏지 않는다.
  if (active?.isConnected || (!savedId && !quickKey)) return;
  const next = savedId ? document.querySelector(`[data-save="${CSS.escape(savedId)}"]`)
    : document.querySelector(`[data-quick="${CSS.escape(quickKey)}"]`);
  (next || $('#quick [data-quick="saved"]') || $('#list')).focus({ preventScroll: true });
}

function toggleSave(id) {
  if (!state.coupons.some(c => c.id === id)) return;
  const next = new Set(state.saved);
  const on = !next.has(id);
  if (on) next.add(id); else next.delete(id);
  if (!store.set('among_saved', [...next])) {
    toast('이 기기에 저장하지 못했어요. 브라우저 저장 설정을 확인해 주세요.');
    return;
  }
  state.saved = next;
  renderSavedChange();
  toast(on ? '찜했어요. 위의 ‘찜’에서 모아볼 수 있어요.' : '찜을 뺐어요.');
}

async function shareCoupon(id) {
  const c = state.coupons.find((x) => x.id === id); if (!c) return;
  const url = `${location.origin}${location.pathname}?c=${encodeURIComponent(id)}`;
  const what = has(c.coupon_price) ? `${money(c.coupon_price)}원` : c.discount_rate ? `${c.discount_rate}% 할인` : c.discount_value ? `${moneyDigits(c.discount_value)}원 ${c.discount_type === 'point_back' ? '적립' : '할인'}` : '혜택';
  const text = `${c.brand} ${c.menu} ${what}${c.end_date ? ` (~${md(c.end_date)})` : ''}`;
  track('share', { coupon_id: id, brand: c.brand });
  try {
    if (navigator.share) { await navigator.share({ title: 'AMONG 어몽', text, url }); return; }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    toast('링크를 복사했어요.');
  } catch { /* 공유 취소 */ }
}

$('#searchBtn').addEventListener('click', () => {
  const row = $('#searchRow'); const on = !row.classList.contains('on');
  row.classList.toggle('on', on); $('#searchBtn').setAttribute('aria-expanded', String(on));
  if (on) $('#q').focus(); else { $('#q').value = ''; state.q = ''; render(); }
});
$('#q').addEventListener('input', (e) => { state.q = e.target.value.trim(); render(); if (state.q) window.scrollTo({ top: 0, behavior: 'auto' }); });
$('#q').addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#searchRow').classList.contains('on')) { e.preventDefault(); $('#searchBtn').click(); $('#searchBtn').focus(); } });
$('#refreshBtn').addEventListener('click', refresh);

document.addEventListener('click', (e) => { const x = e.target.closest('[data-sheet-close]'); if (x) x.closest('dialog')?.close('cancel'); });
// 머리글 높이를 정렬·필터 줄의 고정 위치로 쓴다 (검색 줄이 열리면 높이가 바뀜)
const setHeaderHeight = () => document.documentElement.style.setProperty('--hh', `${$('header.top').offsetHeight}px`);
if ('ResizeObserver' in window) new ResizeObserver(setHeaderHeight).observe($('header.top')); else setHeaderHeight();

// 시트 저장은 form의 submit에서 처리한다. dialog의 'close' 이벤트에 기대지 않는다:
// 앱 속 브라우저(웹뷰) 중에는 close 이벤트를 보내지 않아 설정이 저장되지 않는 곳이 있었다 (10/27 확인)
function onSheetSubmit(sheet, fn) {
  const form = sheet.querySelector('form');
  form.addEventListener('submit', (e) => {
    const v = (e.submitter && e.submitter.value) || form.querySelector('button:not([type="button"])')?.value || 'ok';
    e.preventDefault();
    sheet.close(v);
    fn(v);
  });
}

// 내 조건(통신사·결제수단) 시트
const meSheet = $('#meSheet');
let meDraft = null;
let meTurnOnMine = false;
// 수단별로 지금 모은 혜택 수 (0이면 고른 사람이 '왜 없지?' 하지 않게 이유를 알려 줌)
const programCount = (v) => state.coupons.filter((c) => (c.programs || []).includes(v)).length;
function paintMe() {
  const loaded = state.coupons.length > 0;
  meSheet.querySelectorAll('[data-me] [data-v]').forEach((b) => {
    const v = b.dataset.v;
    const on = b.closest('[data-me]').dataset.me === 'telecom' ? v === (meDraft.telecom || '') : meDraft.pays.includes(v);
    b.setAttribute('aria-pressed', String(on));
    if (!b.dataset.label) b.dataset.label = b.textContent;
    b.innerHTML = esc(b.dataset.label) + (v && loaded ? ` <span class="n">${programCount(v)}</span>` : '');
  });
  $('#meNew').checked = meDraft.newMember !== false;
  const empty = loaded ? [meDraft.telecom, ...meDraft.pays].filter((v) => v && !programCount(v)) : [];
  const note = $('#meNote');
  note.hidden = !empty.length;
  note.textContent = empty.length ? `${empty.map((v) => (v === 'LGU+' ? 'LG U+' : v)).join('·')} 혜택은 아직 모으지 못했어요. 공식 페이지를 읽을 수 있게 되면 자동으로 보여드려요. 그동안은 조건 없는 쿠폰이 먼저 보여요.` : '';
}
function openMe(turnOnMine = false) {
  meTurnOnMine = turnOnMine;
  meDraft = { telecom: '', pays: [], newMember: true, ...(state.profile || {}) };
  meDraft.pays = [...(meDraft.pays || [])];
  paintMe(); meSheet.showModal();
}
$('#meBtn').addEventListener('click', () => openMe(false));
$('#meBar').addEventListener('click', (e) => {
  if (e.target.closest('[data-open-me]')) openMe(!state.profile);
  if (e.target.closest('[data-dismiss-me]')) { store.set('among_me_dismissed_at', new Date().toISOString()); render(); toast('7일 동안 묻지 않을게요. 위쪽 \'내 조건\'에서 언제든 설정할 수 있어요.'); return; }
  const t = e.target.closest('[data-me-telecom]');
  if (t) { meFlow.telecom = t.dataset.meTelecom; meFlow.step = 'pays'; renderMeBar(); $('#meBar [data-me-pay], #meBar [data-me-done]')?.focus(); return; }
  const pay = e.target.closest('[data-me-pay]');
  if (pay) { const v = pay.dataset.mePay; meFlow.pays = meFlow.pays.includes(v) ? meFlow.pays.filter((x) => x !== v) : [...meFlow.pays, v]; renderMeBar(); $(`#meBar [data-me-pay="${CSS.escape(v)}"]`)?.focus(); return; }
  if (e.target.closest('[data-me-back]')) { meFlow.step = 'telecom'; renderMeBar(); $('#meBar [data-me-telecom]')?.focus(); return; }
  if (e.target.closest('[data-me-done]')) {
    saveProfile({ telecom: meFlow.telecom, pays: [...meFlow.pays], newMember: true }, 'quick');
    meFlow.step = 'telecom'; meFlow.pays = [];
    const list = $('#listTitle') || $('#list');
    list?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'instant' : 'smooth' });
  }
});
meSheet.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]');
  if (b) {
    const g = b.closest('[data-me]').dataset.me;
    if (g === 'telecom') meDraft.telecom = b.dataset.v;
    else meDraft.pays = meDraft.pays.includes(b.dataset.v) ? meDraft.pays.filter((x) => x !== b.dataset.v) : [...meDraft.pays, b.dataset.v];
    paintMe();
  }
  if (e.target === meSheet) meSheet.close('cancel');
});
$('#meNew').addEventListener('change', (e) => { meDraft.newMember = e.target.checked; });
$('#meReset').addEventListener('click', () => {
  state.profile = null; store.set('among_profile', null); state.quick.mine = false; savePrefs();
  meSheet.close('cancel'); render(); toast('설정을 지웠어요.');
});
onSheetSubmit(meSheet, (v) => {
  if (v !== 'ok' || !meDraft) return;
  // 어떤 수단을 고르는지만 익명으로 (서비스에 어떤 출처를 늘릴지 판단용)
  saveProfile(meDraft, meTurnOnMine ? 'sheet-first' : 'sheet');
});

// 필터 시트
const fSheet = $('#filterSheet');
let draft = null;
function paintFilter() {
  fSheet.querySelectorAll('.seg').forEach((seg) => seg.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(draft[seg.dataset.key] || '')))));
  $('#everyoneOnly').checked = !!draft.everyoneOnly;
}
$('#filterBtn').addEventListener('click', () => { draft = { ...state.filters }; paintFilter(); fSheet.showModal(); });
fSheet.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]');
  if (b) { draft[b.closest('.seg').dataset.key] = b.dataset.v; paintFilter(); }
  if (e.target === fSheet) fSheet.close('cancel');
});
$('#everyoneOnly').addEventListener('change', (e) => { draft.everyoneOnly = e.target.checked; });
$('#filterReset').addEventListener('click', () => { draft = { itemType: '', channel: '', everyoneOnly: false, maxPrice: '' }; paintFilter(); });
onSheetSubmit(fSheet, (v) => {
  if (v === 'ok' && draft) { state.filters = draft; savePrefs(); render(); track('filter', { value: JSON.stringify(draft) }); }
});

// 제보 시트
const rSheet = $('#reportSheet');
let reportId = null;
function openReport(id) {
  const c = state.coupons.find((x) => x.id === id); if (!c) return;
  reportId = id;
  $('#reportForm').reset();
  $('#reportTarget').textContent = `${c.brand} · ${c.menu}${has(c.coupon_price) ? ` · ${money(c.coupon_price)}원` : ''}`;
  rSheet.showModal();
}
$('#reportCancel').addEventListener('click', () => rSheet.close('cancel'));
rSheet.addEventListener('click', (e) => { if (e.target === rSheet) rSheet.close('cancel'); });
onSheetSubmit(rSheet, async (v) => {
  if (v !== 'send' || !reportId) return;
  const c = state.coupons.find((x) => x.id === reportId);
  const fd = new FormData($('#reportForm'));
  if (DEMO) { toast('예시 모드라 제보가 전송되지 않았어요.'); return; }
  try {
    const r = await apiPost({ action: 'report', sid, coupon_id: reportId, brand: c?.brand, menu: c?.menu, reason: fd.get('reason'), memo: fd.get('memo') });
    if (r && r.ok) toast('알려주셔서 고마워요. 확인 후 고칠게요.');
    else if (r && r.error === 'too_many') toast('제보가 많아 잠시 쉬어 가요. 한 시간쯤 뒤에 다시 보내 주세요.');
    else throw new Error((r && r.error) || 'report');
  } catch { toast('제보를 보내지 못했어요. 잠시 후 다시 시도해 주세요.'); }
});

// 테마 (시스템 → 라이트 → 다크)
const THEMES = ['system', 'light', 'dark'];
function applyTheme(t) { if (t === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t; }
let theme = store.get('among_theme', 'system'); applyTheme(theme);
$('#themeBtn').addEventListener('click', () => {
  theme = THEMES[(THEMES.indexOf(theme) + 1) % 3]; applyTheme(theme); store.set('among_theme', theme);
  toast({ system: '기기 설정을 따라요', light: '밝은 화면', dark: '어두운 화면' }[theme]);
});

// 공유 링크로 들어오면: ?c=쿠폰id → 그 쿠폰을 펼쳐서, ?n=소식id → 소식 상세
function openFromLink() {
  if (params.get('brand')) { openBrand(params.get('brand'), { push: false }); return; }
  if (params.get('view') === 'appCoupons') changeView('appCoupons');
  if (params.get('ac')) { changeView('appCoupons'); appCouponUI.open(params.get('ac')); return; }
  const n = params.get('n');
  if (n) { openNews(n); return; }
  const id = params.get('c');
  if (id) jumpTo(id);
}

// ---------- 시작 ----------
const appCouponUI = createAppCouponUI($('#appCoupons'), $('#appCouponSheet'));
// Expiry is recomputed locally even with an old/offline response; operational edits are fetched each minute.
let appRequest = false;
async function refreshAppCoupons() {
  if (DEMO || appRequest || document.hidden) return;
  appRequest = true;
  try {
    const data = await api('app_coupons');
    if (Array.isArray(data.app_coupons)) {
      state.appCoupons = data.app_coupons;
      state.appCouponRefs = data.app_coupon_refs || [];
      render();
    }
  } catch { appCouponUI.redraw(); } finally { appRequest = false; }
}
setInterval(() => { appCouponUI.redraw(); renderHot(); }, 1000);
setInterval(refreshAppCoupons, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshAppCoupons(); });
$('#demoNote').hidden = !DEMO;
render();
// 온라인 특가 직접 주소는 쿠폰 API가 느리거나 실패해도 바로 열 수 있다.
if (params.get('view') === 'onlineDeals' && ONLINE_DEALS_ENABLED && !params.get('ac') && !params.get('c') && !params.get('n')) changeView('onlineDeals');
loadCoupons().then(() => { openFromLink(); checkStatusOnLoad(); checkPriceWatch(); });
track('visit', { value: document.referrer ? host(document.referrer) : '' });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
