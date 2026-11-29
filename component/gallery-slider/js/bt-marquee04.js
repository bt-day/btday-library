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

    // 버튼 안의 이미지 찾아오기
    const pauseIcon = pauseButton.querySelector('img');

    // 현재 상태에 따라 이미지 변경
    pauseIcon.src = isPaused
        ? 'img/player-play.svg'
        : 'img/player-pause.svg';

    pauseButton.setAttribute(
        'aria-label',
        isPaused ? '재생' : '일시정지'
    );
    // 추가: 자동 롤링 재개 시 선택 상태 초기화
    if (!isPaused) {
        track.querySelectorAll('.is-selected').forEach((card) => {
            card.classList.remove('is-selected');
        });
    }
});

prevButton.addEventListener('click', () => {
    isPaused = true;

    const currentCard = getCenterCard();
    const prevCard = currentCard?.previousElementSibling;

    moveToCard(prevCard);
});

nextButton.addEventListener('click', () => {
    isPaused = true;

    const currentCard = getCenterCard();
    const nextCard = currentCard?.nextElementSibling;

    moveToCard(nextCard);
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

