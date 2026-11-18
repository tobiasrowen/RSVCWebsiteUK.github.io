// Cache the carousel elements and motion preference used by the controls below.
const slides = Array.from(document.querySelectorAll(".hero-slide"));
const carousel = document.querySelector(".hero-carousel");
const dots = Array.from(document.querySelectorAll(".hero-carousel-dot"));
const previousButton = document.querySelector(".hero-carousel-previous");
const nextButton = document.querySelector(".hero-carousel-next");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let activeSlide = slides.findIndex((slide) => slide.classList.contains("is-active"));
let autoPlayTimer;

function showSlide(index) {
	// Wrap at either end and keep the visible slide and accessible dot state in sync.
	activeSlide = (index + slides.length) % slides.length;

	slides.forEach((slide, slideIndex) => {
		const isActive = slideIndex === activeSlide;
		slide.classList.toggle("is-active", isActive);
		slide.toggleAttribute("aria-hidden", !isActive);
	});
	dots.forEach((dot, dotIndex) => {
		const isActive = dotIndex === activeSlide;
		dot.classList.toggle("is-active", isActive);
		dot.setAttribute("aria-pressed", String(isActive));
	});
}

function stopAutoPlay() {
	window.clearInterval(autoPlayTimer);
}

function startAutoPlay() {
	stopAutoPlay();
	// Do not rotate when motion is reduced, the carousel is inactive, or it is in use.
	if (
		prefersReducedMotion ||
		slides.length < 2 ||
		carousel.matches(":hover") ||
		carousel.contains(document.activeElement)
	) {
		return;
	}

	autoPlayTimer = window.setInterval(() => showSlide(activeSlide + 1), 6000);
}

if (slides.length > 0) {
	// Initialize the first valid slide and connect the carousel's controls and pause behavior.
	if (activeSlide < 0) {
		activeSlide = 0;
	}
	showSlide(activeSlide);

	previousButton.addEventListener("click", () => {
		showSlide(activeSlide - 1);
		startAutoPlay();
	});
	nextButton.addEventListener("click", () => {
		showSlide(activeSlide + 1);
		startAutoPlay();
	});
	dots.forEach((dot, index) => {
		dot.addEventListener("click", () => {
			showSlide(index);
			startAutoPlay();
		});
	});

	carousel.addEventListener("mouseenter", stopAutoPlay);
	carousel.addEventListener("mouseleave", startAutoPlay);
	carousel.addEventListener("focusin", stopAutoPlay);
	carousel.addEventListener("focusout", startAutoPlay);
	startAutoPlay();
}

const cookieBanner = document.querySelector("#cookie-banner");
const acceptCookiesButton = document.querySelector("#accept-cookies");
const declineCookiesButton = document.querySelector("#decline-cookies");
const mediaPlayers = Array.from(document.querySelectorAll(".media-video-player"));
const cookiePreferenceKey = "rsvc-cookie-preference";

function loadEmbeddedVideos() {
	mediaPlayers.forEach((player) => {
		const videoId = player.dataset.videoId;
		const title = player.dataset.videoTitle;
		const iframe = document.createElement("iframe");
		iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}`;
		iframe.title = title;
		iframe.loading = "lazy";
		iframe.referrerPolicy = "strict-origin-when-cross-origin";
		iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
		iframe.allowFullscreen = true;
		player.replaceChildren(iframe);
	});
}

function showYouTubeLinks() {
	mediaPlayers.forEach((player) => {
		const videoId = player.dataset.videoId;
		const title = player.dataset.videoTitle;
		const link = document.createElement("a");
		link.className = "media-video-link";
		link.href = `https://www.youtube.com/watch?v=${videoId}`;
		link.target = "_blank";
		link.rel = "noopener noreferrer";
		link.textContent = `Watch "${title}" on YouTube`;
		player.replaceChildren(link);
	});
}

function hideCookieBanner() {
	cookieBanner.hidden = true;
}

let cookiePreference = null;
try {
	cookiePreference = window.localStorage.getItem(cookiePreferenceKey);
} catch {
	cookiePreference = null;
}

if (acceptCookiesButton && declineCookiesButton && cookieBanner) {
	acceptCookiesButton.addEventListener("click", () => {
		try {
			window.localStorage.setItem(cookiePreferenceKey, "accepted");
		} catch {}
		hideCookieBanner();
		loadEmbeddedVideos();
	});

	declineCookiesButton.addEventListener("click", () => {
		try {
			window.localStorage.setItem(cookiePreferenceKey, "declined");
		} catch {}
		hideCookieBanner();
		showYouTubeLinks();
	});

	if (cookiePreference === "accepted") {
		hideCookieBanner();
		loadEmbeddedVideos();
	} else if (cookiePreference === "declined") {
		hideCookieBanner();
		showYouTubeLinks();
	} else {
		cookieBanner.hidden = false;
		showYouTubeLinks();
	}
}
