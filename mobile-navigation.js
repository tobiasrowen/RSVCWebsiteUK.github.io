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
	const aboutToggle = document.createElement("button");
	const aboutSubmenu = aboutItem?.querySelector(":scope > ul.dropdown");
	const trainingToggle = trainingItem?.querySelector(":scope > button");
	const trainingSubmenu = trainingItem?.querySelector(":scope > ul.dropdown");
	const eventsToggle = eventsItem?.querySelector(":scope > button");
	const eventsSubmenu = eventsItem?.querySelector(":scope > ul.dropdown");

	const navigationId = `primary-navigation-${index + 1}`;
	const toggle = document.createElement("button");
	const icon = document.createElement("span");

	if (
		homeItem && aboutItem && trainingItem && eventsItem && resultsItem && contactItem &&
		aboutLink && aboutSubmenu && trainingToggle && trainingSubmenu && eventsToggle && eventsSubmenu
	) {
		const mobileViewport = window.matchMedia("(max-width: 600px)");
		const submenuToggles = [
			{ button: aboutToggle, submenu: aboutSubmenu, label: "About" },
			{ button: trainingToggle, submenu: trainingSubmenu, label: "Training" },
			{ button: eventsToggle, submenu: eventsSubmenu, label: "Events" },
		];

		aboutToggle.type = "button";
		aboutToggle.textContent = aboutLink.textContent.trim();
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
				aboutSubmenu.prepend(homeItem);
				aboutSubmenu.append(contactItem);
				eventsSubmenu.append(resultsItem);
				submenuToggles.forEach(({ button, submenu }) => {
					button.setAttribute("aria-controls", submenu.id);
				});
				if (aboutLink.parentElement === aboutItem) {
					aboutLink.replaceWith(aboutToggle);
				}
			} else {
				if (aboutToggle.parentElement === aboutItem) {
					aboutToggle.replaceWith(aboutLink);
				}
				menuList.insertBefore(homeItem, aboutItem);
				menuList.append(resultsItem, contactItem);
			}

			submenuToggles.forEach(({ button, submenu }) => {
				submenu.classList.remove("is-open");
				if (!mobileViewport.matches) {
					button.removeAttribute("aria-controls");
					button.removeAttribute("aria-expanded");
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
		if (event.target instanceof HTMLAnchorElement && window.matchMedia("(max-width: 600px)").matches) {
			toggle.setAttribute("aria-expanded", "false");
			toggle.setAttribute("aria-label", "Open navigation menu");
			navigation.classList.remove("is-open");
		}
	});
});
