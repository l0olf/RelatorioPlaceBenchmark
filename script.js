// script.js

document.addEventListener("DOMContentLoaded", () => {
  const presentation = document.querySelector("#presentation");
  const slidesWrapper = document.querySelector(".slides-wrapper");
  const controls = document.querySelector(".slide-controls");
  const prevButton = document.querySelector("[data-prev]");
  const nextButton = document.querySelector("[data-next]");
  const currentSlideEl = document.querySelector("[data-current-slide]");
  const totalSlidesEl = document.querySelector("[data-total-slides]");

  if (!presentation || !slidesWrapper) return;

  let slides = Array.from(document.querySelectorAll(".slide"));
  let currentIndex = Math.max(
    0,
    slides.findIndex((slide) => slide.classList.contains("is-active"))
  );

  if (currentIndex === -1) currentIndex = 0;

  const bottomTriggerHeight = 18;
  let hideControlsTimeout = null;

  injectControllerStyles();
  updateSlides();

  function formatNumber(number) {
    return String(number).padStart(2, "0");
  }

  function refreshSlides() {
    slides = Array.from(document.querySelectorAll(".slide"));

    if (currentIndex > slides.length - 1) {
      currentIndex = Math.max(0, slides.length - 1);
    }

    updateSlides();
  }

  function updateSlides() {
    if (!slides.length) return;

    slides.forEach((slide, index) => {
      slide.classList.toggle("is-active", index === currentIndex);
      slide.setAttribute("aria-hidden", index === currentIndex ? "false" : "true");
    });

    if (currentSlideEl) {
      currentSlideEl.textContent = formatNumber(currentIndex + 1);
    }

    if (totalSlidesEl) {
      totalSlidesEl.textContent = formatNumber(slides.length);
    }

    updateButtons();
  }

  function updateButtons() {
    if (!prevButton || !nextButton) return;

    prevButton.disabled = currentIndex === 0;
    nextButton.disabled = currentIndex === slides.length - 1;

    prevButton.classList.toggle("is-disabled", currentIndex === 0);
    nextButton.classList.toggle("is-disabled", currentIndex === slides.length - 1);
  }

  function goToSlide(index) {
    if (!slides.length) return;

    const nextIndex = Math.min(Math.max(index, 0), slides.length - 1);

    if (nextIndex === currentIndex) return;

    currentIndex = nextIndex;
    updateSlides();
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  if (nextButton) {
    nextButton.addEventListener("click", nextSlide);
  }

  if (prevButton) {
    prevButton.addEventListener("click", prevSlide);
  }

  document.addEventListener("keydown", (event) => {
    const tagName = document.activeElement?.tagName?.toLowerCase();
    const isTyping =
      tagName === "input" ||
      tagName === "textarea" ||
      document.activeElement?.isContentEditable;

    if (isTyping) return;

    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      nextSlide();
    }

    if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      prevSlide();
    }

    if (event.key === "Home") {
      event.preventDefault();
      goToSlide(0);
    }

    if (event.key === "End") {
      event.preventDefault();
      goToSlide(slides.length - 1);
    }
  });

  document.addEventListener("mousemove", (event) => {
    const isAtBottom = event.clientY >= window.innerHeight - bottomTriggerHeight;

    if (isAtBottom) {
      showControls();
    } else {
      scheduleHideControls();
    }
  });

  if (controls) {
    controls.addEventListener("mouseenter", showControls);
    controls.addEventListener("mouseleave", scheduleHideControls);
  }

  function showControls() {
    if (!controls) return;

    clearTimeout(hideControlsTimeout);
    controls.classList.add("is-visible");
  }

  function scheduleHideControls() {
    if (!controls) return;

    clearTimeout(hideControlsTimeout);

    hideControlsTimeout = setTimeout(() => {
      controls.classList.remove("is-visible");
    }, 420);
  }

  const observer = new MutationObserver(() => {
    refreshSlides();
  });

  observer.observe(slidesWrapper, {
    childList: true,
    subtree: true
  });

  function injectControllerStyles() {
    const styleId = "presentation-controller-js-styles";

    if (document.getElementById(styleId)) return;

    const style = document.createElement("style");
    style.id = styleId;

    style.textContent = `
      .slide-controls {
        opacity: 0;
        pointer-events: none;
        transform: translateX(-50%) translateY(18px) scale(0.92);
        transition:
          opacity 0.18s ease,
          transform 0.18s ease;
      }

      .slide-controls.is-visible {
        opacity: 1;
        pointer-events: auto;
        transform: translateX(-50%) translateY(0) scale(1);
      }

      .control-button.is-disabled,
      .control-button:disabled {
        opacity: 0.38;
        cursor: not-allowed;
        transform: none;
      }

      .control-button.is-disabled:hover,
      .control-button:disabled:hover {
        background: var(--paper);
        color: var(--text);
        border-color: var(--line);
      }

      .slide.is-active {
        animation: slideFadeIn 0.24s ease both;
      }

      @keyframes slideFadeIn {
        from {
          opacity: 0;
          transform: translateY(8px) scale(0.995);
        }

        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `;

    document.head.appendChild(style);
  }
});

const tutorial = document.querySelector("[data-tutorial]");
const startPresentationButton = document.querySelector("[data-start-presentation]");

if (tutorial) {
  document.body.classList.add("tutorial-open");
}

async function enterFullscreen() {
  const target = document.documentElement;

  try {
    if (target.requestFullscreen) {
      await target.requestFullscreen();
    } else if (target.webkitRequestFullscreen) {
      await target.webkitRequestFullscreen();
    } else if (target.msRequestFullscreen) {
      await target.msRequestFullscreen();
    }
  } catch (error) {
    console.warn("Não foi possível iniciar em tela cheia:", error);
  }
}

function closeTutorial() {
  if (!tutorial) return;

  tutorial.classList.add("is-hidden");
  tutorial.setAttribute("aria-hidden", "true");
  document.body.classList.remove("tutorial-open");

  if (typeof showControls === "function") {
    showControls();

    setTimeout(() => {
      if (typeof scheduleHideControls === "function") {
        scheduleHideControls();
      }
    }, 900);
  }
}

if (startPresentationButton) {
  startPresentationButton.addEventListener("click", async () => {
    await enterFullscreen();
    closeTutorial();
  });
}