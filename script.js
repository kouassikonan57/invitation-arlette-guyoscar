/*
==========================================
  Arlette & Guy Oscar
JAVASCRIPT PRINCIPAL
==========================================
*/

const config = window.INVITATION_CONFIG;

/* ======================================
   CHARGEMENT DU SITE
====================================== */

window.addEventListener("load", () => {
  const loader = document.getElementById("loader");

  setTimeout(() => {
    loader.classList.add("hide");

    setTimeout(() => {
      loader.remove();
    }, 750);
  }, 700);
});

/* ======================================
   OUVERTURE DE L'INVITATION
====================================== */

const envelope = document.getElementById("envelope");
const openButton = document.getElementById("openInvitation");
const cover = document.getElementById("cover");
const mainContent = document.getElementById("mainContent");

let invitationOpened = false;

/* Son d'ouverture synthétique (aucun fichier requis) */
function playOpeningSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Petit "ding" doux et cristallin
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);

    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch (e) {
    // Silencieux si le navigateur bloque
  }
}

function openInvitation() {
  if (invitationOpened) return;

  invitationOpened = true;

  // 🔊 Joue le son d'ouverture
  playOpeningSound();

  // Flash + zoom + lettre
  cover.classList.add("letter-opening");

  const letterReveal = document.getElementById("letterReveal");
  setTimeout(() => {
    letterReveal.classList.add("active");
  }, 150);

  // Transition vers le contenu
  setTimeout(() => {
    cover.classList.add("hidden");
    mainContent.classList.remove("hidden");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, 2200);
}

envelope.addEventListener("click", openInvitation);
openButton.addEventListener("click", openInvitation);

/* ======================================
   RETOUR À L'ENVELOPPE
====================================== */

document.getElementById("returnEnvelope").addEventListener("click", () => {
  mainContent.classList.add("hidden");
  cover.classList.remove("hidden");

  // Reset l'animation de la lettre
  cover.classList.remove("letter-opening");
  document.getElementById("letterReveal").classList.remove("active");

  invitationOpened = false;

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});

/* ======================================
   ANIMATIONS AU DÉFILEMENT
====================================== */

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");

        observer.unobserve(entry.target);
      }
    });
  },

  {
    threshold: 0.12,
  },
);

document
  .querySelectorAll(".reveal, .feature-section, .message-section, .rsvp-card")
  .forEach((element) => {
    if (!element.classList.contains("reveal")) {
      element.classList.add("reveal");
    }

    revealObserver.observe(element);
  });

/* ======================================
   COMPTE À REBOURS
====================================== */

const eventDate = new Date(config.eventDate).getTime();

function updateCountdown() {
  const now = Date.now();

  const difference = eventDate - now;

  const message = document.getElementById("countdownMessage");

  if (difference <= 0) {
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";

    message.textContent = "Le grand jour est arrivé !";

    return;
  }

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));

  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);

  const minutes = Math.floor((difference / (1000 * 60)) % 60);

  const seconds = Math.floor((difference / 1000) % 60);

  document.getElementById("days").textContent = String(days).padStart(2, "0");

  document.getElementById("hours").textContent = String(hours).padStart(2, "0");

  document.getElementById("minutes").textContent = String(minutes).padStart(
    2,
    "0",
  );

  document.getElementById("seconds").textContent = String(seconds).padStart(
    2,
    "0",
  );
}

updateCountdown();

setInterval(updateCountdown, 1000);

/* ======================================
   MUSIQUE : LECTURE ET PAUSE
====================================== */

const audio = document.getElementById("weddingMusic");

audio.src = config.musicUrl || "";

const musicButtons = document.querySelectorAll(".music-control, #musicNav");

function updateMusicButtons(playing) {
  musicButtons.forEach((button) => {
    if (button.id === "musicNav") {
      button.innerHTML = playing
        ? "Ⅱ <span>Pause</span>"
        : "♫ <span>Musique</span>";
    } else {
      button.textContent = playing
        ? "Ⅱ Mettre en pause"
        : "▶ Écouter notre musique";
    }
  });
}

async function toggleMusic() {
  if (!config.musicUrl) {
    alert("Aucun fichier musical n'a été configuré.");

    return;
  }

  if (audio.paused) {
    try {
      await audio.play();

      updateMusicButtons(true);
    } catch (error) {
      alert(
        "Impossible de lire le fichier musical. Vérifiez le chemin du fichier.",
      );
    }
  } else {
    audio.pause();

    updateMusicButtons(false);
  }
}

musicButtons.forEach((button) => {
  button.addEventListener("click", toggleMusic);
});

audio.addEventListener("ended", () => {
  updateMusicButtons(false);
});

/* ======================================
   LOCALISATION GPS
====================================== */

const gpsButton = document.getElementById("gpsButton");

if (config.mapUrl && config.mapUrl.trim() !== "") {
  gpsButton.href = config.mapUrl;
} else {
  gpsButton.addEventListener("click", (event) => {
    event.preventDefault();

    alert("Le lien GPS exact sera bientôt disponible.");
  });
}

/* ======================================
   CONFIRMATION DE PRÉSENCE
====================================== */

const rsvpButton = document.getElementById("rsvpButton");

if (config.rsvpUrl && config.rsvpUrl.trim() !== "") {
  rsvpButton.href = config.rsvpUrl;
} else {
  rsvpButton.addEventListener("click", (event) => {
    event.preventDefault();

    alert("Le formulaire de confirmation de présence sera bientôt disponible.");
  });
}

/* ======================================
   CONTACT EMAIL
====================================== */

const emailLink = document.getElementById("emailLink");

emailLink.href = "mailto:" + config.email;
emailLink.textContent = config.email;

/* ======================================
   CONTACT TÉLÉPHONE
====================================== */

const phoneLink = document.getElementById("phoneLink");

phoneLink.href = "tel:" + config.phoneLink;
phoneLink.textContent = config.phoneDisplay;

/* ======================================
   ORANGE MONEY ET WAVE
====================================== */

document.getElementById("orangeNumber").textContent = config.orangeMoney;

document.getElementById("waveNumber").textContent = config.wave;

/* ======================================
   COPIE DES NUMÉROS
====================================== */

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", async () => {
    const targetId = button.dataset.copy;

    const number = document.getElementById(targetId).textContent.trim();

    try {
      await navigator.clipboard.writeText(number);

      button.textContent = "Copié ✓";
    } catch (error) {
      window.prompt("Copiez ce numéro :", number);
    }

    setTimeout(() => {
      button.textContent = "Copier";
    }, 2000);
  });
});

/* ======================================
   NAVIGATION MUSIQUE
====================================== */

document.querySelectorAll(".navbar a").forEach((link) => {
  link.addEventListener("click", () => {
    const target = document.querySelector(link.getAttribute("href"));

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
      });
    }
  });
});

/* ======================================
   SÉCURITÉ : LIENS EXTERNES
====================================== */

document.querySelectorAll('a[target="_blank"]').forEach((link) => {
  link.rel = "noopener noreferrer";
});
