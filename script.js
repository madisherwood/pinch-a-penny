
// =========================================
// PINCH A PENNY LAKEWOOD RANCH
// Main JavaScript File
// =========================================

"use strict";

document.addEventListener("DOMContentLoaded", function () {

    initializeNavigation();
    initializeProductFilters();
    initializePoolCalculator();
    initializeMaintenanceChecklist();
    initializeFAQ();
    initializeServiceButtons();
    initializeContactForm();
    initializeBackToTop();
    updateStoreStatus();
    updateCopyrightYear();

    // Refresh store status every minute.
    setInterval(updateStoreStatus, 60000);

});


// =========================================
// 1. MOBILE NAVIGATION
// =========================================

function initializeNavigation() {

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const links = navLinks.querySelectorAll("a");

    function closeMenu() {

        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.innerHTML = "&#9776;";

    }

    menuToggle.addEventListener("click", function () {

        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.innerHTML = isOpen
            ? "&times;"
            : "&#9776;";

    });

    // Close the mobile menu when a link is selected.
    links.forEach(function (link) {

        link.addEventListener("click", closeMenu);

    });

    // Allow keyboard users to close the menu.
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeMenu();
        }

    });

    // Close menu when clicking outside navigation.
    document.addEventListener("click", function (event) {

        if (
            !navLinks.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            closeMenu();
        }

    });

    window.addEventListener("resize", function () {

        if (window.innerWidth > 850) {
            closeMenu();
        }

    });

}


// =========================================
// 2. PRODUCT CATEGORY FILTERING
// =========================================

function initializeProductFilters() {

    const filterButtons =
        document.querySelectorAll(".filter-button");

    const productCards =
        document.querySelectorAll(".product-card");

    filterButtons.forEach(function (button) {

        button.setAttribute(
            "aria-pressed",
            String(button.classList.contains("active"))
        );

        button.addEventListener("click", function () {

            const selectedCategory = button.dataset.filter;

            // Remove the active state from other buttons.
            filterButtons.forEach(function (item) {

                item.classList.remove("active");
                item.setAttribute("aria-pressed", "false");

            });

            button.classList.add("active");
            button.setAttribute("aria-pressed", "true");

            // Display products matching the category.
            productCards.forEach(function (card) {

                const productCategory = card.dataset.category;

                const shouldDisplay =
                    selectedCategory === "all" ||
                    productCategory === selectedCategory;

                card.hidden = !shouldDisplay;

            });

        });

    });

}


// =========================================
// 3. POOL VOLUME CALCULATOR
// =========================================

function initializePoolCalculator() {

    const calculator =
        document.getElementById("poolCalculator");

    const poolShape =
        document.getElementById("poolShape");

    const poolLength =
        document.getElementById("poolLength");

    const poolWidth =
        document.getElementById("poolWidth");

    const poolDepth =
        document.getElementById("poolDepth");

    const widthGroup =
        document.getElementById("widthGroup");

    const lengthLabel =
        document.getElementById("lengthLabel");

    const result =
        document.getElementById("calculatorResult");

    // Change input fields depending on pool shape.
    poolShape.addEventListener("change", function () {

        if (poolShape.value === "round") {

            widthGroup.hidden = true;
            poolWidth.required = false;
            poolWidth.disabled = true;

            lengthLabel.textContent = "Diameter (feet)";
            poolLength.placeholder = "Enter diameter";

        } else {

            widthGroup.hidden = false;
            poolWidth.required = true;
            poolWidth.disabled = false;

            lengthLabel.textContent = "Length (feet)";
            poolLength.placeholder = "Enter length";

        }

        result.textContent =
            "Your estimated pool volume will appear here.";

    });

    calculator.addEventListener("submit", function (event) {

        event.preventDefault();

        const shape = poolShape.value;
        const length = Number(poolLength.value);
        const width = Number(poolWidth.value);
        const depth = Number(poolDepth.value);

        let cubicFeet = 0;

        // Validate all required dimensions.
        if (
            !Number.isFinite(length) ||
            !Number.isFinite(depth) ||
            length <= 0 ||
            depth <= 0
        ) {

            result.textContent =
                "Please enter valid positive dimensions.";

            return;

        }

        if (
            shape !== "round" &&
            (!Number.isFinite(width) || width <= 0)
        ) {

            result.textContent =
                "Please enter a valid pool width.";

            return;

        }

        // Calculate cubic feet based on pool shape.
        switch (shape) {

            case "rectangle":

                cubicFeet = length * width * depth;
                break;

            case "round":

                const radius = length / 2;

                cubicFeet =
                    Math.PI * radius * radius * depth;

                break;

            case "oval":

                cubicFeet =
                    Math.PI *
                    (length / 2) *
                    (width / 2) *
                    depth;

                break;

            default:

                result.textContent =
                    "Please select a valid pool shape.";

                return;

        }

        // One cubic foot contains approximately 7.48052 gallons.
        const gallons = cubicFeet * 7.48052;

        if (!Number.isFinite(gallons)) {

            result.textContent =
                "The dimensions entered are too large.";

            return;

        }

        const formattedGallons =
            Math.round(gallons).toLocaleString("en-US");

        result.innerHTML =
            "Estimated Pool Volume" +
            "<strong>" + formattedGallons + "</strong>" +
            "Gallons of Water";

    });

}


// =========================================
// 4. MAINTENANCE CHECKLIST
// =========================================

function initializeMaintenanceChecklist() {

    const tasks = Array.from(
        document.querySelectorAll(".maintenance-task")
    );

    const progressBar =
        document.getElementById("progressBar");

    const progressText =
        document.getElementById("progressText");

    const resetButton =
        document.getElementById("resetChecklist");

    const storageKey = "pinchAPennyMaintenanceTasks";

    // Restore previously saved checklist selections.
    try {

        const savedTasks = JSON.parse(
            localStorage.getItem(storageKey) || "[]"
        );

        if (Array.isArray(savedTasks)) {

            tasks.forEach(function (task, index) {

                task.checked = savedTasks[index] === true;

            });

        }

    } catch (error) {

        console.warn("Checklist storage is unavailable.");

    }

    function updateProgress() {

        let completedTasks = 0;

        tasks.forEach(function (task) {

            if (task.checked) {

                completedTasks++;

                task.parentElement.classList.add("completed");

            } else {

                task.parentElement.classList.remove("completed");

            }

        });

        const percentage =
            (completedTasks / tasks.length) * 100;

        progressBar.style.width = percentage + "%";

        progressText.textContent =
            completedTasks +
            " of " +
            tasks.length +
            " tasks completed (" +
            Math.round(percentage) +
            "%)";

        if (completedTasks === tasks.length) {

            progressText.textContent =
                "Great job! All maintenance tasks completed.";

        }

        // Save the current checklist in the browser.
        const taskStates = tasks.map(function (task) {

            return task.checked;

        });

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(taskStates)
            );

        } catch (error) {

            console.warn("Unable to save checklist.");

        }

    }

    tasks.forEach(function (task) {

        task.addEventListener("change", updateProgress);

    });

    resetButton.addEventListener("click", function () {

        tasks.forEach(function (task) {

            task.checked = false;

        });

        updateProgress();

    });

    updateProgress();

}


// =========================================
// 5. FAQ ACCORDION
// =========================================

function initializeFAQ() {

    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach(function (item, index) {

        const question = item.querySelector(".faq-question");
        const answer = item.querySelector(".faq-answer");
        const symbol = question.querySelector("span");

        answer.id = "faq-answer-" + index;

        question.setAttribute(
            "aria-controls",
            answer.id
        );

        question.addEventListener("click", function () {

            const wasOpen = item.classList.contains("active");

            // Close all other FAQ items.
            faqItems.forEach(function (otherItem) {

                otherItem.classList.remove("active");

                const otherQuestion =
                    otherItem.querySelector(".faq-question");

                const otherAnswer =
                    otherItem.querySelector(".faq-answer");

                otherQuestion.setAttribute(
                    "aria-expanded",
                    "false"
                );

                otherQuestion.querySelector("span")
                    .textContent = "+";

                otherAnswer.hidden = true;

            });

            // Open the selected question.
            if (!wasOpen) {

                item.classList.add("active");

                question.setAttribute(
                    "aria-expanded",
                    "true"
                );

                answer.hidden = false;
                symbol.textContent = "\u2212";

            }

        });

    });

}


// =========================================
// 6. SERVICE SELECTION BUTTONS
// =========================================

function initializeServiceButtons() {

    const serviceButtons =
        document.querySelectorAll(".service-button");

    const serviceType =
        document.getElementById("serviceType");

    const contactSection =
        document.getElementById("contact");

    serviceButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const selectedService = button.dataset.service;

            // Automatically select the requested service.
            serviceType.value = selectedService;

            // Scroll the customer to the contact form.
            contactSection.scrollIntoView({
                behavior: "smooth"
            });

            serviceType.focus({
                preventScroll: true
            });

        });

    });

}


// =========================================
// 7. SERVICE REQUEST FORM VALIDATION
// =========================================

function initializeContactForm() {

    const serviceForm =
        document.getElementById("serviceForm");

    const formMessage =
        document.getElementById("formMessage");

    serviceForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name =
            document.getElementById("customerName")
                .value.trim();

        const email =
            document.getElementById("customerEmail")
                .value.trim();

        const phone =
            document.getElementById("customerPhone")
                .value.trim();

        const service =
            document.getElementById("serviceType").value;

        const message =
            document.getElementById("customerMessage")
                .value.trim();

        formMessage.className = "";
        formMessage.textContent = "";

        // Validate the customer's name.
        if (name.length < 2) {

            showFormError(
                "Please enter your full name."
            );

            return;

        }

        // Validate email address.
        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            showFormError(
                "Please enter a valid email address."
            );

            return;

        }

        // Remove formatting from the phone number.
        const phoneDigits = phone.replace(/\D/g, "");

        const validPhone =
            phoneDigits.length === 10 ||
            (
                phoneDigits.length === 11 &&
                phoneDigits.startsWith("1")
            );

        if (!validPhone) {

            showFormError(
                "Please enter a valid US phone number."
            );

            return;

        }

        // Validate service selection.
        if (service === "") {

            showFormError(
                "Please select the service you need."
            );

            return;

        }

        // Validate the customer's message.
        if (message.length < 5) {

            showFormError(
                "Please provide additional information about your pool."
            );

            return;

        }

        // Create a service request object.
        const serviceRequest = {

            customerName: name,
            customerEmail: email,
            customerPhone: phone,
            requestedService: service,
            additionalInformation: message,
            dateCreated: new Date().toLocaleDateString()

        };

        // Generate a readable request summary.
        const requestSummary =
            "POOL SERVICE REQUEST\n\n" +
            "Name: " + serviceRequest.customerName + "\n" +
            "Email: " + serviceRequest.customerEmail + "\n" +
            "Phone: " + serviceRequest.customerPhone + "\n" +
            "Service: " + serviceRequest.requestedService + "\n" +
            "Date: " + serviceRequest.dateCreated + "\n\n" +
            "Additional Information:\n" +
            serviceRequest.additionalInformation;

        formMessage.className = "success";

        const confirmation = document.createElement("p");

        confirmation.textContent =
            "Thank you, " + name +
            "! Your service request is ready. " +
            "Please contact our store to submit your request.";

        const summary = document.createElement("p");

        summary.textContent = requestSummary;

        const downloadButton = document.createElement("button");

        downloadButton.type = "button";

        downloadButton.className =
            "btn btn-primary full-width";

        downloadButton.textContent =
            "Download Request Summary";

        downloadButton.addEventListener("click", function () {

            downloadRequest(requestSummary);

        });

        formMessage.appendChild(confirmation);
        formMessage.appendChild(summary);
        formMessage.appendChild(downloadButton);

    });

    function showFormError(message) {

        formMessage.className = "error";
        formMessage.textContent = message;

    }

}


// =========================================
// 8. DOWNLOAD SERVICE REQUEST
// =========================================

function downloadRequest(requestSummary) {

    const file = new Blob(
        [requestSummary],
        { type: "text/plain" }
    );

    const fileURL = URL.createObjectURL(file);

    const downloadLink = document.createElement("a");

    downloadLink.href = fileURL;
    downloadLink.download = "pool-service-request.txt";

    document.body.appendChild(downloadLink);

    downloadLink.click();
    downloadLink.remove();

    setTimeout(function () {

        URL.revokeObjectURL(fileURL);

    }, 1000);

}


// =========================================
// 9. DYNAMIC STORE HOURS
// =========================================

function updateStoreStatus() {

    const storeStatus =
        document.getElementById("storeStatus");

    // Use Florida's Eastern time zone regardless
    // of the customer's current location.
    const formatter = new Intl.DateTimeFormat("en-US", {

        timeZone: "America/New_York",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"

    });

    const parts = formatter.formatToParts(new Date());

    const timeParts = {};

    parts.forEach(function (part) {

        timeParts[part.type] = part.value;

    });

    const day = timeParts.weekday;

    const currentMinutes =
        Number(timeParts.hour) * 60 +
        Number(timeParts.minute);

    const storeHours = {

        Mon: { open: 540, close: 1080 },
        Tue: { open: 540, close: 1080 },
        Wed: { open: 540, close: 1080 },
        Thu: { open: 540, close: 1080 },
        Fri: { open: 540, close: 1080 },
        Sat: { open: 540, close: 1020 },
        Sun: { open: 600, close: 900 }

    };

    const todayHours = storeHours[day];

    const isOpen =
        currentMinutes >= todayHours.open &&
        currentMinutes < todayHours.close;

    if (isOpen) {

        storeStatus.className = "open";

        storeStatus.textContent =
            "\u25CF Open according to regular store hours";

    } else {

        storeStatus.className = "closed";

        storeStatus.textContent =
            "\u25CF Closed according to regular store hours";

    }

    storeStatus.title =
        "Holiday hours and special closures may vary.";

}


// =========================================
// 10. BACK TO TOP BUTTON
// =========================================

function initializeBackToTop() {

    const backToTop =
        document.getElementById("backToTop");

    window.addEventListener("scroll", function () {

        if (window.scrollY > 400) {

            backToTop.classList.add("visible");

        } else {

            backToTop.classList.remove("visible");

        }

    }, { passive: true });

    backToTop.addEventListener("click", function () {

        window.scrollTo({

            top: 0,
            behavior: "smooth"

        });

    });

}


// =========================================
// 11. AUTOMATIC COPYRIGHT YEAR
// =========================================

function updateCopyrightYear() {

    document.getElementById("currentYear").textContent =
        new Date().getFullYear();

}
