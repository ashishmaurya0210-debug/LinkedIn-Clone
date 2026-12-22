// Comment button on a post card: open the comment box, or on the
// single post page (always open there) jump to the input
document.querySelectorAll(".comment-toggle-btn").forEach((button) => {
    button.addEventListener("click", () => {
        const card = button.closest(".card");
        const section = card && card.querySelector(".comment-section");

        if (section) {
            section.classList.toggle("d-none");
        } else {
            document.getElementById("commentInput")?.focus();
        }
    });
});


// Edit buttons rendered by the server
document.querySelectorAll(".edit-comment-btn").forEach((button) => {
    button.addEventListener("click", () => {
        editComment(
            button.dataset.postId,
            button.dataset.commentId,
            button.dataset.commentText
        );
    });
});


// Also called from socket.js for comments that arrive live
function editComment(postId, commentId, currentText) {
    const updatedText = prompt("Edit your comment text:", currentText);

    if (updatedText === null || updatedText.trim() === "") {
        return;
    }

    const form = document.createElement("form");
    form.method = "POST";
    form.action = `/home/${postId}/comments/${commentId}?_method=PUT`;

    const input = document.createElement("input");
    input.type = "hidden";
    input.name = "comment[text]";
    input.value = updatedText.trim();

    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();
}
