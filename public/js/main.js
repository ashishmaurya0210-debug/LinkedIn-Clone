// 1. Existing Comment Section Toggle
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".comment-toggle-btn").forEach(button => {
        button.addEventListener("click", (e) => {
            const postCard = e.target.closest(".card.others-post");
            if (postCard) {
                const commentSection = postCard.querySelector(".comment-section");
                if (commentSection) {
                    commentSection.classList.toggle("d-none");
                }
            }
        });
    });
});

// 2. Global Function for Comment Editing (PASTE HERE)
function editComment(postId, commentId, currentText) {
    const updatedText = prompt("Edit your comment text:", currentText);
    
    if (updatedText !== null && updatedText.trim() !== "") {
        const form = document.getElementById("inline-edit-comment-form");
        const input = document.getElementById("inline-edit-comment-input");
        
        form.action = `/home/${postId}/comments/${commentId}?_method=PUT`;
        input.value = updatedText.trim();
        
        form.submit();
    }
}