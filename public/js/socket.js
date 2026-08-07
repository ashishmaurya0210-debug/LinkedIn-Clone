// Connect browser with Socket.IO server
window.socket = io();

const defaultProfileImage =
    "https://cdn-icons-png.flaticon.com/512/149/149071.png";

window.socket.on("connect", () => {
    console.log("Socket connected:", window.socket.id);

    // Only show.ejs has currentPostId
    if (window.currentPostId) {
        window.socket.emit(
            "join-post",
            window.currentPostId
        );

        console.log(
            "Joining room:",
            window.currentPostId
        );
    }
});

window.socket.on("disconnect", () => {
    console.log("Socket disconnected");
});


// Comment form exists only on show.ejs
const commentForm =
    document.getElementById("commentForm");

const commentInput =
    document.getElementById("commentInput");

const commentsList =
    document.getElementById("commentsList");


if (commentForm && commentInput) {
    commentForm.addEventListener(
        "submit",
        async (event) => {
            // Required because we don't want normal form refresh
            event.preventDefault();

            const text = commentInput.value.trim();

            if (!text) {
                return;
            }

            const submitButton =
                commentForm.querySelector(
                    'button[type="submit"]'
                );

            submitButton.disabled = true;

            try {
                const formData =
                    new FormData(commentForm);

                const response = await fetch(
                    commentForm.action,
                    {
                        method: "POST",

                        headers: {
                            Accept: "application/json"
                        },

                        body: new URLSearchParams(
                            formData
                        )
                    }
                );

                // isLoggedIn redirected user to login
                if (response.redirected) {
                    window.location.href =
                        response.url;

                    return;
                }

                if (!response.ok) {
                    throw new Error(
                        "Comment could not be added"
                    );
                }

                // Don't manually display comment here.
                // comment-added socket event will display it.
                commentForm.reset();

            } catch (error) {
                console.error(
                    "Comment error:",
                    error
                );

                alert(
                    "Comment could not be added. Please try again."
                );

            } finally {
                submitButton.disabled = false;
            }
        }
    );
}


// Receive comment from server
window.socket.on(
    "comment-added",
    (comment) => {
        // Ignore events belonging to another post
        if (
            comment.postId !==
            window.currentPostId
        ) {
            return;
        }

        if (!commentsList) {
            return;
        }

        const emptyMessage =
            document.getElementById(
                "emptyCommentsMessage"
            );

        if (emptyMessage) {
            emptyMessage.remove();
        }

        const commentElement =
            createCommentElement(comment);

        commentsList.appendChild(
            commentElement
        );
    }
);


function createCommentElement(comment) {
    const commentItem =
        document.createElement("div");

    commentItem.className =
        "d-flex align-items-start mb-2 p-2 rounded bg-white shadow-sm position-relative comment-item";


    // Avatar container
    const avatarContainer =
        document.createElement("div");

    avatarContainer.className =
        "avatar-placeholder me-2";

    avatarContainer.style.width = "30px";
    avatarContainer.style.height = "30px";
    avatarContainer.style.backgroundColor =
        "#707070";
    avatarContainer.style.color = "white";
    avatarContainer.style.borderRadius = "50%";
    avatarContainer.style.display = "flex";
    avatarContainer.style.alignItems = "center";
    avatarContainer.style.justifyContent =
        "center";
    avatarContainer.style.fontWeight = "bold";
    avatarContainer.style.fontSize = "12px";


    // Profile image
    const profileImage =
        document.createElement("img");

    profileImage.src =
        comment.author.profileImage ||
        defaultProfileImage;

    profileImage.alt =
        comment.author.username || "User";

    profileImage.className =
        "object-fit-cover";

    profileImage.style.height = "30px";
    profileImage.style.width = "30px";
    profileImage.style.borderRadius = "50%";

    avatarContainer.appendChild(
        profileImage
    );


    // Comment content
    const contentContainer =
        document.createElement("div");

    contentContainer.className =
        "flex-grow-1 pe-4 border-bottom";


    const content =
        document.createElement("div");

    content.className = "p-2 rounded";


    const username =
        document.createElement("h6");

    username.className =
        "m-0 small fw-bold text-dark";

    username.textContent =
        comment.author.username ||
        "Anonymous";


    const commentText =
        document.createElement("p");

    commentText.className =
        "m-0 small text-secondary";

    // textContent protects against HTML injection
    commentText.textContent =
        comment.text;


    content.appendChild(username);
    content.appendChild(commentText);

    contentContainer.appendChild(content);

    commentItem.appendChild(
        avatarContainer
    );

    commentItem.appendChild(
        contentContainer
    );


    // Show edit/delete menu only to comment owner
    if (
        window.currentUserId &&
        comment.author._id ===
            window.currentUserId
    ) {
        const dropdown =
            createCommentDropdown(comment);

        commentItem.appendChild(dropdown);
    }

    return commentItem;
}


function createCommentDropdown(comment) {
    const dropdown =
        document.createElement("div");

    dropdown.className =
        "dropdown position-absolute top-0 end-0 mt-2 me-2";


    const dropdownButton =
        document.createElement("button");

    dropdownButton.className =
        "btn btn-link text-muted p-0 m-0 border-0 shadow-none btn-sm";

    dropdownButton.type = "button";

    dropdownButton.setAttribute(
        "data-bs-toggle",
        "dropdown"
    );

    dropdownButton.setAttribute(
        "aria-expanded",
        "false"
    );

    dropdownButton.innerHTML =
        '<i class="fa-solid fa-ellipsis-vertical"></i>';


    const dropdownMenu =
        document.createElement("ul");

    dropdownMenu.className =
        "dropdown-menu dropdown-menu-end shadow-sm border-0 py-1";

    dropdownMenu.style.fontSize = "13px";


    // Edit button
    const editListItem =
        document.createElement("li");

    const editButton =
        document.createElement("button");

    editButton.className =
        "dropdown-item py-1 text-primary d-flex align-items-center";

    editButton.innerHTML =
        '<i class="fa-regular fa-pen-to-square me-2"></i> Edit';

    editButton.addEventListener(
        "click",
        () => {
            if (
                typeof window.editComment ===
                "function"
            ) {
                window.editComment(
                    comment.postId,
                    comment._id,
                    comment.text
                );
            }
        }
    );

    editListItem.appendChild(editButton);


    // Divider
    const dividerListItem =
        document.createElement("li");

    const divider =
        document.createElement("hr");

    divider.className =
        "dropdown-divider my-1";

    dividerListItem.appendChild(divider);


    // Delete form
    const deleteListItem =
        document.createElement("li");

    const deleteForm =
        document.createElement("form");

    deleteForm.action =
        `/home/${comment.postId}/comments/${comment._id}?_method=DELETE`;

    deleteForm.method = "POST";
    deleteForm.className = "d-inline";

    deleteForm.addEventListener(
        "submit",
        (event) => {
            const shouldDelete =
                confirm(
                    "Delete this comment permanently?"
                );

            if (!shouldDelete) {
                event.preventDefault();
            }
        }
    );


    const deleteButton =
        document.createElement("button");

    deleteButton.type = "submit";

    deleteButton.className =
        "dropdown-item py-1 text-danger d-flex align-items-center";

    deleteButton.innerHTML =
        '<i class="fa-regular fa-trash-can me-2"></i> Delete';

    deleteForm.appendChild(deleteButton);

    deleteListItem.appendChild(deleteForm);


    dropdownMenu.appendChild(
        editListItem
    );

    dropdownMenu.appendChild(
        dividerListItem
    );

    dropdownMenu.appendChild(
        deleteListItem
    );


    dropdown.appendChild(
        dropdownButton
    );

    dropdown.appendChild(
        dropdownMenu
    );

    return dropdown;
}