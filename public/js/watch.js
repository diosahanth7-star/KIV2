const socket = io();

const video =
    document.getElementById("video");

const offline =
    document.getElementById("offline");

const messages =
    document.getElementById("messages");

const chatForm =
    document.getElementById("chatForm");

const usernameInput =
    document.getElementById("usernameInput");

const messageInput =
    document.getElementById("messageInput");


/* =====================
   STREAM
===================== */

const params =
    new URLSearchParams(
        window.location.search
    );

const streamId =
    params.get("stream") || "kiv";


const hlsUrl =
    `http://${window.location.hostname}:8000/live/${streamId}/index.m3u8`;


function startPlayer() {

    if (Hls.isSupported()) {

        const hls = new Hls({
            enableWorker: true,
            lowLatencyMode: true
        });

        hls.loadSource(hlsUrl);

        hls.attachMedia(video);

        hls.on(
            Hls.Events.MANIFEST_PARSED,
            () => {

                offline.classList.add(
                    "hidden"
                );

                video.play().catch(() => {});

            }
        );

        hls.on(
            Hls.Events.ERROR,
            (event, data) => {

                if (data.fatal) {

                    offline.classList.remove(
                        "hidden"
                    );

                }

            }
        );

    }

    else if (
        video.canPlayType(
            "application/vnd.apple.mpegurl"
        )
    ) {

        video.src = hlsUrl;

        video.addEventListener(
            "loadedmetadata",
            () => {

                offline.classList.add(
                    "hidden"
                );

                video.play().catch(() => {});

            }
        );

    }

}


startPlayer();


/* =====================
   CHAT ROOM
===================== */

socket.emit(
    "join-stream",
    streamId
);


/* =====================
   RECEIVE MESSAGE
===================== */

socket.on(
    "chat-message",
    (data) => {

        addMessage(
            data.username,
            data.message
        );

    }
);


/* =====================
   ADD MESSAGE
===================== */

function addMessage(
    username,
    text
) {

    const wrapper =
        document.createElement("div");

    wrapper.className =
        "message";


    const name =
        document.createElement("span");

    name.className =
        "message-name";

    name.textContent =
        username + ":";


    const message =
        document.createElement("span");

    message.className =
        "message-text";

    message.textContent =
        text;


    wrapper.appendChild(name);

    wrapper.appendChild(message);

    messages.appendChild(wrapper);


    messages.scrollTop =
        messages.scrollHeight;
}


/* =====================
   SEND MESSAGE
===================== */

chatForm.addEventListener(
    "submit",
    (event) => {

        event.preventDefault();

        const username =
            usernameInput.value.trim()
            || "Usuario";

        const message =
            messageInput.value.trim();


        if (!message) {
            return;
        }


        socket.emit(
            "chat-message",
            {
                streamId,
                username,
                message
            }
        );


        messageInput.value = "";

        messageInput.focus();

    }
);
