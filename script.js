const Data = "https://jsonplaceholder.typicode.com/comments"; 
let commentsState = [];
let editingId = null; 

// 1. جلب البيانات من الرابط
async function getComments() {
  try {
    const response = await fetch(Data);
    const responseData = await response.json();
    return responseData;
  } catch (error) {
    console.error("Error:", error);
    return [];
  }
}

// دالة مسؤولة عن رسم التعليقات في الواجهة
function renderComments() {
  let commentListContainer = document.querySelector("#comments");

  if (!commentsState || commentsState.length === 0) {
    commentListContainer.innerHTML = `
      <div class="comment">
        <span> You do not have any comments </span>
      </div>
    `;
    return;
  }

  let commentsHTML = "";
  commentsState.forEach((comment) => {
    commentsHTML += `
      <div class="comment">
        <div class="comment-content">
          <h4>name: ${comment.name}</h4>
          <p>email: ${comment.email}</p>
          <p>body: ${comment.body}</p>
        </div>
        <div class="comment-actions">
          <button onclick="startEdit(${comment.id})">Edit</button>
          <button onclick="deleteComment(${comment.id})">Delete</button>
        </div>
      </div>
    `;
  });

  commentListContainer.innerHTML = commentsHTML;
}

// تهيئة العرض عند فتح الصفحة
async function init() {
  const allComments = await getComments();
  // يمكنك استخدام .slice(0, 5) لأول 5 تعليقات أو .slice(-10) لآخر 10 تعليقات
  commentsState = allComments.slice(-10); 
  renderComments();
}

// 2. إضافة تعليق جديد أو حفظ التعديل (Create & Update)
const commentForm = document.querySelector("#comment-form");
const submitBtn = commentForm.querySelector("button[type='submit']");

commentForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nameInput = document.querySelector("#name").value;
  const emailInput = document.querySelector("#email").value;
  const bodyInput = document.querySelector("#comment").value;

  const commentData = {
    postId: 1,
    name: nameInput,
    email: emailInput,
    body: bodyInput,
  };

  if (editingId === null) {
    // --- ADD NEW COMMENT (Optimistic Update) ---
    const tempComment = { ...commentData, id: Date.now() };
    commentsState.push(tempComment); // إضافة فورية للواجهة
    renderComments();
    commentForm.reset();

    // إرسال الطلب للخادم
    try {
      await fetch(Data, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(commentData),
      });
    } catch (error) {
      console.error("Failed to post comment:", error);
    }
  } else {
    // --- EDIT EXISTING COMMENT (Update after success) ---
    submitBtn.textContent = "Updating...";
    try {
      const response = await fetch(`${Data}/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(commentData),
      });

      if (response.ok) {
        const index = commentsState.findIndex((c) => c.id === editingId);
        if (index !== -1) {
          commentsState[index] = { ...commentsState[index], ...commentData };
        }
        renderComments();
        editingId = null;
        submitBtn.textContent = "Post Comment";
        commentForm.reset();
      }
    } catch (error) {
      console.error("Failed to update comment:", error);
    }
  }
});

// 3. تجهيز الفورم للتعديل (Pre-fill)
function startEdit(id) {
  const commentToEdit = commentsState.find((c) => c.id === id);
  if (!commentToEdit) return;

  document.querySelector("#name").value = commentToEdit.name;
  document.querySelector("#email").value = commentToEdit.email;
  document.querySelector("#comment").value = commentToEdit.body;

  editingId = id;
  submitBtn.textContent = "Update Comment";

  // تمرير الشاشة للأسفل نحو الفورم
  commentForm.scrollIntoView({ behavior: "smooth" });
}

// 4. حذف التعليق (Optimistic Delete)
async function deleteComment(id) {
  // الحذف الفوري من الواجهة
  commentsState = commentsState.filter((c) => c.id !== id);
  renderComments();

  // إرسال طلب الحذف للخادم
  try {
    await fetch(`${Data}/${id}`, {
      method: "DELETE",
    });
  } catch (error) {
    console.error("Failed to delete comment:", error);
  }
}

init();
