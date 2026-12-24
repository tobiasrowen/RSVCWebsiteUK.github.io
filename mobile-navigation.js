document.querySelectorAll(".topbar nav[aria-label='Main navigation']").forEach((navigation, index) => {
	const header = navigation.closest(".topbar");
	const menuList = navigation.querySelector(":scope > ul");
	if (!header || !menuList) {
		return;
	}

	const topLevelItems = Array.from(menuList.children);
	const getTopLevelItem = (label) => topLevelItems.find((item) => {
		const control = item.querySelector(":scope > a, :scope > button");
		return control?.textContent.trim() === label;
	});
	const homeItem = getTopLevelItem("Home");
	const aboutItem = getTopLevelItem("About");
	const trainingItem = getTopLevelItem("Training");
	const eventsItem = getTopLevelItem("Events");
	const resultsItem = getTopLevelItem("Results");
	const contactItem = getTopLevelItem("Contact");
	const aboutLink = aboutItem?.querySelector(":scope > a");
	const resultsLink = resultsItem?.querySelector(":scope > a");
	const aboutToggle = document.createElement("button");
	const resultsToggle = document.createElement("button");
	const aboutSubmenu = aboutItem?.querySelector(":scope > ul.dropdown");
	const trainingToggle = trainingItem?.querySelector(":scope > button");
	const trainingSubmenu = trainingItem?.querySelector(":scope > ul.dropdown");
	const eventsToggle = eventsItem?.querySelector(":scope > button");
	const eventsSubmenu = eventsItem?.querySelector(":scope > ul.dropdown");
	const resultsSubmenu = document.createElement("ul");
	resultsSubmenu.className = "dropdown";

	const navigationId = `primary-navigation-${index + 1}`;
	const toggle = document.createElement("button");
	const icon = document.createElement("span");

	if (
		homeItem && aboutItem && trainingItem && eventsItem && resultsItem && contactItem &&
		aboutLink && resultsLink && aboutSubmenu && trainingToggle && trainingSubmenu &&
		eventsToggle && eventsSubmenu
	) {
		const mobileViewport = window.matchMedia("(max-width: 800px)");
		const submenuToggles = [
			{ button: aboutToggle, submenu: aboutSubmenu, label: "About" },
			{ button: trainingToggle, submenu: trainingSubmenu, label: "Training" },
			{ button: eventsToggle, submenu: eventsSubmenu, label: "Events" },
			{ button: resultsToggle, submenu: resultsSubmenu, label: "Results" },
		];

		aboutToggle.type = "button";
		aboutToggle.textContent = aboutLink.textContent.trim();
		resultsToggle.type = "button";
		resultsToggle.textContent = resultsLink.textContent.trim();
		[
			["National Rankings", "/results/#national-rankings-heading"],
			["Race Results", "/results/#results-heading"],
		].forEach(([label, href]) => {
			const listItem = document.createElement("li");
			const link = document.createElement("a");
			link.href = href;
			link.textContent = label;
			listItem.append(link);
			resultsSubmenu.append(listItem);
		});

		submenuToggles.forEach(({ button, submenu, label }) => {
			submenu.id = `${navigationId}-${label.toLowerCase()}-submenu`;
			button.addEventListener("click", () => {
				if (!mobileViewport.matches) {
					return;
				}

				const shouldExpand = button.getAttribute("aria-expanded") !== "true";
				button.setAttribute("aria-expanded", String(shouldExpand));
				submenu.classList.toggle("is-open", shouldExpand);
			});
		});

		const arrangeMobileLinks = () => {
			if (mobileViewport.matches) {
				menuList.insertBefore(homeItem, aboutItem);
				if (aboutLink.parentElement === aboutItem) {
					aboutLink.replaceWith(aboutToggle);
				}
				if (resultsLink.parentElement === resultsItem) {
					resultsLink.replaceWith(resultsToggle);
				}
				if (resultsSubmenu.parentElement !== resultsItem) {
					resultsItem.append(resultsSubmenu);
				}
				submenuToggles.forEach(({ button, submenu }) => {
					button.setAttribute("aria-controls", submenu.id);
					button.setAttribute("aria-label", button.textContent.trim());
					button.classList.add("mobile-submenu-toggle");
				});
			} else {
				if (aboutToggle.parentElement === aboutItem) {
					aboutToggle.replaceWith(aboutLink);
				}
				if (resultsToggle.parentElement === resultsItem) {
					resultsToggle.replaceWith(resultsLink);
				}
				if (resultsSubmenu.parentElement === resultsItem) {
					resultsSubmenu.remove();
				}
				menuList.insertBefore(homeItem, aboutItem);
				menuList.append(resultsItem, contactItem);
			}

			submenuToggles.forEach(({ button, submenu }) => {
				submenu.classList.remove("is-open");
				if (!mobileViewport.matches) {
					button.removeAttribute("aria-controls");
					button.removeAttribute("aria-expanded");
					button.removeAttribute("aria-label");
					button.classList.remove("mobile-submenu-toggle");
				} else {
					button.setAttribute("aria-expanded", "false");
				}
			});
		};

		arrangeMobileLinks();
		mobileViewport.addEventListener("change", arrangeMobileLinks);
	}

	navigation.id = navigationId;
	navigation.classList.add("mobile-nav-collapsible");
	toggle.type = "button";
	toggle.className = "mobile-menu-toggle";
	toggle.setAttribute("aria-controls", navigationId);
	toggle.setAttribute("aria-expanded", "false");
	toggle.setAttribute("aria-label", "Open navigation menu");
	icon.setAttribute("aria-hidden", "true");
	icon.textContent = "☰";
	toggle.append(icon);
	header.insertBefore(toggle, navigation);

	toggle.addEventListener("click", () => {
		const isExpanded = toggle.getAttribute("aria-expanded") === "true";
		toggle.setAttribute("aria-expanded", String(!isExpanded));
		toggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
		navigation.classList.toggle("is-open", !isExpanded);
		if (isExpanded) {
			navigation.querySelectorAll(".dropdown.is-open").forEach((submenu) => {
				submenu.classList.remove("is-open");
			});
			navigation.querySelectorAll("[aria-controls][aria-expanded]").forEach((button) => {
				button.setAttribute("aria-expanded", "false");
			});
		}
	});

	navigation.addEventListener("click", (event) => {
		if (event.target instanceof HTMLAnchorElement && window.matchMedia("(max-width: 800px)").matches) {
			toggle.setAttribute("aria-expanded", "false");
			toggle.setAttribute("aria-label", "Open navigation menu");
			navigation.classList.remove("is-open");
		}
	});

	const pagePath = window.location.pathname.replace(/\/+$/, "") || "/";
	const aboutPages = new Set([
		"/about",
		"/about/calendar",
		"/about/sponsors",
		"/about/the-boat",
		"/about/documents",
	]);
	const trainingPages = new Set(["/training", "/tuning-guide"]);
	const eventPages = new Set(["/events", "/event-guidance", "/about/calendar"]);
	const categoryPages = {
		"/contact": { label: "Contact", topLevel: "Contact" },
		"/results": { label: "Results", topLevel: "Results" },
	};

	navigation.querySelectorAll("a").forEach((link) => {
		const linkPath = new URL(link.href, window.location.origin).pathname.replace(/\/+$/, "") || "/";
		if (linkPath === pagePath) {
			link.setAttribute("aria-current", "page");
		}
	});

	const setTopLevelCurrent = (label) => {
		const topLevelItem = topLevelItems.find((item) => (
			item.querySelector(":scope > a, :scope > button")?.textContent.trim() === label
		));
		topLevelItem?.querySelector(":scope > a, :scope > button")?.setAttribute("aria-current", "page");
	};

	if (aboutPages.has(pagePath)) {
		setTopLevelCurrent("About");
	} else if (trainingPages.has(pagePath)) {
		setTopLevelCurrent("Training");
	} else if (eventPages.has(pagePath)) {
		setTopLevelCurrent("Events");
	} else if (categoryPages[pagePath]) {
		setTopLevelCurrent(categoryPages[pagePath].topLevel);
	}

	const main = document.querySelector("main");
	if (main && pagePath !== "/home") {
		const pageHeading = main.querySelector("h1");
		const pageLabel = pageHeading?.textContent.trim() || document.title.replace("RS Venture Connect Class UK - ", "");
		let categoryLabel = "";
		let categoryHref = "";
		if (aboutPages.has(pagePath)) {
			categoryLabel = "About";
			categoryHref = "/about/";
		} else if (trainingPages.has(pagePath)) {
			categoryLabel = "Training";
			categoryHref = "/training/";
		} else if (eventPages.has(pagePath)) {
			categoryLabel = "Events";
			categoryHref = "/events/";
		}

		const breadcrumb = document.createElement("nav");
		breadcrumb.className = "breadcrumb";
		breadcrumb.setAttribute("aria-label", "Breadcrumb");
		const list = document.createElement("ol");
		const homeItem = document.createElement("li");
		const homeLink = document.createElement("a");
		homeLink.href = "/home/";
		homeLink.textContent = "Home";
		homeItem.append(homeLink);
		list.append(homeItem);

		if (categoryLabel) {
			const categoryItem = document.createElement("li");
			const categoryLink = document.createElement("a");
			categoryLink.href = categoryHref;
			categoryLink.textContent = categoryLabel;
			categoryItem.append(categoryLink);
			list.append(categoryItem);
		}

		const currentItem = document.createElement("li");
		currentItem.setAttribute("aria-current", "page");
		currentItem.textContent = pageLabel;
		list.append(currentItem);
		breadcrumb.append(list);
		main.before(breadcrumb);
	}
});
