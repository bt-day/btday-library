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
const modalVideo = document.querySelector('.bt-short-modal__video');

// Modal Open
function openModal() {
    modal.hidden = false;

    requestAnimationFrame(() => {
        modal.classList.add('is-open');
    });

    modalVideo.play().catch(() => { });
}

// Modal Close
function closeModal() {
    modalVideo.pause();

    // 1. 열림 상태 제거 → CSS 퇴장 모션 시작
    modal.classList.remove('is-open');

    // 2. 퇴장 모션 종료 후 완전히 숨기기
    modal.addEventListener('transitionend', function handleClose(event) {
        if (
            event.target !== modal.querySelector('.bt-short-modal__panel') ||
            event.propertyName !== 'opacity'
        ) return;

        modal.hidden = true;
        modal.removeEventListener('transitionend', handleClose);
    });
}




// 카드 클릭 → 모달 열기
track.addEventListener('click', (event) => {

    const clickedCard = event.target.closest('li');

    if (!clickedCard) return;

    openModal();
});

// 닫기 버튼
modalCloseButton.addEventListener('click', closeModal);





// 2. 현재 이동 위치를 저장해
let position = 0;
// 추가
const speed = 60;       // 초당 이동 거리: 60px
let lastTime = null;     // 직전 프레임의 시간
let isPaused = false;
let isHovered = false;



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

    track.style.transform = `translateX(${position}px)`;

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

    if (!isPaused && !isHovered) {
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
        ? 'img/player-play.svg'
        : 'img/player-pause.svg';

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

