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
	const resultsItem = getTopLevelItem("Results");
	const contactItem = getTopLevelItem("Contact");
	const eventsItem = getTopLevelItem("Events");
	const aboutSubmenu = aboutItem?.querySelector(":scope > ul.dropdown");
	const eventsSubmenu = eventsItem?.querySelector(":scope > ul.dropdown");

	const navigationId = `primary-navigation-${index + 1}`;
	const toggle = document.createElement("button");
	const icon = document.createElement("span");

	if (homeItem && aboutItem && resultsItem && contactItem && eventsSubmenu && aboutSubmenu) {
		const mobileViewport = window.matchMedia("(max-width: 600px)");
		const arrangeMobileLinks = () => {
			if (mobileViewport.matches) {
				aboutSubmenu.prepend(homeItem);
				aboutSubmenu.append(contactItem);
				eventsSubmenu.append(resultsItem);
			} else {
				menuList.insertBefore(homeItem, aboutItem);
				menuList.append(resultsItem, contactItem);
			}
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
	});

	navigation.addEventListener("click", (event) => {
		if (event.target instanceof HTMLAnchorElement && window.matchMedia("(max-width: 600px)").matches) {
			toggle.setAttribute("aria-expanded", "false");
			toggle.setAttribute("aria-label", "Open navigation menu");
			navigation.classList.remove("is-open");
		}
	});
});
