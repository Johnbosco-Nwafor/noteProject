const {jsPDF} = window.jspdf;
let notes = [];
let editingNoteId = null;
let currentImages = [];

/*.......... Storage ...........*/
function saveStorage(){
    localStorage.setItem("userNote", JSON.stringify(notes))
}

function loadStorage(){
    const stored = JSON.parse(localStorage.getItem("userNote")) || [];
    return Array.isArray(stored) ? stored : []
}

function generateId(){
    return Date.now().toString()
}

/*........... CRUD ..........*/
function saveNote(){
    const title = document.getElementById("formInput").value.trim();
    const content = document.getElementById("textArea").value.trim();
    const color = document.querySelector("input[name='noteColor']:checked").value;

    if(!title && !content){
        alert("Please add Title and Content before saving");
        return;
    }

    if(editingNoteId){
        const noteIndex = notes.findIndex(note => note.id === editingNoteId);

        notes[noteIndex] = {
            ...notes[noteIndex],
            title,
            content,
            color,
            image: [...currentImages]
        }
    }else{
        notes.unshift({
            id: generateId(),
            title,
            content,
            color,
            image: [...currentImages]
        })
    }

    saveStorage()
    renderNote()
    closeDialog()
    currentImages = []
}

/*....... Rendering .........*/
function renderNote(){
    const gridContainer = document.getElementById("grid-container")
    gridContainer.innerHTML = "";

    notes.forEach((note)=>{
        const noteCard = document.createElement("div")
        noteCard.className = `note-card ${note.color}`
        noteCard.id = `note-${note.id}`

        noteCard.innerHTML = `
            <h3 class="note-title">${note.title}</h3>
            <p class="note-content">${note.content}</p>

            ${note.image?.length ?`
                <div class="note-image-grid">
                    ${note.image.map((img, idx)=>`
                        <div class="note-image-container">
                            <img src="${img}" alt="Note Image ${idx + 1}" class="note-image">
                            <button class="delete-image-btn" data-id="${note.id}" data-img="${img}">
                                <i class="ri-delete-bin-6-line"></i>
                            </button>
                        </div>
                    `).join("")}
                </div>
            ` :""}
            <div class="note-actions">
                <button class="edit-btn" data-id="${note.id}" title="Edit Note">✏️</button>
                <button class="delete-btn" data-id="${note.id}" title="Delete Note">🗑️</button>
                <button class="download-btn" data-id="${note.id}" title="Download Note">📥</button>
            </div>
        `
        gridContainer.appendChild(noteCard)
    })
    attachNoteEvent()
}

/*........ Events ........*/
function attachNoteEvent(){
    document.querySelectorAll(".edit-btn").forEach((btn)=>{
        btn.addEventListener("click", ()=> openDialog(btn.dataset.id))
    })
    document.querySelectorAll(".delete-btn").forEach((btn)=>{
        btn.addEventListener("click", ()=> deleteNote(btn.dataset.id))
    })
    document.querySelectorAll(".download-btn").forEach((btn)=>{
        btn.addEventListener("click", ()=> downloadAsPdf(btn.dataset.id))
    })
    document.querySelectorAll(".note-image-container .delete-image-btn").forEach((btn)=>{
        btn.addEventListener("click", ()=> deleteFromNote(btn.dataset.id, btn.dataset.img))
    })
}

function deleteNote(noteId){
    notes = notes.filter(note => note.id !== noteId)
    saveStorage()
    renderNote()
}

/*.......... Images ............*/
function deleteFromNote(index, imageUrl){
    const note = notes.find(note => note.id === index)
    if(!note) return;

    note.image = note.image.filter(img => img !== imageUrl)
    saveStorage()
    renderNote()
}

function deleteImagePreview(index){
    currentImages.splice(index, 1)
    renderImagePreview()
}

function renderImagePreview(){
    const previewImage = document.querySelector(".previewImageContainer");
    previewImage.innerHTML = "";

    currentImages.forEach((img, index)=>{
        const previewItem = document.createElement("div");
        previewItem.className = "preview-image-item";
        previewItem.innerHTML = `
            <img src="${img}" alt="Preview">
            <button class="delete-image-container" data-index="${index}">
                <i class="ri-delete-bin-6-line"></i>
            </button>
        `
        previewImage.appendChild(previewItem)
    })

    previewImage.querySelectorAll(".delete-image-container").forEach((btn)=>{
        btn.addEventListener("click", (e)=>{
            const idx = e.currentTarget.dataset.index;
            deleteImagePreview(idx)
        })
    })
}

/*............ openDialog ..........*/
function openDialog(noteId = null){
    const dialog = document.querySelector(".dialog");
    const titleInput = document.getElementById("formInput");
    const contentInput = document.getElementById("textArea");
    const imageInput = document.getElementById("note-image");
    const colorInput = document.getElementById("color-default");

    imageInput.value = "";
    currentImages = [];
    renderImagePreview();

    if(noteId){
        const note = notes.find(note => note.id === noteId)
        editingNoteId = noteId

        document.querySelector(".header-title").textContent = "Edit Note";
        titleInput.value = note.title;
        contentInput.value = note.content;
        (document.getElementById(`color-${note.color}`) || colorInput).checked = true;

        currentImages = [...note.image]
        renderImagePreview()
    }else{
        editingNoteId = null

        document.querySelector(".header-title").textContent = "Add New Note";
        titleInput.value = "";
        contentInput.value = "";
        colorInput.checked = true;
    }

    imageInput.onchange = ev =>{
        const files = Array.from(ev.currentTarget.files).splice(0, 5 - currentImages.length);

        files.forEach((file)=>{
            if(file.size > 2 * 1024 * 1024){
                alert("Image must be less than 2MB")
                return
            }

            const reader = new FileReader()
            reader.onload = ev=>{
                currentImages.push(ev.target.result)
                renderImagePreview()
            }
            reader.readAsDataURL(file)
        })
    }
    dialog.showModal()
    titleInput.focus()
}

function closeDialog(){
    document.querySelector(".dialog").close()
}

function downloadAsPdf(noteId){
    const note = notes.find(note => note.id === noteId)
    if(!note) return;

    const doc = new jsPDF();
    doc.setFontSize(20).text(note.title, 10, 20);
    doc.setFontSize(12).text(doc.splitTextToSize(note.content, 180), 10, 40)

    if(note.image?.length){
        note.image.forEach((img, i)=>{
            let y = 60;
            if(i > 2){
                doc.addImage(img, "JPEG", 10, y, 180, 100)
                y += 110;
            }
        })
    }
    doc.save(`${note.title}.pdf`)
}

function toggleTheme(){
    const isDark = document.body.classList.toggle("dark-theme");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    document.querySelector(".moon-btn").innerHTML = isDark
        ?'<i class="ri-moon-fill"></i>'
        :'<i class="ri-sun-line"></i>'
}

function applyToggleTheme(){
    if(localStorage.getItem("theme") === "dark"){
        document.body.classList.add("dark-theme")
        document.querySelector(".moon-btn").innerHTML = '<i class="ri-sun-line"></i>'
    }
}

window.addEventListener("DOMContentLoaded", ()=>{
    applyToggleTheme()
    notes = loadStorage();
    renderNote();
    const saveBtn = document.querySelector(".save-btn");
    if(saveBtn){
        saveBtn.addEventListener("click", saveNote)
    }

    document.querySelector(".moon-btn").addEventListener("click", toggleTheme)
})