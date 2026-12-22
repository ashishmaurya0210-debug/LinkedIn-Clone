document.addEventListener("DOMContentLoaded", () => {

    const messageForm =
        document.getElementById("messageForm");

    const messageInput =
        document.getElementById("messageInput");

    const messagesContainer =
        document.getElementById("messagesContainer");


    // Not a chat page
    if(
        !messageForm ||
        !messageInput ||
        !messagesContainer
    ) {
        return;
    }


    console.log("chat.js loaded");

    console.log(
        "Socket available:",
        window.socket
    );


    function scrollToBottom() {

        messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
    }


    scrollToBottom();


    messageForm.addEventListener(
        "submit",
        async(event) => {

            event.preventDefault();

            const text =
                messageInput.value.trim();

            if(!text) {
                return;
            }


            try {

                const response = await fetch(
                    messageForm.action,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/x-www-form-urlencoded",

                            "Accept":
                                "application/json"
                        },

                        body:
                            new URLSearchParams({
                                "message[text]": text
                            })
                    }
                );


                if(!response.ok) {

                    console.log(
                        "Message could not be sent"
                    );

                    return;
                }


                messageInput.value = "";

                messageInput.focus();


            } catch(error) {

                console.error(
                    "Message sending error:",
                    error
                );

            }

        }
    );


    window.socket.on(
        "new-message",
        (message) => {

            console.log(
                "NEW MESSAGE RECEIVED:",
                message
            );


            if(
                message.conversationId !==
                window.currentConversationId
            ) {
                return;
            }


            const isMine =
                message.sender._id.toString() ===
                window.currentUserId;


            const messageWrapper =
                document.createElement("div");

            messageWrapper.className =
                `d-flex ${
                    isMine
                        ? "justify-content-end"
                        : "justify-content-start"
                }`;


            const messageBox =
                document.createElement("div");

            messageBox.className =
                `${
                    isMine
                        ? "bg-primary text-white"
                        : "bg-light text-dark"
                } px-3 py-2 rounded-3`;

            messageBox.style.maxWidth =
                "70%";

            messageBox.style.overflowWrap =
                "anywhere";


            const textElement =
                document.createElement("p");

            textElement.className =
                "mb-0";

            textElement.textContent =
                message.text;


            const timeElement =
                document.createElement("small");

            timeElement.className =
                isMine
                    ? "text-white-50"
                    : "text-muted";

            timeElement.style.fontSize =
                "10px";


            const date =
                new Date(message.createdAt);

            timeElement.textContent =
                date.toLocaleTimeString(
                    [],
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                );


            messageBox.appendChild(
                textElement
            );

            messageBox.appendChild(
                timeElement
            );

            messageWrapper.appendChild(
                messageBox
            );

            messagesContainer.appendChild(
                messageWrapper
            );


            scrollToBottom();

        }
    );

});