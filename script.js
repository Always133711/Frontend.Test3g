const works = Array.from({ length: 6 }, (_, index) => ({
  number: index + 1,
  title: "Lorem ipsum dolor sit amet consectetur.",
}));

initMobileMenu();
initPopup();
initContactForms();
initTextureSlider();
renderDynamicContent();
initCopyButtons();
initBlueprintScene();

function initMobileMenu() {
  const toggle = document.querySelector(".burger-toggle");
  const menu = document.querySelector("#mobileMenu");

  if (!toggle || !menu) return;

  const closeMenu = () => {
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("is-open");
    menu.setAttribute("aria-hidden", String(!isOpen));
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a, button[data-popup-open]")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!menu.classList.contains("is-open")) return;
    if (event.target.closest(".site-header")) return;
    closeMenu();
  });
}

function initPopup() {
  const popup = document.querySelector("[data-popup]");
  const openButtons = document.querySelectorAll("[data-popup-open]");
  const closeButton = document.querySelector("[data-popup-close]");

  if (!popup || openButtons.length === 0) return;

  const openPopup = () => {
    popup.classList.add("is-open");
    popup.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    popup.querySelector("input")?.focus();
  };

  const closePopup = () => {
    popup.classList.remove("is-open");
    popup.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  };

  openButtons.forEach((button) => button.addEventListener("click", openPopup));
  closeButton?.addEventListener("click", closePopup);

  popup.addEventListener("click", (event) => {
    if (event.target === popup) closePopup();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePopup();
  });
}

function initContactForms() {
  document.querySelectorAll("[data-contact-form]").forEach((form) => {
    const message = form.querySelector("[data-form-message]");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const phone = String(formData.get("phone") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const name = String(formData.get("name") || "").trim();

      const fields = {
        phone: form.elements.phone,
        email: form.elements.email,
        name: form.elements.name,
      };

      Object.values(fields).forEach((field) => field.classList.remove("is-invalid"));

      const invalid = [];
      if (!/^\+?[\d\s().-]{7,}$/.test(phone)) invalid.push(fields.phone);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalid.push(fields.email);
      if (name.length < 3) invalid.push(fields.name);

      invalid.forEach((field) => field.classList.add("is-invalid"));

      if (invalid.length) {
        message.textContent = "Check highlighted fields.";
        invalid[0].focus();
        return;
      }

      message.textContent = "Validated. Demo mode.";
      form.reset();
    });
  });
}

function initTextureSlider() {
  const slider = document.querySelector("[data-slider]");
  if (!slider) return;

  const track = slider.querySelector("[data-slider-track]");
  const originalSlides = Array.from(slider.querySelectorAll("[data-slide]"));
  const dots = Array.from(slider.querySelectorAll("[data-slider-dot]"));
  const prev = slider.querySelector("[data-slider-prev]");
  const next = slider.querySelector("[data-slider-next]");
  const mobileQuery = window.matchMedia("(max-width: 720px)");

  if (!track || originalSlides.length < 2) return;

  let order = [...originalSlides];
  let isAnimating = false;
  let isPointerDown = false;
  let pointerId = null;
  let dragStartX = 0;
  let dragStep = 0;
  let dragBuffer = 0;
  let dragBaseTransform = 0;
  let didDrag = false;
  let suppressNextClick = false;
  const dragStartDistance = 10;
  const transitionSnapTolerance = 0.5;
  const transitionFallbackDelay = 800;

  originalSlides.forEach((slide, index) => {
    slide.dataset.slideIndex = String(index);
  });

  const getActiveSlide = () => order[Math.floor(order.length / 2)] || order[0];

  const getStep = () => {
    const slide = track.querySelector("[data-slide]");
    if (!slide) return 0;

    const gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const width = parseFloat(window.getComputedStyle(slide).width) || slide.offsetWidth;
    return width + gap;
  };

  const setActiveSlide = (activeSlide) => {
    const activeIndex = Number(activeSlide?.dataset.slideIndex || 0);

    track.querySelectorAll("[data-slide]").forEach((slide) => {
      slide.classList.toggle("is-active", slide === activeSlide);
    });

    dots.forEach((dot, index) => {
      const isActive = index === activeIndex;
      dot.classList.toggle("is-active", isActive);
      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  };

  const update = () => {
    setActiveSlide(getActiveSlide());
  };

  const onTrackTransitionEnd = (callback) => {
    let isDone = false;

    const complete = () => {
      if (isDone) return;

      isDone = true;
      window.clearTimeout(fallback);
      track.removeEventListener("transitionend", finish);
      track.removeEventListener("transitioncancel", finish);
      callback();
    };

    const finish = (event) => {
      if (event.target !== track) return;
      complete();
    };

    const fallback = window.setTimeout(complete, transitionFallbackDelay);
    track.addEventListener("transitionend", finish);
    track.addEventListener("transitioncancel", finish);
  };

  const clearDragState = () => {
    dragStep = 0;
    dragBuffer = 0;
  };

  const rotateOrder = (steps) => {
    const length = order.length;
    const shift = ((steps % length) + length) % length;
    if (!shift) return;

    order = [...order.slice(-shift), ...order.slice(0, -shift)];
  };

  const renderOrder = () => {
    track.classList.add("is-resetting");
    track.replaceChildren(...order);
    track.classList.remove("is-animating", "is-dragging");
    track.style.transform = mobileQuery.matches ? `translateX(-${getStep()}px)` : "";
    update();
    void track.offsetWidth;
    requestAnimationFrame(() => {
      track.classList.remove("is-resetting");
    });
  };

  const getSlideByPosition = (position) => {
    const length = order.length;
    return order[((position % length) + length) % length];
  };

  const getRequiredDragBuffer = (offset) => {
    if (!dragStep) return 1;
    return Math.ceil(Math.abs(offset) / dragStep) + 1;
  };

  const getInlineTranslateX = () => {
    const match = track.style.transform.match(/translateX\((-?\d+(?:\.\d+)?)px\)/);
    return match ? Number(match[1]) : 0;
  };

  const getClosestSlideToCenter = (targetTransform = getInlineTranslateX()) => {
    const sliderRect = slider.getBoundingClientRect();
    const sliderCenter = sliderRect.left + sliderRect.width / 2;
    const currentTransform = getInlineTranslateX();
    const transformOffset = targetTransform - currentTransform;
    const slides = Array.from(track.querySelectorAll("[data-slide]"));

    return slides.reduce((closest, slide) => {
      const rect = slide.getBoundingClientRect();
      const slideCenter = rect.left + rect.width / 2 + transformOffset;
      const distance = Math.abs(slideCenter - sliderCenter);

      if (!closest || distance < closest.distance) {
        return { slide, distance };
      }

      return closest;
    }, null)?.slide || getActiveSlide();
  };

  const cloneSlide = (slide) => {
    const clone = slide.cloneNode(true);
    clone.classList.remove("is-active");
    return clone;
  };

  const prepareDragTrack = (step, buffer = 1) => {
    const leftClones = Array.from({ length: buffer }, (_, index) => {
      return cloneSlide(getSlideByPosition(index - buffer));
    });
    const rightClones = Array.from({ length: buffer }, (_, index) => {
      return cloneSlide(getSlideByPosition(index));
    });

    dragBuffer = buffer;
    dragBaseTransform = -(buffer + (mobileQuery.matches ? 1 : 0)) * step;
    track.classList.remove("is-animating");
    track.classList.add("is-dragging");
    track.replaceChildren(...leftClones, ...order, ...rightClones);
    track.style.transform = `translateX(${dragBaseTransform}px)`;
    update();
  };

  const ensureDragBuffer = (offset) => {
    const requiredBuffer = getRequiredDragBuffer(offset);
    if (requiredBuffer <= dragBuffer) return;

    if (!dragBuffer) {
      prepareDragTrack(dragStep, requiredBuffer);
      return;
    }

    const previousBuffer = dragBuffer;
    const addedBuffer = requiredBuffer - previousBuffer;
    const leftClones = Array.from({ length: addedBuffer }, (_, index) => {
      return cloneSlide(getSlideByPosition(index - requiredBuffer));
    });
    const rightClones = Array.from({ length: addedBuffer }, (_, index) => {
      return cloneSlide(getSlideByPosition(previousBuffer + index));
    });

    track.prepend(...leftClones);
    track.append(...rightClones);
    dragBuffer = requiredBuffer;
    dragBaseTransform -= addedBuffer * dragStep;
    track.style.transform = `translateX(${dragBaseTransform + offset}px)`;
  };

  const animateDragTo = (targetTransform, onFinish = renderOrder) => {
    isAnimating = true;
    track.classList.remove("is-dragging");

    if (Math.abs(getInlineTranslateX() - targetTransform) < transitionSnapTolerance) {
      track.classList.remove("is-animating");
      track.style.transform = `translateX(${targetTransform}px)`;
      isAnimating = false;
      onFinish();
      return;
    }

    void track.offsetWidth;
    track.classList.add("is-animating");
    track.style.transform = `translateX(${targetTransform}px)`;

    onTrackTransitionEnd(() => {
      isAnimating = false;
      onFinish();
    });
  };

  const moveMobile = (direction) => {
    isAnimating = true;
    const step = getStep();

    track.classList.remove("is-animating");
    track.style.transform = `translateX(-${step}px)`;
    void track.offsetWidth;
    track.classList.add("is-animating");

    if (direction === "next") {
      rotateOrder(1);
      update();
      track.style.transform = "translateX(0)";
    } else {
      rotateOrder(-1);
      update();
      track.style.transform = `translateX(-${step * 2}px)`;
    }

    onTrackTransitionEnd(() => {
      isAnimating = false;
      renderOrder();
    });
  };

  const moveCarousel = (direction) => {
    if (isAnimating) return;
    if (mobileQuery.matches) {
      moveMobile(direction);
      return;
    }

    isAnimating = true;
    const step = getStep();

    track.classList.remove("is-animating");
    track.style.transform = direction === "next" ? `translateX(-${step}px)` : "translateX(0)";

    if (direction === "next") {
      const clone = order.at(-1).cloneNode(true);
      clone.classList.remove("is-active");
      track.replaceChildren(clone, ...order);
      rotateOrder(1);
    } else {
      const clone = order[0].cloneNode(true);
      clone.classList.remove("is-active");
      track.replaceChildren(...order, clone);
      rotateOrder(-1);
    }

    void track.offsetWidth;
    update();
    track.classList.add("is-animating");
    track.style.transform = direction === "next" ? "translateX(0)" : `translateX(-${step}px)`;

    onTrackTransitionEnd(() => {
      isAnimating = false;
      renderOrder();
    });
  };

  const focusSlideAt = (position) => {
    if (position < 0 || position === 1) return;
    moveCarousel(position === 0 ? "next" : "prev");
  };

  const startDrag = (event) => {
    if (isAnimating || (event.pointerType === "mouse" && event.button !== 0)) return;

    isPointerDown = true;
    pointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStep = getStep();
    dragBuffer = 0;
    didDrag = false;
    suppressNextClick = false;
  };

  const drag = (event) => {
    if (!isPointerDown || event.pointerId !== pointerId) return;

    const offset = event.clientX - dragStartX;

    if (!didDrag && Math.abs(offset) >= dragStartDistance) {
      didDrag = true;
      prepareDragTrack(dragStep, getRequiredDragBuffer(offset));
      track.setPointerCapture?.(pointerId);
    }

    if (!didDrag) {
      return;
    }

    event.preventDefault();

    ensureDragBuffer(offset);

    track.style.transform = `translateX(${dragBaseTransform + offset}px)`;
    setActiveSlide(getClosestSlideToCenter());
  };

  const endDrag = (event) => {
    if (!isPointerDown || event.pointerId !== pointerId) return;

    const offset = event.clientX - dragStartX;
    const step = dragStep || getStep();
    const threshold = Math.min(100, Math.max(36, step * 0.18));
    const moveCount = Math.max(1, Math.round(Math.abs(offset) / step));

    isPointerDown = false;
    pointerId = null;
    if (track.hasPointerCapture?.(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }

    if (!didDrag) {
      clearDragState();
      return;
    }

    suppressNextClick = true;
    ensureDragBuffer(offset);
    track.style.transform = `translateX(${dragBaseTransform + offset}px)`;

    if (Math.abs(offset) < threshold) {
      setActiveSlide(getClosestSlideToCenter(dragBaseTransform));
      clearDragState();
      animateDragTo(dragBaseTransform);
      return;
    }

    if (offset > 0) {
      const targetTransform = dragBaseTransform + moveCount * step;
      rotateOrder(moveCount);
      setActiveSlide(getClosestSlideToCenter(targetTransform));
      clearDragState();
      animateDragTo(targetTransform);
    } else {
      const targetTransform = dragBaseTransform - moveCount * step;
      rotateOrder(-moveCount);
      setActiveSlide(getClosestSlideToCenter(targetTransform));
      clearDragState();
      animateDragTo(targetTransform);
    }
  };

  prev?.addEventListener("click", () => moveCarousel("next"));
  next?.addEventListener("click", () => moveCarousel("prev"));

  track.addEventListener("pointerdown", startDrag);
  track.addEventListener("pointermove", drag);
  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);

  track.addEventListener("click", (event) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      event.preventDefault();
      return;
    }

    const clickedSlide = event.target.closest("[data-slide]");
    if (!clickedSlide || isAnimating) return;

    focusSlideAt(order.indexOf(clickedSlide));
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      const targetPosition = order.findIndex((slide) => Number(slide.dataset.slideIndex) === index);
      focusSlideAt(targetPosition);
    });
  });

  window.addEventListener("resize", () => {
    if (!isAnimating) renderOrder();
  });

  renderOrder();
}

function renderDynamicContent() {
  const worksGrid = document.querySelector('[data-dynamic="works"]');
  if (worksGrid) {
    worksGrid.innerHTML = works
      .map(
        (work) => `
          <article class="work-card">
            <span class="work-number">${work.number}</span>
            <h3>${work.title}</h3>
          </article>
        `,
      )
      .join("");
  }
}

function initCopyButtons() {
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy");
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        button.dataset.originalText ??= button.innerHTML;
        button.innerHTML = "Copied";
        window.setTimeout(() => {
          button.innerHTML = button.dataset.originalText;
        }, 1200);
      } catch {
        button.dataset.originalText ??= button.innerHTML;
        button.innerHTML = "Copy unavailable";
        window.setTimeout(() => {
          button.innerHTML = button.dataset.originalText;
        }, 1200);
      }
    });
  });
}

async function initBlueprintScene() {
  const host = document.querySelector("[data-blueprint-scene]");
  if (!host) return;

  const status = host.querySelector("[data-scene-status]");

  try {
    const THREE = await import("three");
    const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
    const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 100);
    camera.position.set(0, 1.35, 6.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;
    controls.target.set(0, 0, 0);

    const stopIntroRotation = () => {
      controls.autoRotate = false;
      controls.removeEventListener("start", stopIntroRotation);
      renderer.domElement.removeEventListener("pointerdown", stopIntroRotation);
      renderer.domElement.removeEventListener("touchstart", stopIntroRotation);
      renderer.domElement.removeEventListener("wheel", stopIntroRotation);
    };

    controls.addEventListener("start", stopIntroRotation);
    renderer.domElement.addEventListener("pointerdown", stopIntroRotation);
    renderer.domElement.addEventListener("touchstart", stopIntroRotation);
    renderer.domElement.addEventListener("wheel", stopIntroRotation);

    scene.add(new THREE.AmbientLight(0xffffff, 1.6));

    const keyLight = new THREE.DirectionalLight(0xadcaff, 2.2);
    keyLight.position.set(2.4, 4, 3);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x4741ff, 1.3);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    const loader = new GLTFLoader();
    loader.load(
      "assets/gltf/Blueprint.gltf",
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxAxis = Math.max(size.x, size.y, size.z) || 1;

        model.position.sub(center);
        model.scale.setScalar(4.2 / maxAxis);
        model.rotation.x = -0.22;
        model.rotation.z = -0.18;
        scene.add(model);

        status?.classList.add("is-hidden");
      },
      undefined,
      () => {
        if (status) status.textContent = "Scene unavailable";
      },
    );

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const animate = () => {
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    animate();
  } catch {
    if (status) status.textContent = "Scene unavailable";
  }
}
