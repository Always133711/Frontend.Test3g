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

  const slides = Array.from(slider.querySelectorAll("[data-slide]"));
  const prev = slider.querySelector("[data-slider-prev]");
  const next = slider.querySelector("[data-slider-next]");
  let active = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));

  const update = () => {
    slides.forEach((slide, index) => {
      slide.classList.toggle("is-active", index === active);
    });
  };

  prev?.addEventListener("click", () => {
    active = (active - 1 + slides.length) % slides.length;
    update();
  });

  next?.addEventListener("click", () => {
    active = (active + 1) % slides.length;
    update();
  });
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
