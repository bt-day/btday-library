// 1. 이동할 트랙을 찾아와
const track = document.querySelector('.bt-short-track');
// 원본 카드들을 배열로 가져와
const originalCards = [...track.children];

// 원본 카드 5개를 복제해서 트랙 뒤에 추가해
originalCards.forEach((card) => {
    const clone = card.cloneNode(true);
    track.appendChild(clone);
});

const card = track.querySelector('li');
const gap = parseFloat(getComputedStyle(track).gap);
const loopDistance =
    (card.getBoundingClientRect().width + gap) * originalCards.length;
const pauseButton = document.querySelector('.bt-short-pause');
const prevButton = document.querySelector('.bt-short-prev');
const nextButton = document.querySelector('.bt-short-next');
const viewport = document.querySelector('.bt-short-viewport');


// Modal Elements
const modal = document.querySelector('.bt-short-modal');
const modalCloseButton = document.querySelector('.bt-short-modal__close');
const modalMedia = document.querySelector('.bt-short-modal__media');

const modalPrevButton = document.querySelector('.bt-short-modal__prev');
const modalNextButton = document.querySelector('.bt-short-modal__next');
const modalPageNumber = document.querySelector('.bt-short-modal-ctns-no');
let currentModalIndex = 0;

// 모달 제목과 설명
const modalTitle = document.querySelector('.bt-short-modal-controll-title h3');
const modalDescription = document.querySelector('.bt-short-modal-controll-title p');




// 선택한 원본 카드의 영상을 모달에 표시
function renderModalMedia(index) {
    // 원본 카드에서 영상 요소 찾아오기
    const originalCard = originalCards[index];
    const sourceMedia = originalCard.querySelector('.bt-short-video');

    // 원본 영상 요소 복제
    const newMedia = sourceMedia.cloneNode(true);

    // MP4 / YouTube 구분
    if (newMedia.tagName === 'VIDEO') {
        newMedia.controls = true;
        newMedia.muted = true;
        newMedia.removeAttribute('poster');
        newMedia.classList.add('bt-short-modal__video');

    } else if (newMedia.tagName === 'IFRAME') {
        const url = new URL(newMedia.src);

        url.searchParams.set('controls', '1');
        url.searchParams.set('autoplay', '1');
        url.searchParams.set('mute', '1');

        newMedia.src = url.toString();
        newMedia.classList.add('bt-short-modal__video');
    }

    // 모달의 기존 영상 제거 후 새 영상 삽입
    modalMedia.replaceChildren(newMedia);
}



function updateModalPageNumber() {
    const current = String(currentModalIndex + 1).padStart(2, '0');
    const total = String(originalCards.length).padStart(2, '0');

    modalPageNumber.textContent = `${current} / ${total}`;
}



// 선택한 원본 카드의 제목과 설명을 모달에 반영
function updateModalContent() {
    const originalCard = originalCards[currentModalIndex];

    const cardTitle = originalCard.querySelector('.bt-short-conts h3');
    const cardDescription = originalCard.querySelector('.bt-short-conts p');

    modalTitle.textContent = cardTitle.textContent;
    modalDescription.textContent = cardDescription.textContent;
}




// Modal Open
function openModal(index) {
    currentModalIndex = index;

    renderModalMedia(currentModalIndex);
    updateModalPageNumber();
    updateModalContent();

    isModalOpen = true; // 추가

    // 모달 표시
    modal.hidden = false;
    requestAnimationFrame(() => {
        modal.classList.add('is-open');
    });

    // MP4일 때만 재생 요청
    const video = modalMedia.querySelector('video');

    if (video) {
        video.play().catch(() => { });
    }
}



// Modal Close
function closeModal() {
    const video = modalMedia.querySelector('video');
    if (video) {
        video.pause();
    }

    // 1. 열림 상태 제거 → CSS 퇴장 모션 시작
    modal.classList.remove('is-open');

    // 2. 퇴장 모션 종료 후 완전히 숨기기
    modal.addEventListener('transitionend', function handleClose(event) {
        if (
            event.target !== modal.querySelector('.bt-short-modal__panel') ||
            event.propertyName !== 'opacity'
        ) return;

        modal.hidden = true;
        modalMedia.replaceChildren();
        isModalOpen = false; // 추가: 모달 퇴장 완료 후 롤링 재개 허용

        modal.removeEventListener('transitionend', handleClose);
    });
}



// 카드 클릭 → 원본 카드 번호 확인 → 모달 열기
track.addEventListener('click', (event) => {
    const clickedCard = event.target.closest('li');

    if (!clickedCard) return;

    // 현재 클릭한 카드가 10개 중 몇 번째인지 확인
    const cards = [...track.children];
    const clickedIndex = cards.indexOf(clickedCard);

    // 복제 카드도 원본 5개 기준으로 변환
    const originalIndex = clickedIndex % originalCards.length;

    console.log('클릭 카드 번호:', clickedIndex);
    console.log('원본 영상 번호:', originalIndex);

    openModal(originalIndex);
});



// 닫기 버튼
modalCloseButton.addEventListener('click', closeModal);

// 모달 바깥 음영 클릭 시 닫기
modal.addEventListener('click', (event) => {
    if (event.target !== modal) return;
    closeModal();
});

// ESC 키로 모달 닫기
document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (modal.hidden) return;
    closeModal();
});



// 모달 내부 이전/다음 영상 이동
function moveModalMedia(direction) {
    const total = originalCards.length;

    currentModalIndex =
        (currentModalIndex + direction + total) % total;

    renderModalMedia(currentModalIndex);
    updateModalPageNumber();
    updateModalContent();

    // 새로 표시한 MP4 영상 재생
    const video = modalMedia.querySelector('video');

    if (video) {
        video.play().catch(() => { });
    }
}

// 이전 영상
modalPrevButton.addEventListener('click', () => {
    moveModalMedia(-1);
});

// 다음 영상
modalNextButton.addEventListener('click', () => {
    moveModalMedia(1);
});



// 2. 현재 이동 위치를 저장해
let position = 0;
// 추가
const speed = 36;       // 초당 이동 거리: 60px
let lastTime = null;     // 직전 프레임의 시간
let isPaused = false;
let isHovered = false;
let isModalOpen = false; // 추가: 모달 표시 중 배경 롤링 정지



function getCenterCard() {
    const cards = [...track.children];

    const viewportRect = viewport.getBoundingClientRect();
    const centerX = viewportRect.left + viewportRect.width / 2;

    let selectedCard = null;
    let minDistance = Infinity;

    cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const distance = Math.abs(centerX - cardCenter);

        if (distance < minDistance) {
            minDistance = distance;
            selectedCard = card;
        }
    });

    return selectedCard;
}

function selectCenterCard() {
    const cards = [...track.children];
    const selectedCard = getCenterCard();

    cards.forEach((card) => {
        card.classList.remove('is-selected');
    });

    if (selectedCard) {
        selectedCard.classList.add('is-selected');
    }
}

function moveToCard(card) {
    if (!card) return;

    const viewportRect = viewport.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    const viewportCenter = viewportRect.left + viewportRect.width / 2;
    const cardCenter = cardRect.left + cardRect.width / 2;

    position += viewportCenter - cardCenter;

    /* track.style.transform = `translateX(${position}px)`; */
    track.style.transform = `translateX(${Math.round(position)}px)`;

    track.querySelectorAll('li').forEach((item) => {
        item.classList.remove('is-selected');
    });

    card.classList.add('is-selected');
}



// 이전 / 다음 카드 순환 이동
function moveByCard(direction) {
    const cards = [...track.children];
    const currentCard = getCenterCard();

    if (!currentCard) return;

    let index = cards.indexOf(currentCard);
    const count = originalCards.length;

    // 이전 방향: 왼쪽 경계에 접근하면 복제 영역으로 보정
    if (direction === -1 && index <= 2) {
        index += count;
        position -= loopDistance;
        track.style.transform = `translateX(${position}px)`;
    }

    // 다음 방향: 오른쪽 경계에 접근하면 원본 영역으로 보정
    if (direction === 1 && index >= count + 2) {
        index -= count;
        position += loopDistance;
        track.style.transform = `translateX(${position}px)`;
    }

    // 보정된 위치에서 카드 한 칸 이동
    const targetCard = cards[index + direction];

    moveToCard(targetCard);
}



function moveTrack(deltaTime) {
    position -= speed * deltaTime;

    if (position <= -loopDistance) {
        position += loopDistance;
    }

    track.style.transform = `translateX(${position}px)`;
}




function animate(currentTime) {
    if (lastTime === null) {
        lastTime = currentTime;
    }

    const deltaTime = (currentTime - lastTime) / 1000;

    lastTime = currentTime;
    if (!isPaused && !isHovered && !isModalOpen) {
        moveTrack(deltaTime);
    }

    requestAnimationFrame(animate);

}

// 5. 애니메이션 시작
requestAnimationFrame(animate);




pauseButton.addEventListener('click', () => {
    isPaused = !isPaused;
    updatePauseButton();

    // 추가: 자동 롤링 재개 시 선택 상태 초기화
    if (!isPaused) {
        track.querySelectorAll('.is-selected').forEach((card) => {
            card.classList.remove('is-selected');
        });
    }
});



function updatePauseButton() {
    const pauseIcon = pauseButton.querySelector('img');

    pauseIcon.src = isPaused
        ? 'bt_assets/icon-svg/player-play.svg'
        : 'bt_assets/icon-svg/player-pause.svg';

    pauseButton.setAttribute(
        'aria-label',
        isPaused ? '재생' : '일시정지'
    );
}



prevButton.addEventListener('click', () => {
    isPaused = true;
    updatePauseButton();

    moveByCard(-1);
});

nextButton.addEventListener('click', () => {
    isPaused = true;
    updatePauseButton();

    moveByCard(1);
});



track.addEventListener('pointerover', (event) => {
    const card = event.target.closest('li');

    if (!card || !track.contains(card)) return;

    isHovered = true;
});

track.addEventListener('pointerout', (event) => {
    const card = event.target.closest('li');

    if (!card || !track.contains(card)) return;

    const nextTarget = event.relatedTarget;

    if (nextTarget && card.contains(nextTarget)) return;

    isHovered = false;
});

