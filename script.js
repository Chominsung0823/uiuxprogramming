const serviceName = "올바른 자세 가이드";
const menuToggle = document.querySelector("#menu-toggle");
const primaryMenu = document.querySelector("#primary-menu");
const primaryMenuLinks = primaryMenu.querySelectorAll("a");
const mobileMenuQuery = window.matchMedia("(max-width: 768px)");

function setMenuExpanded(isExpanded) {
    primaryMenu.hidden = !isExpanded;
    menuToggle.setAttribute("aria-expanded", String(isExpanded));
    menuToggle.textContent = isExpanded ? "메뉴 닫기" : "메뉴 열기";
}

function updateMenuForViewport() {
    setMenuExpanded(!mobileMenuQuery.matches);
}

function updateCurrentMenu() {
    const hash = window.location.hash;
    const currentHash = hash.startsWith("#exercise-") ? "#records" : hash || "#about";
    const currentLink = Array.from(primaryMenuLinks).find((link) => link.hash === currentHash)
        || primaryMenuLinks[0];

    primaryMenuLinks.forEach((link) => {
        if (link === currentLink) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

menuToggle.addEventListener("click", () => {
    setMenuExpanded(menuToggle.getAttribute("aria-expanded") !== "true");
});
primaryMenuLinks.forEach((link) => {
    link.addEventListener("click", () => {
        if (mobileMenuQuery.matches) setMenuExpanded(false);
    });
});
mobileMenuQuery.addEventListener("change", updateMenuForViewport);
window.addEventListener("hashchange", updateCurrentMenu);
window.addEventListener("popstate", updateCurrentMenu);
updateMenuForViewport();
updateCurrentMenu();

function setDisclosureState(button, panel, isExpanded, collapsedLabel, expandedLabel) {
    button.setAttribute("aria-expanded", String(isExpanded));
    button.textContent = isExpanded ? expandedLabel : collapsedLabel;
    panel.hidden = !isExpanded;
}

function bindDisclosure(button, panel, collapsedLabel, expandedLabel) {
    button.addEventListener("click", () => {
        const isExpanded = button.getAttribute("aria-expanded") === "true";
        setDisclosureState(button, panel, !isExpanded, collapsedLabel, expandedLabel);
    });
}

document.querySelectorAll(".faq-item .accordion-trigger").forEach((button) => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    bindDisclosure(
        button,
        panel,
        button.textContent.trim(),
        button.dataset.expandedLabel
    );
});

const recordsList = document.querySelector("#records-list");
const recordsCount = document.querySelector("#records-count");
const recordsMessage = document.querySelector("#records-message");
const recordsEmpty = document.querySelector("#records-empty");
const recordFilters = document.querySelectorAll(".record-filter");
const practiceGuideByFocus = {
    "바른 앉은 자세": "엉덩이를 의자 안쪽까지 넣고 양발을 바닥에 편안히 둡니다.",
    "화면 높이와 시선": "화면 상단이 눈높이에 오도록 조정하고 목을 곧게 세웁니다.",
    "목·어깨 스트레칭": "통증이 없는 범위에서 어깨를 천천히 돌리고 목 옆을 늘립니다.",
    "자세 점검 습관": "한 시간에 한 번 자세를 점검할 알림을 정하고 바른 자세를 확인합니다."
};
const initialExerciseItems = [
    {
        id: "sitting-posture",
        title: "의자에 앉을 때 골반 위치 확인하기",
        category: "기본 자세",
        duration: "3분",
        description: practiceGuideByFocus["바른 앉은 자세"],
        status: "ready"
    },
    {
        id: "screen-height",
        title: "화면 높이와 시선 맞추기",
        category: "책상 환경",
        duration: "5분",
        description: practiceGuideByFocus["화면 높이와 시선"],
        status: "ready"
    },
    {
        id: "shoulder-stretch",
        title: "목과 어깨 가볍게 풀기",
        category: "스트레칭",
        duration: "3분",
        description: practiceGuideByFocus["목·어깨 스트레칭"],
        status: "ready"
    },
    {
        id: "posture-habit",
        title: "1분 자세 점검 습관 만들기",
        category: "습관 만들기",
        duration: "1분",
        description: practiceGuideByFocus["자세 점검 습관"],
        status: "ready"
    }
];
let exerciseItems = initialExerciseItems.map((item) => ({ ...item }));
let activeRecordFilter = "all";

function isExerciseItem(item) {
    return item && typeof item.id === "string"
        && typeof item.title === "string"
        && typeof item.category === "string"
        && typeof item.duration === "string"
        && typeof item.description === "string"
        && (item.status === "ready" || item.status === "complete");
}

try {
    const savedItems = localStorage.getItem("postureExerciseItems");
    if (savedItems !== null) {
        const parsedItems = JSON.parse(savedItems);
        if (!Array.isArray(parsedItems) || !parsedItems.every(isExerciseItem)) {
            throw new Error("저장된 연습 목록의 형식이 올바르지 않습니다.");
        }
        exerciseItems = parsedItems;
    }
} catch (error) {
    recordsMessage.textContent = "저장된 연습 목록을 불러오지 못했습니다. 기본 연습 목록을 표시합니다.";
    recordsMessage.classList.add("is-error");
}

function persistExerciseItems(items) {
    try {
        localStorage.setItem("postureExerciseItems", JSON.stringify(items));
        exerciseItems = items;
        return true;
    } catch (error) {
        return false;
    }
}

function setRecordsMessage(message, isError = false) {
    recordsMessage.textContent = message;
    recordsMessage.classList.toggle("is-error", isError);
}

function renderExerciseItems() {
    const visibleItems = exerciseItems.filter((item) => (
        activeRecordFilter === "all" || item.status === activeRecordFilter
    ));
    recordsList.replaceChildren();
    recordsCount.textContent = `${visibleItems.length}개의 연습 항목을 표시하고 있습니다.`;

    recordsEmpty.hidden = visibleItems.length !== 0;
    recordsEmpty.textContent = visibleItems.length ? "" : (
        exerciseItems.length === 0
            ? "아직 등록된 연습 항목이 없습니다. 훈련 설정을 완료하면 이곳에 표시됩니다."
            : "선택한 진행 상태의 항목이 없습니다. 다른 필터를 선택해 보세요."
    );

    visibleItems.forEach((item, index) => {
        const listItem = document.createElement("li");
        listItem.className = "record-card";
        listItem.id = `exercise-${item.id}`;
        listItem.tabIndex = -1;

        const heading = document.createElement("h3");
        heading.textContent = item.title;
        const metadata = document.createElement("p");
        metadata.className = "record-metadata";
        const categoryAndDuration = document.createElement("span");
        categoryAndDuration.textContent = `${item.category} · ${item.duration}`;
        const statusLabel = document.createElement("span");
        statusLabel.className = `record-status-label is-${item.status}`;
        statusLabel.textContent = item.status === "complete" ? "연습 완료" : "연습 전";
        metadata.append(categoryAndDuration, statusLabel);

        const detail = document.createElement("p");
        detail.id = `record-detail-${index}`;
        detail.className = "record-detail accordion-panel";
        detail.textContent = item.description;
        detail.hidden = true;

        const actions = document.createElement("div");
        actions.className = "record-actions";
        const detailButton = document.createElement("button");
        detailButton.type = "button";
        detailButton.className = "accordion-trigger";
        detailButton.textContent = "상세 보기";
        detailButton.setAttribute("aria-expanded", "false");
        detailButton.setAttribute("aria-controls", detail.id);
        bindDisclosure(detailButton, detail, "상세 보기", "상세 숨기기");

        const statusButton = document.createElement("button");
        statusButton.type = "button";
        statusButton.className = "record-status-button";
        statusButton.textContent = item.status === "complete" ? "연습 전으로 변경" : "연습 완료 표시";
        statusButton.addEventListener("click", () => {
            const nextStatus = item.status === "complete" ? "ready" : "complete";
            const updatedItems = exerciseItems.map((record) => (
                record.id === item.id ? { ...record, status: nextStatus } : record
            ));
            if (!persistExerciseItems(updatedItems)) {
                setRecordsMessage("연습 상태를 저장하지 못했습니다. 저장 공간을 확인한 뒤 같은 버튼을 다시 눌러 주세요.", true);
                return;
            }
            renderExerciseItems();
            const updatedCard = document.getElementById(listItem.id);
            if (updatedCard && !detail.hidden) {
                updatedCard.querySelector(".accordion-trigger").click();
            }
            const focusTarget = updatedCard?.querySelector(".record-status-button")
                || document.querySelector(".record-filter.is-active");
            focusTarget.focus();
            const status = nextStatus === "complete" ? "연습 완료" : "연습 전";
            setRecordsMessage(`‘${item.title}’의 상태를 ‘${status}’로 저장했습니다.`);
        });

        actions.append(detailButton, statusButton);
        listItem.append(heading, metadata, detail, actions);
        recordsList.append(listItem);
    });
}

function selectRecordFilter(status) {
    activeRecordFilter = status;
    recordFilters.forEach((button) => {
        const isSelected = button.dataset.status === status;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });
    renderExerciseItems();
}

recordFilters.forEach((filter) => {
    filter.addEventListener("click", () => {
        setRecordsMessage("");
        selectRecordFilter(filter.dataset.status);
    });
});
renderExerciseItems();

const subscribeForm = document.querySelector("#subscribe-form");
const subscriberNameInput = document.querySelector("#subscriber-name");
const emailInput = document.querySelector("#email");
const interestInput = document.querySelector("#interest");
const consultationRequest = document.querySelector("#consultation-request");
const consultationFields = document.querySelector("#consultation-fields");
const phoneInput = document.querySelector("#phone");
const contactTimeInput = document.querySelector("#contact-time");
const subscribeButton = document.querySelector("#subscribeButton");
const subscribeResetButton = document.querySelector("#subscribe-reset");
const subscribeMessage = document.querySelector("#subscribeMessage");
const nameCount = document.querySelector("#name-count");
const hasSubmittedForm = { value: false };
const subscribeDraftKey = "postureNewsletterDraft";
const subscribeDraftMessage = "입력 내용은 현재 탭에 임시 보관됩니다.";

const formFields = [
    { input: subscriberNameInput, error: document.querySelector("#name-error") },
    { input: emailInput, error: document.querySelector("#email-error") },
    { input: interestInput, error: document.querySelector("#interest-error") },
    { input: phoneInput, error: document.querySelector("#phone-error") },
    { input: contactTimeInput, error: document.querySelector("#contact-time-error") }
];

function getFieldError(input) {
    if (!input.required && input.value.trim() === "") return "";
    if (input.validity.valueMissing) return "필수 항목입니다. 내용을 입력하거나 선택해 주세요.";
    if (input === subscriberNameInput && input.value.trim().length < 2) {
        return "이름은 공백을 제외하고 2자 이상 입력해 주세요.";
    }
    if (input === emailInput && input.validity.typeMismatch) {
        return "이메일 형식이 올바르지 않습니다. 예: name@example.com";
    }
    if (input === phoneInput && input.validity.patternMismatch) {
        return "휴대전화 번호를 010-1234-5678 형식으로 입력해 주세요.";
    }
    return "";
}

function updateFieldState(field) {
    const errorMessage = getFieldError(field.input);
    const shouldShowError = hasSubmittedForm.value || field.input.value.trim() !== "";
    field.error.textContent = shouldShowError ? errorMessage : "";
    field.input.setAttribute("aria-invalid", String(Boolean(shouldShowError && errorMessage)));
}

function updateNameCount() {
    const length = subscriberNameInput.value.trim().length;
    const requirement = length >= 2 ? "최소 글자 수 충족" : "최소 2자 필요";
    nameCount.textContent = `${subscriberNameInput.value.length} / 10자 · ${requirement}`;
}

function updateConsultationFields() {
    const enabled = consultationRequest.checked;
    consultationFields.hidden = !enabled;
    consultationFields.disabled = !enabled;
    phoneInput.required = enabled;
    contactTimeInput.required = enabled;
    if (enabled) {
        formFields.slice(3).forEach(updateFieldState);
    } else {
        formFields.slice(3).forEach((field) => {
            field.error.textContent = "";
            field.input.removeAttribute("aria-invalid");
        });
    }
}

function validateSubscribeForm() {
    const invalidFields = formFields.filter((field) => {
        if (field.input.disabled) return false;
        updateFieldState(field);
        return Boolean(getFieldError(field.input));
    });

    if (invalidFields.length > 0) {
        subscribeMessage.textContent = `입력 내용을 확인해 주세요. ${invalidFields.length}개 항목을 수정해야 합니다.`;
        subscribeMessage.className = "is-error";
        invalidFields[0].input.focus();
        return false;
    }
    return true;
}

function getSubscribeDraftValues() {
    return {
        name: subscriberNameInput.value,
        email: emailInput.value,
        interest: interestInput.value,
        consultationRequested: consultationRequest.checked,
        phone: phoneInput.value,
        contactTime: contactTimeInput.value
    };
}

function hasSubscribeDraftInput(draft) {
    return Boolean(
        draft.name
        || draft.email
        || draft.interest
        || draft.consultationRequested
        || draft.phone
        || draft.contactTime
    );
}

function saveSubscribeDraft() {
    const draft = getSubscribeDraftValues();
    if (!hasSubscribeDraftInput(draft)) return clearSubscribeDraft();

    try {
        sessionStorage.setItem(subscribeDraftKey, JSON.stringify(draft));
        if (subscribeMessage.textContent === "필수 항목을 입력하고 관심 주제를 선택해 주세요.") {
            subscribeMessage.textContent = subscribeDraftMessage;
        }
        return true;
    } catch (error) {
        subscribeMessage.className = "is-error";
        subscribeMessage.textContent = "입력 내용을 이 탭에 임시 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.";
        return false;
    }
}

function clearSubscribeDraft() {
    try {
        sessionStorage.removeItem(subscribeDraftKey);
        if (subscribeMessage.textContent === subscribeDraftMessage) {
            subscribeMessage.className = "";
            subscribeMessage.textContent = "필수 항목을 입력하고 관심 주제를 선택해 주세요.";
        }
        return true;
    } catch (error) {
        subscribeMessage.className = "is-error";
        subscribeMessage.textContent = "임시 신청 내용을 삭제하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.";
        return false;
    }
}

function readSubscribeDraft() {
    let rawDraft;
    try {
        rawDraft = sessionStorage.getItem(subscribeDraftKey);
    } catch (error) {
        subscribeMessage.className = "is-error";
        subscribeMessage.textContent = "임시 신청 내용을 불러오지 못했습니다. 브라우저 저장 공간을 확인해 주세요.";
        return null;
    }
    if (rawDraft === null) return null;

    try {
        const draft = JSON.parse(rawDraft);
        const interestValues = Array.from(interestInput.options, (option) => option.value);
        const contactTimeValues = Array.from(contactTimeInput.options, (option) => option.value);
        if (!draft
            || typeof draft.name !== "string" || draft.name.length > subscriberNameInput.maxLength
            || typeof draft.email !== "string" || draft.email.length > 254
            || !interestValues.includes(draft.interest)
            || typeof draft.consultationRequested !== "boolean"
            || typeof draft.phone !== "string" || draft.phone.length > 32
            || !contactTimeValues.includes(draft.contactTime)) {
            throw new Error("저장된 신청 내용의 형식이 올바르지 않습니다.");
        }
        return draft;
    } catch (error) {
        if (clearSubscribeDraft()) {
            subscribeMessage.className = "is-error";
            subscribeMessage.textContent = "임시 신청 내용이 올바르지 않아 복구하지 못했습니다.";
        }
        return null;
    }
}

function restoreSubscribeDraft() {
    const draft = readSubscribeDraft();
    if (!draft) return;

    subscriberNameInput.value = draft.name;
    emailInput.value = draft.email;
    interestInput.value = draft.interest;
    consultationRequest.checked = draft.consultationRequested;
    phoneInput.value = draft.phone;
    contactTimeInput.value = draft.contactTime;
    hasSubmittedForm.value = false;
    updateNameCount();
    updateConsultationFields();
    formFields.forEach(updateFieldState);
    subscribeMessage.className = "";
    subscribeMessage.textContent = "새로고침 전 작성하던 신청 내용을 복구했습니다.";
}

subscriberNameInput.addEventListener("input", () => {
    updateNameCount();
    updateFieldState(formFields[0]);
});
formFields.slice(1).forEach((field) => {
    field.input.addEventListener("input", () => updateFieldState(field));
    field.input.addEventListener("change", () => updateFieldState(field));
});
consultationRequest.addEventListener("change", updateConsultationFields);
subscribeForm.addEventListener("input", saveSubscribeDraft);
subscribeForm.addEventListener("change", saveSubscribeDraft);

subscribeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    hasSubmittedForm.value = true;

    if (!validateSubscribeForm()) return;

    const submission = {
        name: subscriberNameInput.value.trim(),
        email: emailInput.value.trim(),
        interest: interestInput.value,
        consultationRequested: consultationRequest.checked,
        phone: consultationRequest.checked ? phoneInput.value.trim() : "",
        contactTime: consultationRequest.checked ? contactTimeInput.value : "",
        submittedAt: new Date().toISOString()
    };

    subscribeButton.disabled = true;
    subscribeButton.textContent = "신청 내용을 저장하고 있습니다...";
    subscribeMessage.className = "is-pending";
    subscribeMessage.textContent = "신청 내용을 저장하고 있습니다. 잠시만 기다려 주세요.";

    window.setTimeout(() => {
        try {
            const savedSubmissions = JSON.parse(localStorage.getItem("postureNewsletterRequests") || "[]");
            savedSubmissions.push(submission);
            localStorage.setItem("postureNewsletterRequests", JSON.stringify(savedSubmissions));
            const draftCleared = clearSubscribeDraft();
            subscribeMessage.className = draftCleared ? "is-success" : "is-error";
            subscribeMessage.textContent = draftCleared
                ? `${submission.name}님, ${submission.email} 주소로 훈련 소식 신청이 완료되었습니다.`
                : `${submission.name}님, 신청은 완료했지만 임시 입력 내용을 삭제하지 못했습니다. 다시 작성하기를 눌러 정리해 주세요.`;
            subscribeButton.textContent = "신청 완료";
            subscribeResetButton.hidden = false;
        } catch (error) {
            subscribeMessage.className = "is-error";
            subscribeMessage.textContent = "브라우저에 신청 내용을 저장하지 못했습니다. 입력 내용은 남아 있으니 저장 공간을 확인한 뒤 다시 신청해 주세요.";
            subscribeButton.disabled = false;
            subscribeButton.textContent = "다시 신청하기";
        }
    }, 350);
});

subscribeForm.addEventListener("reset", () => {
    const draftCleared = clearSubscribeDraft();
    window.setTimeout(() => {
        hasSubmittedForm.value = false;
        formFields.forEach((field) => {
            field.error.textContent = "";
            field.input.removeAttribute("aria-invalid");
        });
        consultationFields.hidden = true;
        consultationFields.disabled = true;
        phoneInput.required = false;
        contactTimeInput.required = false;
        updateNameCount();
        if (draftCleared) {
            subscribeMessage.className = "";
            subscribeMessage.textContent = "필수 항목을 입력하고 관심 주제를 선택해 주세요.";
        }
        subscribeButton.disabled = false;
        subscribeButton.textContent = "훈련 소식 신청하기";
        subscribeResetButton.hidden = true;
    }, 0);
});

restoreSubscribeDraft();

const themeButton = document.querySelector("#themeButton");
const nicknameInput = document.querySelector("#nickname");
const nicknameCount = document.querySelector("#nicknameCount");
const agreeCheck = document.querySelector("#agreeCheck");
const agreeMessage = document.querySelector("#agreeMessage");
const startButton = document.querySelector("#startButton");

function handleThemeClick() {
    const isDark = document.body.classList.toggle("dark");

    themeButton.textContent = isDark ? "라이트 테마로 바꾸기" : "다크 테마로 바꾸기";
}

themeButton.addEventListener("click", handleThemeClick);

function handleNicknameInput() {
    const maxLength = nicknameInput.maxLength;
    const currentLength = Math.min(nicknameInput.value.length, maxLength);
    nicknameCount.textContent = currentLength + " / " + maxLength;
}

nicknameInput.addEventListener("input", () => {
    handleNicknameInput();
    saveTrainingDraft();
});

function handleAgreeChange() {
    const agreed = agreeCheck.checked;
    
    startButton.disabled = !agreed;
    agreeMessage.textContent = agreed 
        ? "훈련 설정을 시작할 수 있습니다."
        : "동의 후 훈련 설정을 시작할 수 있습니다.";
    
    if (agreed) {
        agreeMessage.classList.add("is-ready");
    } else {
        agreeMessage.classList.remove("is-ready");
    }
    saveTrainingDraft();
}

agreeCheck.addEventListener("change", handleAgreeChange);

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

function activateTab(clickedTab) {
    tabs.forEach((tab) => {
        const isSelected = tab === clickedTab;
        tab.classList.toggle("is-active", isSelected);
        tab.setAttribute("aria-selected", String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;
    });
    panels.forEach((panel) => {
        const isSelected = panel.id === clickedTab.getAttribute("aria-controls");
        panel.classList.toggle("is-active", isSelected);
        panel.hidden = !isSelected;
    });
}

function handleTabClick(event) {
    activateTab(event.currentTarget);
}

tabs.forEach(function(tab) {
    tab.addEventListener("click", handleTabClick);
    tab.addEventListener("keydown", (event) => {
        const currentIndex = Array.from(tabs).indexOf(event.currentTarget);
        let nextIndex;
        if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
        if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;
        if (nextIndex === undefined) return;

        event.preventDefault();
        tabs[nextIndex].focus();
        activateTab(tabs[nextIndex]);
    });
});

const trainingFlow = document.querySelector(".training-flow");
const flowSteps = trainingFlow.querySelectorAll(".step");
const progressItems = trainingFlow.querySelectorAll(".progress-item");
const titleInput = document.querySelector("#training-title");
const titleError = document.querySelector("#title-error");
const titleNext = document.querySelector("#title-next");
const durationRange = document.querySelector("#duration-range");
const durationValue = document.querySelector("#duration-value");
const trainingFocusOptions = document.querySelectorAll('input[name="training-focus"]');
const optionPrev = document.querySelector("#option-prev");
const optionNext = document.querySelector("#option-next");
const summaryPrev = document.querySelector("#summary-prev");
const finishButton = document.querySelector("#finish-button");
const restartButton = document.querySelector("#restart-button");
const summaryTitle = document.querySelector("#summary-title");
const summaryDuration = document.querySelector("#summary-duration");
const summaryFocus = document.querySelector("#summary-focus");
const savedExerciseLink = document.querySelector("#saved-exercise-link");
const completedTitle = document.querySelector("#completed-title");
const completedDuration = document.querySelector("#completed-duration");
const completedFocus = document.querySelector("#completed-focus");
const draftMessage = document.querySelector("#draft-message");
const trainingSaveError = document.querySelector("#training-save-error");
const trainingCleanupError = document.querySelector("#training-cleanup-error");
const durationValues = ["3", "5", "10"];
const trainingDraftKey = "postureTrainingDraft";
const focusValues = Array.from(trainingFocusOptions, (option) => option.value);
const defaultFocus = "바른 앉은 자세";
let activeStepIndex = 0;
let restoringDraft = false;

const formData = {
    title: "",
    duration: "5",
    focus: defaultFocus
};

function showStep(index, save = true) {
    activeStepIndex = index;
    flowSteps.forEach((step, i) => { step.hidden = i !== index; });
    progressItems.forEach((item, i) => {
        const isCurrent = i === Math.min(index, progressItems.length - 1);
        item.classList.toggle("is-active", isCurrent);
        if (isCurrent) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
    });
    if (index < 3) trainingSaveError.textContent = "";
    if (save && index < 3) saveTrainingDraft();
    flowSteps[index].querySelector("h3").focus();
}

function updateDraftMessage(message, isError) {
    draftMessage.textContent = message;
    draftMessage.hidden = !message;
    draftMessage.classList.toggle("is-error", Boolean(isError));
}

function saveTrainingDraft() {
    if (restoringDraft || activeStepIndex > 2) return true;

    const draft = getDraftValues();
    if (!hasDraftInput(draft)) return clearTrainingDraft();

    try {
        sessionStorage.setItem(trainingDraftKey, JSON.stringify(draft));
        if (draftMessage.textContent !== "작성 내용은 현재 탭에 임시 보관됩니다.") {
            updateDraftMessage("작성 내용은 현재 탭에 임시 보관됩니다.", false);
        }
        return true;
    } catch (error) {
        updateDraftMessage("작성 내용을 이 탭에 임시 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.", true);
        return false;
    }
}

function getDraftValues() {
    const selectedFocus = document.querySelector('input[name="training-focus"]:checked');
    return {
        step: activeStepIndex,
        started: !trainingFlow.hidden,
        title: titleInput.value,
        duration: durationValues[Number(durationRange.value)],
        focus: selectedFocus.value,
        nickname: nicknameInput.value,
        agreed: agreeCheck.checked
    };
}

function hasDraftInput(draft) {
    return Boolean(
        draft.started
        || draft.title
        || draft.nickname
        || draft.duration !== "5"
        || draft.focus !== defaultFocus
        || draft.agreed
    );
}

function clearTrainingDraft() {
    try {
        sessionStorage.removeItem(trainingDraftKey);
        updateDraftMessage("", false);
        return true;
    } catch (error) {
        updateDraftMessage("임시 작성 내용을 삭제하지 못했습니다. 이 탭을 닫기 전에 다시 시도해 주세요.", true);
        return false;
    }
}

function readTrainingDraft() {
    let rawDraft;
    try {
        rawDraft = sessionStorage.getItem(trainingDraftKey);
    } catch (error) {
        updateDraftMessage("이 탭의 임시 작성 내용을 불러오지 못했습니다. 브라우저 저장 공간을 확인해 주세요.", true);
        return null;
    }
    if (rawDraft === null) return null;

    try {
        const draft = JSON.parse(rawDraft);
        if (!draft
            || !Number.isInteger(draft.step) || draft.step < 0 || draft.step > 2
            || typeof draft.title !== "string"
            || !durationValues.includes(draft.duration)
            || !focusValues.includes(draft.focus)
            || typeof draft.nickname !== "string" || draft.nickname.length > nicknameInput.maxLength
            || typeof draft.agreed !== "boolean"
            || (draft.started !== undefined && typeof draft.started !== "boolean")) {
            throw new Error("저장된 훈련 설정의 형식이 올바르지 않습니다.");
        }
        return draft;
    } catch (error) {
        if (clearTrainingDraft()) {
            updateDraftMessage("임시 작성 내용이 올바르지 않아 새 설정을 시작합니다.", true);
        }
        return null;
    }
}

function restoreTrainingDraft() {
    const draft = readTrainingDraft();
    if (!draft) return;

    const started = typeof draft.started === "boolean" ? draft.started : true;
    restoringDraft = true;
    titleInput.value = draft.title;
    durationRange.value = String(durationValues.indexOf(draft.duration));
    updateDurationLabel();
    trainingFocusOptions.forEach((option) => {
        option.checked = option.value === draft.focus;
    });
    nicknameInput.value = draft.nickname;
    handleNicknameInput();
    agreeCheck.checked = draft.agreed;
    handleAgreeChange();
    formData.title = draft.title.trim();
    formData.duration = draft.duration;
    formData.focus = draft.focus;
    trainingFlow.hidden = !started;

    if (started && draft.step === 2) {
        summaryTitle.textContent = formData.title;
        summaryDuration.textContent = `${formData.duration}분`;
        summaryFocus.textContent = formData.focus;
    }
    if (started) showStep(draft.step, false);
    restoringDraft = false;
    updateDraftMessage("새로고침 전 작성하던 내용을 복구했습니다. 이 임시 내용은 현재 탭에서만 유지됩니다.", false);
}

const recordingDialog = document.querySelector("#recording-dialog");
const recordingCancel = document.querySelector("#recording-cancel");
const recordingConfirm = document.querySelector("#recording-confirm");

function revokeRecordingAgreement() {
    agreeCheck.checked = false;
    trainingFlow.hidden = true;
    handleAgreeChange();
    agreeMessage.textContent = "영상 안내를 닫았습니다. 훈련 설정을 시작하려면 다시 동의해 주세요.";
    agreeCheck.focus();
}

startButton.addEventListener("click", () => {
    if(!agreeCheck.checked) return;
    recordingDialog.showModal();
});

recordingCancel.addEventListener("click", () => {
    recordingDialog.close();
    revokeRecordingAgreement();
});

recordingDialog.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    recordingDialog.close();
    revokeRecordingAgreement();
});

recordingDialog.addEventListener("cancel", revokeRecordingAgreement);
recordingConfirm.addEventListener("click", () => {
    if(!agreeCheck.checked) return;
    recordingDialog.close();
    trainingFlow.hidden = false;
    showStep(0);
    updateDraftMessage("작성 내용은 현재 탭에 임시 보관됩니다.", false);
    titleInput.focus();
});

function clearTitleError() {
    titleError.textContent = "";
    titleInput.removeAttribute("aria-invalid");
}

function validateTitle() {
    const value = titleInput.value.trim();
    if(!value) {
        titleError.textContent = "훈련 제목을 입력한 뒤 ‘훈련 조건 선택하기’를 눌러 주세요.";
        titleInput.setAttribute("aria-invalid", "true");
        titleInput.focus();
        return false;
    }
    clearTitleError();
    formData.title = value;
    return true;
}

titleNext.addEventListener("click", () => {
    if(!validateTitle()) return;
    showStep(1);
});

titleInput.addEventListener("input", () => {
    if (titleInput.value.trim()) clearTitleError();
    saveTrainingDraft();
});

function updateDurationLabel() {
    const label = `${durationValues[durationRange.value]}분`;
    durationValue.value = label;
    durationRange.setAttribute("aria-valuetext", label);
}

durationRange.addEventListener("input", () => {
    updateDurationLabel();
    saveTrainingDraft();
});
trainingFocusOptions.forEach((option) => {
    option.addEventListener("change", saveTrainingDraft);
});

optionPrev.addEventListener("click", () => showStep(0));
optionNext.addEventListener("click", () => {
    formData.duration = durationValues[durationRange.value];
    formData.focus = document.querySelector('input[name="training-focus"]:checked').value;
    summaryTitle.textContent = formData.title;
    summaryDuration.textContent = formData.duration + "분";
    summaryFocus.textContent = formData.focus;
    showStep(2);
});

summaryPrev.addEventListener("click", () => showStep(1));

finishButton.addEventListener("click", () => {
    const item = {
        id: `custom-${Date.now()}-${exerciseItems.length}`,
        title: formData.title,
        category: formData.focus,
        duration: `${formData.duration}분`,
        description: practiceGuideByFocus[formData.focus],
        status: "ready"
    };
    if (!persistExerciseItems([item, ...exerciseItems])) {
        trainingSaveError.textContent = "훈련 설정을 저장하지 못했습니다. 입력 내용은 화면에 남아 있습니다. 브라우저 저장 공간을 확인한 뒤 ‘훈련 설정 저장하기’를 다시 눌러 주세요.";
        trainingSaveError.focus();
        return;
    }

    completedTitle.textContent = item.title;
    completedDuration.textContent = item.duration;
    completedFocus.textContent = item.category;
    savedExerciseLink.hash = `exercise-${item.id}`;
    selectRecordFilter(activeRecordFilter);
    trainingCleanupError.textContent = clearTrainingDraft() ? ""
        : "훈련은 저장했습니다. 임시 내용이 남아 있으니 ‘새 훈련 설정하기’를 눌러 삭제를 다시 시도해 주세요.";
    showStep(3);
});

savedExerciseLink.addEventListener("click", () => {
    setRecordsMessage("");
    selectRecordFilter("all");
    const card = document.getElementById(savedExerciseLink.hash.slice(1));
    card.querySelector(".accordion-trigger").click();
    card.focus();
});

restartButton.addEventListener("click", () => {
    const draftCleared = clearTrainingDraft();
    formData.title = "";
    formData.duration = "5";
    formData.focus = defaultFocus;
    titleInput.value = "";
    clearTitleError();
    durationRange.value = "1";
    updateDurationLabel();
    trainingFocusOptions.forEach((option) => {
        option.checked = option.value === formData.focus;
    });
    summaryTitle.textContent = "";
    summaryDuration.textContent = "";
    summaryFocus.textContent = "";
    restoringDraft = true;
    showStep(0);
    restoringDraft = false;
    if (draftCleared) {
        updateDraftMessage("새 설정을 시작합니다. 작성 내용은 현재 탭에 임시 보관됩니다.", false);
    }
});

restoreTrainingDraft();
