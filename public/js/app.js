const socket = io();

const searchInput =
    document.getElementById("searchInput");

const searchButton =
    document.getElementById("searchButton");

const startButton =
    document.getElementById("startButton");

const profileButton =
    document.getElementById("profileButton");


/* =========================
   API TEST
========================= */

async function checkKIV() {

    try {

        const response =
            await fetch("/api/status");

        const data =
            await response.json();

        console.log("KIV:", data);

    } catch (error) {

        console.error(
            "Error conectando con KIV:",
            error
        );

    }
}


/* =========================
   SEARCH
========================= */

function search() {

    const query =
        searchInput.value.trim();

    if (!query) {
        return;
    }

    console.log(
        "Buscando:",
        query
    );

    // Más adelante conectaremos
    // esto con la base de datos.
}


/* =========================
   BUTTONS
========================= */

searchButton.addEventListener(
    "click",
    search
);


searchInput.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {
            search();
        }

    }
);


startButton.addEventListener(
    "click",
    () => {

        document
            .getElementById("streamGrid")
            .scrollIntoView({
                behavior: "smooth"
            });

    }
);


profileButton.addEventListener(
    "click",
    () => {

        alert(
            "El sistema de perfiles llegará en la siguiente etapa."
        );

    }
);


/* =========================
   SOCKET
========================= */

socket.on(
    "connect",
    () => {

        console.log(
            "Socket conectado:",
            socket.id
        );

    }
);


/* =========================
   START
========================= */

checkKIV();
