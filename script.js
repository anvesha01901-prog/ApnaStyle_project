// ========================================================
// SHARED INSPIRATION BOARD DATA (Synced Across Pages)
// ========================================================
const DEFAULT_BOARD_ITEMS = [
    {
        id: "item-1",
        title: "Minimalist Travertine & Oak Lounge",
        room: "Living Room",
        url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000&auto=format&fit=crop&q=85"
    },
    {
        id: "item-2",
        title: "Natural Teak Architect Desk",
        room: "Workspace",
        url: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1000&auto=format&fit=crop&q=85"
    },
    {
        id: "item-3",
        title: "Warm Suede & Cove Lighting Suite",
        room: "Master Bedroom",
        url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1000&auto=format&fit=crop&q=85"
    },
    {
        id: "item-4",
        title: "Woven Rattan Morning Patio",
        room: "Balcony",
        url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=1000&auto=format&fit=crop&q=85"
    }
];

function getBoardItems() {
    const saved = localStorage.getItem("apnaStyleBoard");
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch (e) {}
    }
    localStorage.setItem("apnaStyleBoard", JSON.stringify(DEFAULT_BOARD_ITEMS));
    return [...DEFAULT_BOARD_ITEMS];
}

function saveBoardItems(items) {
    localStorage.setItem("apnaStyleBoard", JSON.stringify(items));
}


// ========================================================
// 1. HOME PAGE: BEFORE & AFTER SLIDER (LINKED TO BOARD + FILE/URL)
// ========================================================
const baRangeSlider = document.getElementById("baRangeSlider");
const baBeforeLayer = document.getElementById("baBeforeLayer");
const baDivider = document.getElementById("baDivider");
const baContainer = document.getElementById("baContainer");

if (baRangeSlider && baBeforeLayer && baDivider) {
    const baBeforeImg = document.getElementById("baBeforeImg");
    const baAfterImg = document.getElementById("baAfterImg");
    const baAfterBadge = document.getElementById("baAfterBadge");

    const beforeFileInput = document.getElementById("beforeFileInput");
    const beforeUrlInput = document.getElementById("beforeUrlInput");
    const applyBeforeUrlBtn = document.getElementById("applyBeforeUrlBtn");

    const afterBoardSelect = document.getElementById("afterBoardSelect");
    const afterFileInput = document.getElementById("afterFileInput");
    const afterUrlInput = document.getElementById("afterUrlInput");
    const applyAfterUrlBtn = document.getElementById("applyAfterUrlBtn");

    function syncBeforeImageWidth() {
        if (baBeforeImg && baContainer) {
            baBeforeImg.style.width = `${baContainer.offsetWidth}px`;
        }
    }

    window.addEventListener("resize", syncBeforeImageWidth);
    syncBeforeImageWidth();

    baRangeSlider.addEventListener("input", function () {
        const val = baRangeSlider.value;
        baBeforeLayer.style.width = `${val}%`;
        baDivider.style.left = `${val}%`;
    });

    // 1A. User uploads local "Before" room photo
    beforeFileInput.addEventListener("change", function () {
        const file = beforeFileInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                baBeforeImg.src = e.target.result;
                syncBeforeImageWidth();
            };
            reader.readAsDataURL(file);
        }
    });

    // 1B. User pastes "Before" room image URL
    applyBeforeUrlBtn.addEventListener("click", function () {
        const customUrl = beforeUrlInput.value.trim();
        if (customUrl) {
            baBeforeImg.src = customUrl;
            syncBeforeImageWidth();
            beforeUrlInput.value = "";
        }
    });

    // 1C. Populate "After" dropdown from Inspiration Board items
    let boardItems = getBoardItems();
    const urlParams = new URLSearchParams(window.location.search);
    const preselectedId = urlParams.get("compare");

    function populateAfterDropdown(selectedId) {
        afterBoardSelect.innerHTML = "";
        boardItems.forEach(function (item) {
            const opt = document.createElement("option");
            opt.value = item.id;
            opt.textContent = `${item.title} (${item.room})`;
            opt.dataset.url = item.url;
            opt.dataset.title = item.title;
            afterBoardSelect.appendChild(opt);
        });
        if (selectedId) {
            afterBoardSelect.value = selectedId;
        }
    }

    function setAfterDesign(optionEl) {
        if (!optionEl) return;
        baAfterImg.src = optionEl.dataset.url;
        baAfterBadge.textContent = `AFTER • ${optionEl.dataset.title}`;
    }

    populateAfterDropdown(preselectedId);
    setAfterDesign(afterBoardSelect.options[afterBoardSelect.selectedIndex]);

    afterBoardSelect.addEventListener("change", function () {
        setAfterDesign(afterBoardSelect.options[afterBoardSelect.selectedIndex]);
    });

    // 1D. User uploads local "After" design file
    afterFileInput.addEventListener("change", function () {
        const file = afterFileInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                const cleanName = file.name.replace(/\.[^/.]+$/, "");
                baAfterImg.src = e.target.result;
                baAfterBadge.textContent = `AFTER • ${cleanName}`;
            };
            reader.readAsDataURL(file);
        }
    });

    // 1E. User pastes "After" image URL (also saves to Inspiration Board)
    applyAfterUrlBtn.addEventListener("click", function () {
        const customUrl = afterUrlInput.value.trim();
        if (customUrl) {
            const newId = "item-" + Date.now();
            const newDesign = {
                id: newId,
                title: "Custom Inspiration Look",
                room: "Custom Room",
                url: customUrl
            };
            boardItems.unshift(newDesign);
            saveBoardItems(boardItems);
            populateAfterDropdown(newId);
            setAfterDesign(afterBoardSelect.options[0]);
            afterUrlInput.value = "";
        }
    });
}

// ========================================================
// 2. HOME PAGE: WALL & FLOOR MATERIAL VISUALIZER
// ========================================================
const roomStage = document.getElementById("roomStage");
const floorStrip = document.getElementById("floorStrip");
const activeComboLabel = document.getElementById("activeComboLabel");
const pairingAdvice = document.getElementById("pairingAdvice");

if (roomStage && floorStrip) {
    let selectedWall = "Warm Ivory Plaster";
    let selectedFloor = "Natural European Oak";

    const adviceMap = {
        "Warm Ivory Plaster": "Warm Ivory walls maximize natural daylight reflection and pair effortlessly with both light oak and dark walnut floors.",
        "Sandstone Beige": "Sandstone Beige adds subtle architectural depth and softens harsh afternoon glare in south- and west-facing rooms.",
        "Muted Taupe": "Muted Taupe creates a cozy, gallery-like backdrop that makes brass lighting fixtures and linen sofas stand out.",
        "Soft Sage Clay": "Soft Sage Clay brings biophilic calm to bedrooms and home offices while balancing warm wooden textures."
    };

    document.querySelectorAll("#wallSwatches .vis-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            document.querySelectorAll("#wallSwatches .vis-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            roomStage.style.backgroundColor = btn.dataset.wall;
            selectedWall = btn.dataset.name;
            activeComboLabel.textContent = `Wall: ${selectedWall}  |  Floor: ${selectedFloor}`;
            pairingAdvice.textContent = adviceMap[selectedWall];
        });
    });

    document.querySelectorAll("#floorSwatches .vis-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            document.querySelectorAll("#floorSwatches .vis-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            floorStrip.style.backgroundColor = btn.dataset.floor;
            selectedFloor = btn.dataset.name;
            activeComboLabel.textContent = `Wall: ${selectedWall}  |  Floor: ${selectedFloor}`;
        });
    });
}

// Clickable Room Lookbook Modal
const roomModal = document.getElementById("roomModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const lookbookCards = document.querySelectorAll(".lookbook-card");

if (roomModal && lookbookCards.length > 0) {
    lookbookCards.forEach(function (card) {
        card.addEventListener("click", function () {
            document.getElementById("modalImg").src = card.dataset.img;
            document.getElementById("modalRoomTag").textContent = card.dataset.room;
            document.getElementById("modalTitle").textContent = card.dataset.title;
            document.getElementById("modalDesc").textContent = card.dataset.desc;
            document.getElementById("modalDimensions").textContent = card.dataset.dimensions;
            document.getElementById("modalMaterials").textContent = card.dataset.materials;
            document.getElementById("modalLighting").textContent = card.dataset.lighting;
            document.getElementById("modalCost").textContent = card.dataset.cost;
            roomModal.hidden = false;
        });
    });

    closeModalBtn.addEventListener("click", () => (roomModal.hidden = true));
    roomModal.addEventListener("click", (e) => {
        if (e.target === roomModal) roomModal.hidden = true;
    });
}


// ========================================================
// 3. INSPIRATION BOARD: CUSTOM ROOM CATEGORY & DOM GALLERY
// ========================================================
const inspirationGrid = document.getElementById("inspirationGrid");

if (inspirationGrid) {
    const designTitleInput = document.getElementById("designTitleInput");
    const designRoomSelect = document.getElementById("designRoomSelect");
    const customRoomInput = document.getElementById("customRoomInput");
    const designUrlInput = document.getElementById("designUrlInput");
    const addDesignBtn = document.getElementById("addDesignBtn");
    const boardError = document.getElementById("boardError");
    const boardCount = document.getElementById("boardCount");
    const filterBar = document.getElementById("filterBar");
    const presetChips = document.querySelectorAll(".preset-chip");

    let activeFilter = "All";
    let itemsState = getBoardItems();

    designRoomSelect.addEventListener("change", function () {
        if (designRoomSelect.value === "CUSTOM") {
            customRoomInput.hidden = false;
            customRoomInput.focus();
        } else {
            customRoomInput.hidden = true;
        }
    });

    function ensureFilterChipExists(category) {
        const exists = Array.from(filterBar.querySelectorAll(".filter-btn")).some(
            btn => btn.dataset.filter.toLowerCase() === category.toLowerCase()
        );
        if (!exists) {
            const newBtn = document.createElement("button");
            newBtn.type = "button";
            newBtn.className = "filter-btn";
            newBtn.dataset.filter = category;
            newBtn.textContent = category;
            filterBar.appendChild(newBtn);
        }
    }

    function applyRoomFilter(category) {
        activeFilter = category;
        inspirationGrid.querySelectorAll(".board-card").forEach(function (card) {
            card.style.display = category === "All" || card.dataset.category === category ? "flex" : "none";
        });
    }

    function renderBoard() {
        inspirationGrid.innerHTML = "";
        itemsState.forEach(function (item) {
            ensureFilterChipExists(item.room);

            const card = document.createElement("div");
            card.className = "board-card";
            card.dataset.category = item.room;

            const img = document.createElement("img");
            img.src = item.url;
            img.alt = item.title;
            img.onerror = function () {
                img.src = "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&auto=format&fit=crop&q=80";
            };

            const body = document.createElement("div");
            body.className = "board-card-body";

            const tag = document.createElement("span");
            tag.className = "mini-tag";
            tag.textContent = item.room;

            const h4 = document.createElement("h4");
            h4.textContent = item.title;

            const actions = document.createElement("div");
            actions.className = "board-card-actions";

            const compareLink = document.createElement("a");
            compareLink.href = `index.html?compare=${encodeURIComponent(item.id)}#before-after-section`;
            compareLink.className = "compare-link-btn";
            compareLink.textContent = "Before/After →";

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "remove-card-btn";
            removeBtn.textContent = "Remove";
            removeBtn.addEventListener("click", function () {
                itemsState = itemsState.filter(x => x.id !== item.id);
                saveBoardItems(itemsState);
                renderBoard();
            });

            actions.appendChild(compareLink);
            actions.appendChild(removeBtn);
            body.appendChild(tag);
            body.appendChild(h4);
            body.appendChild(actions);
            card.appendChild(img);
            card.appendChild(body);
            inspirationGrid.appendChild(card);
        });

        boardCount.textContent = itemsState.length;
        applyRoomFilter(activeFilter);
    }

    filterBar.addEventListener("click", function (e) {
        if (e.target.classList.contains("filter-btn")) {
            filterBar.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            applyRoomFilter(e.target.dataset.filter);
        }
    });

    function addNewDesign(title, room, url) {
        const newItem = {
            id: "item-" + Date.now(),
            title: title,
            room: room,
            url: url
        };
        itemsState.unshift(newItem);
        saveBoardItems(itemsState);
        renderBoard();
    }

    addDesignBtn.addEventListener("click", function () {
        const title = designTitleInput.value.trim();
        const url = designUrlInput.value.trim();
        let room = designRoomSelect.value;

        if (room === "CUSTOM") {
            room = customRoomInput.value.trim();
            if (!room) {
                boardError.textContent = "Please enter your custom room category name.";
                return;
            }
        }

        if (!title || !url) {
            boardError.textContent = "Please enter both a design concept name and an image URL.";
            return;
        }

        boardError.textContent = "";
        addNewDesign(title, room, url);
        designTitleInput.value = "";
        designUrlInput.value = "";
        customRoomInput.value = "";
    });

    presetChips.forEach(function (chip) {
        chip.addEventListener("click", function () {
            boardError.textContent = "";
            addNewDesign(chip.dataset.title, chip.dataset.room, chip.dataset.url);
        });
    });

    renderBoard();
}


// ========================================================
// 4. MAKEOVER CHECKLIST: CHECKBOX + STRIKETHROUGH
// ========================================================
const checklistItems = document.getElementById("checklistItems");

if (checklistItems) {
    const checklistInput = document.getElementById("checklistInput");
    const checklistZone = document.getElementById("checklistZone");
    const addChecklistBtn = document.getElementById("addChecklistBtn");
    const clearCompletedBtn = document.getElementById("clearCompletedBtn");
    const checklistError = document.getElementById("checklistError");
    const progressText = document.getElementById("progressText");
    const progressPercent = document.getElementById("progressPercent");
    const progressFill = document.getElementById("progressFill");

    function updateProgress() {
        const all = checklistItems.querySelectorAll(".check-item");
        const done = checklistItems.querySelectorAll(".check-item.completed");
        const percent = all.length === 0 ? 0 : Math.round((done.length / all.length) * 100);

        progressText.textContent = `${done.length} of ${all.length} Tasks Completed`;
        progressPercent.textContent = `${percent}%`;
        progressFill.style.width = `${percent}%`;
    }

    function bindChecklistItem(li) {
        const checkbox = li.querySelector(".task-checkbox");
        const delBtn = li.querySelector(".del-task-btn");

        checkbox.addEventListener("change", function () {
            li.classList.toggle("completed", checkbox.checked);
            updateProgress();
        });

        delBtn.addEventListener("click", function () {
            li.remove();
            updateProgress();
        });
    }

    function addTaskItem() {
        const text = checklistInput.value.trim();
        const zone = checklistZone.value;

        if (!text) {
            checklistError.textContent = "Please type a makeover task before adding.";
            return;
        }

        checklistError.textContent = "";

        const li = document.createElement("li");
        li.className = "check-item";
        li.innerHTML = `
            <label class="check-left">
                <input type="checkbox" class="task-checkbox">
                <span class="check-label"></span>
            </label>
            <div class="check-right">
                <span class="zone-badge"></span>
                <button type="button" class="del-task-btn" title="Delete Task">✕</button>
            </div>
        `;

        li.querySelector(".check-label").textContent = text;
        li.querySelector(".zone-badge").textContent = zone;

        bindChecklistItem(li);
        checklistItems.prepend(li);
        checklistInput.value = "";
        updateProgress();
    }

    addChecklistBtn.addEventListener("click", addTaskItem);
    checklistInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") addTaskItem();
    });

    clearCompletedBtn.addEventListener("click", function () {
        checklistItems.querySelectorAll(".check-item.completed").forEach(item => item.remove());
        updateProgress();
    });

    document.querySelectorAll(".check-item").forEach(bindChecklistItem);
    updateProgress();
}


// ========================================================
// 5. CONSULTATION PAGE: BUDGET SPLITTER, VASTU & VALIDATION
// ========================================================
const consultForm = document.getElementById("consultForm");

if (consultForm) {
    const clientName = document.getElementById("clientName");
    const clientEmail = document.getElementById("clientEmail");
    const roomType = document.getElementById("roomType");
    const roomArea = document.getElementById("roomArea");
    const finishTier = document.getElementById("finishTier");
    const budgetNotes = document.getElementById("budgetNotes");
    const liveEstimateValue = document.getElementById("liveEstimateValue");
    const splitterBars = document.getElementById("splitterBars");
    const consultSuccess = document.getElementById("consultSuccess");
    const vastuDirectionSelect = document.getElementById("vastuDirectionSelect");
    const vastuResult = document.getElementById("vastuResult");

    const vastuTips = {
        East: "East-facing rooms receive crisp morning sunlight—ideal for living lounges and study desks using light oak and ivory walls.",
        North: "North-facing spaces get steady, glare-free indirect light all day—pair warm sandstone tones with layered 3000K cove lighting.",
        West: "West-facing rooms absorb strong afternoon heat—use sheer linen curtains, breathable rattan textures, and muted taupe walls.",
        South: "South-facing rooms stay bright throughout the day—balance the warmth with honed travertine stone and indoor foliage."
    };

    if (vastuDirectionSelect) {
        vastuDirectionSelect.addEventListener("change", function () {
            const dir = vastuDirectionSelect.value;
            if (dir && vastuTips[dir]) {
                vastuResult.textContent = vastuTips[dir];
                vastuResult.hidden = false;
            } else {
                vastuResult.hidden = true;
            }
        });
    }

    function calculateBudgetSplit() {
        const sqft = Number(roomArea.value);
        const rate = Number(finishTier.value);

        if (sqft >= 30) {
            const total = sqft * rate;
            liveEstimateValue.textContent = `₹${total.toLocaleString("en-IN")}`;
            document.getElementById("woodCost").textContent = `₹${Math.round(total * 0.45).toLocaleString("en-IN")}`;
            document.getElementById("furnCost").textContent = `₹${Math.round(total * 0.25).toLocaleString("en-IN")}`;
            document.getElementById("lightCost").textContent = `₹${Math.round(total * 0.15).toLocaleString("en-IN")}`;
            document.getElementById("decorCost").textContent = `₹${Math.round(total * 0.15).toLocaleString("en-IN")}`;
            splitterBars.hidden = false;
        } else {
            liveEstimateValue.textContent = "Enter sq. ft. above";
            splitterBars.hidden = true;
        }
    }

    roomArea.addEventListener("input", calculateBudgetSplit);
    finishTier.addEventListener("change", calculateBudgetSplit);

    function setFieldValidation(input, errorId, message) {
        const errEl = document.getElementById(errorId);
        if (message) {
            input.classList.add("invalid");
            errEl.textContent = message;
            return false;
        }
        input.classList.remove("invalid");
        errEl.textContent = "";
        return true;
    }

    consultForm.addEventListener("submit", function (e) {
        e.preventDefault();
        consultSuccess.hidden = true;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const sqft = Number(roomArea.value);

        const vName = setFieldValidation(
            clientName,
            "clientNameError",
            clientName.value.trim().length < 2 ? "Please enter your full name (min 2 characters)." : ""
        );

        const vEmail = setFieldValidation(
            clientEmail,
            "clientEmailError",
            !emailRegex.test(clientEmail.value.trim()) ? "Please enter a valid email address." : ""
        );

        const vRoom = setFieldValidation(
            roomType,
            "roomTypeError",
            roomType.value === "" ? "Please select a space or property type." : ""
        );

        const vArea = setFieldValidation(
            roomArea,
            "roomAreaError",
            !roomArea.value || sqft < 30 ? "Please enter a valid carpet area (min 30 sq. ft.)." : ""
        );

        const vNotes = setFieldValidation(
            budgetNotes,
            "budgetNotesError",
            budgetNotes.value.trim().length < 15 ? "Please share style & timeline notes (min 15 characters)." : ""
        );

        if (vName && vEmail && vRoom && vArea && vNotes) {
            consultSuccess.textContent = `✓ Consultation Confirmed for ${clientName.value.trim()}! Our architect will email your ${roomType.value} (${sqft} sq. ft.) layout & cost breakdown to ${clientEmail.value.trim()}.`;
            consultSuccess.hidden = false;
            consultForm.reset();
            calculateBudgetSplit();
        }
    });
}