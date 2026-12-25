
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
    menuToggle.textContent =
        navLinks.classList.contains("active") ? "✕" : "☰";
});

document.querySelectorAll("#navLinks a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuToggle.textContent = "☰";
    });
});

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15
});

document.querySelectorAll(".reveal").forEach(element => {
    observer.observe(element);
});

const dateInput = document.getElementById("bookingDate");

const today = new Date();
const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.min = localDate;

const bookingForm = document.getElementById("bookingForm");
const formMessage = document.getElementById("formMessage");

bookingForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const date = dateInput.value;
    const guests = document.getElementById("guests").value;

    if (!name || !email || !phone || !date || !guests) {
        formMessage.textContent = "Please fill in all details.";
        formMessage.style.color = "red";
        return;
    }

    if (date < localDate) {
        formMessage.textContent = "Please select a valid booking date.";
        formMessage.style.color = "red";
        return;
    }

    const booking = {
        name,
        email,
        phone,
        date,
        guests,
        submittedAt: new Date().toISOString()
    };

    try {
        const bookings = JSON.parse(
            localStorage.getItem("bastianBookings") || "[]"
        );

        if (!Array.isArray(bookings)) {
            throw new Error("Invalid booking data");
        }

        bookings.push(booking);

        localStorage.setItem(
            "bastianBookings",
            JSON.stringify(bookings)
        );

        formMessage.style.color = "green";
        formMessage.textContent =
            "Thank you, " + name +
            "! Your booking request has been saved successfully.";

        bookingForm.reset();
        dateInput.min = localDate;

    } catch (error) {
        formMessage.style.color = "red";
        formMessage.textContent =
            "Unable to save booking. Please try again.";
    }
});

const reviewerName = document.getElementById("reviewerName");
const feedbackComment = document.getElementById("feedbackComment");
const feedbackMessage = document.getElementById("feedbackMessage");
const reviewsList = document.getElementById("reviewsList");
const averageRating = document.getElementById("averageRating");
const averageStars = document.getElementById("averageStars");
const reviewCount = document.getElementById("reviewCount");
const feedbackForm = document.getElementById("feedbackForm");

let selectedRating = 0;

document.querySelectorAll(".star").forEach(star => {
    star.addEventListener("click", () => {
        selectedRating = Number(star.dataset.rating);

        document.querySelectorAll(".star").forEach(item => {
            const selected =
                Number(item.dataset.rating) <= selectedRating;

            item.classList.toggle("selected", selected);
            item.textContent = selected ? "★" : "☆";
        });
    });
});

function displayFeedback() {
    let feedbacks = [];

    try {
        feedbacks = JSON.parse(
            localStorage.getItem("bastianFeedback") || "[]"
        );

        if (!Array.isArray(feedbacks)) {
            feedbacks = [];
        }
    } catch (error) {
        feedbacks = [];
    }

    reviewsList.innerHTML = "";

    if (feedbacks.length === 0) {
        averageRating.textContent = "0.0";
        averageStars.textContent = "☆☆☆☆☆";
        reviewCount.textContent = "0 Reviews";
        reviewsList.textContent =
            "No reviews yet. Be the first to share your experience!";
        return;
    }

    const total = feedbacks.reduce(
        (sum, item) => sum + Number(item.rating || 0), 0
    );

    const average = total / feedbacks.length;

    averageRating.textContent = average.toFixed(1);

    averageStars.textContent =
        "★".repeat(Math.round(average)) +
        "☆".repeat(5 - Math.round(average));

    reviewCount.textContent =
        feedbacks.length +
        (feedbacks.length === 1 ? " Review" : " Reviews");

    feedbacks.slice().reverse().forEach(item => {
        const card = document.createElement("div");
        card.className = "review-card";

        const name = document.createElement("h4");
        name.textContent = item.name;

        const stars = document.createElement("div");
        stars.className = "review-stars";
        stars.textContent =
            "★".repeat(Number(item.rating)) +
            "☆".repeat(5 - Number(item.rating));

        const comment = document.createElement("p");
        comment.textContent = item.comment;

        const date = document.createElement("small");
        date.textContent = item.date;

        card.append(name, stars, comment, date);
        reviewsList.appendChild(card);
    });
}

feedbackForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = reviewerName.value.trim();
    const comment = feedbackComment.value.trim();

    if (!name || !comment || selectedRating < 1 || selectedRating > 5) {
        feedbackMessage.style.color = "red";
        feedbackMessage.textContent =
            "Please enter your name, select a rating and write feedback.";
        return;
    }

    try {
        const feedbacks = JSON.parse(
            localStorage.getItem("bastianFeedback") || "[]"
        );

        if (!Array.isArray(feedbacks)) {
            throw new Error("Invalid feedback data");
        }

        feedbacks.push({
            name,
            rating: selectedRating,
            comment,
            date: new Date().toLocaleDateString()
        });

        localStorage.setItem(
            "bastianFeedback",
            JSON.stringify(feedbacks)
        );

        feedbackMessage.style.color = "green";
        feedbackMessage.textContent =
            "Thank you! Your feedback has been submitted successfully.";

        feedbackForm.reset();
        selectedRating = 0;

        document.querySelectorAll(".star").forEach(star => {
            star.classList.remove("selected");
            star.textContent = "☆";
        });

        displayFeedback();

    } catch (error) {
        feedbackMessage.style.color = "red";
        feedbackMessage.textContent =
            "Unable to save feedback. Please try again.";
    }
});

displayFeedback();
