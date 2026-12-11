document.querySelectorAll(".topbar nav[aria-label='Main navigation']").forEach((navigation, index) => {
	const header = navigation.closest(".topbar");
	if (!header) {
		return;
	}

	const navigationId = `primary-navigation-${index + 1}`;
	const toggle = document.createElement("button");
	const icon = document.createElement("span");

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
