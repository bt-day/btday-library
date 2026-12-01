// STEP 04-1. Vertical Marquee 초기화


// STEP 06-3B. 카드 렌더링 완료 후 인터랙션 초기화
function initMarquee() {

    // 1. Track 요소 가져오기
    const track = document.querySelector('.bt-marquee__track');

    // 2. 원본 카드 5개 배열로 확보
    const originalCards = [...track.children];

    // 3. 원본 카드를 복제해서 Track 뒤에 추가
    originalCards.forEach((card) => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a').forEach((link) => {
            link.setAttribute('tabindex', '-1');
        });

        track.appendChild(clone);
    });



    // STEP 04-2. 원본 그룹의 세로 순환 거리 계산
    let loopDistance =
        track.children[originalCards.length].offsetTop -
        track.children[0].offsetTop;



    // STEP 05-2. JS 기반 세로 무한 롤링
    const viewport = document.querySelector('.bt-marquee__viewport');

    let position = -loopDistance;
    let lastTime = null;
    const speed = 30; // 초당 30px 이동
    let isPaused = false;
    let isHovered = false;
    let isMoving = false; // 추가: 수동 카드 이동 중인지 관리

    // 초기 위치 적용
    track.style.transform = `translateY(${position}px)`;



    // STEP 05-3A. Viewport 중앙에 가장 가까운 카드 찾기
    function getCenterCard() {
        const cards = [...track.children];

        // 1. Viewport의 세로 중앙 좌표
        const viewportRect = viewport.getBoundingClientRect();
        const centerY = viewportRect.top + viewportRect.height / 2;

        let selectedCard = null;
        let minDistance = Infinity;

        // 2. 각 카드의 중앙 위치 비교
        cards.forEach((card) => {
            const cardRect = card.getBoundingClientRect();
            const cardCenter = cardRect.top + cardRect.height / 2;

            const distance = Math.abs(centerY - cardCenter);

            if (distance < minDistance) {
                minDistance = distance;
                selectedCard = card;
            }
        });

        return selectedCard;
    }




    // STEP 05-5. 선택 카드를 부드럽게 중앙으로 이동
    function moveToCard(card) {
        if (!card || isMoving) return;

        const viewportRect = viewport.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();

        const viewportCenter =
            viewportRect.top + viewportRect.height / 2;

        const cardCenter =
            cardRect.top + cardRect.height / 2;

        // 이동 시작 위치와 목표 위치
        const startPosition = position;
        const targetPosition =
            position + (viewportCenter - cardCenter);

        const duration = 450; // 이동 시간: 450ms

        let startTime = null;
        isMoving = true;

        function animateMove(currentTime) {
            if (startTime === null) {
                startTime = currentTime;
            }

            const elapsed = currentTime - startTime;

            // 애니메이션 진행률: 0 ~ 1
            const progress = Math.min(elapsed / duration, 1);

            // Ease Out: 시작은 빠르고 끝으로 갈수록 느려짐
            const eased = 1 - Math.pow(1 - progress, 3);

            position =
                startPosition +
                (targetPosition - startPosition) * eased;

            track.style.transform = `translateY(${position}px)`;

            if (progress < 1) {
                requestAnimationFrame(animateMove);
            } else {
                // 애니메이션 종료 후 무한 순환 범위 보정
                position =
                    ((position % loopDistance) + loopDistance)
                    % loopDistance - loopDistance;

                track.style.transform = `translateY(${position}px)`;

                isMoving = false;
            }
        }

        requestAnimationFrame(animateMove);
    }




    // STEP 05-3B. 위 / 아래로 카드 한 칸 이동
    function moveByCard(direction) {
        if (isMoving) return; // 추가: 이동 중 중복 클릭 방지

        const cards = [...track.children];
        const currentCard = getCenterCard();

        if (!currentCard) return;

        let index = cards.indexOf(currentCard);
        const count = originalCards.length;

        // 맨 앞에서 위쪽으로 이동할 경우
        if (direction === -1 && index === 0) {
            position -= loopDistance;
            track.style.transform = `translateY(${position}px)`;

            index += count;
        }

        // 맨 끝에서 아래쪽으로 이동할 경우
        if (direction === 1 && index === cards.length - 1) {
            position += loopDistance;
            track.style.transform = `translateY(${position}px)`;

            index -= count;
        }

        const targetCard = cards[index + direction];

        moveToCard(targetCard);
    }



    // STEP 05-4. 반응형 변경 시 순환 거리 재계산
    function updateLoopDistance() {
        // 변경 전 현재 롤링 진행 비율
        const progress = (position + loopDistance) / loopDistance;

        // 변경된 카드 배치 기준으로 거리 재측정
        const newDistance =
            track.children[originalCards.length].offsetTop -
            track.children[0].offsetTop;

        if (newDistance <= 0) return;

        loopDistance = newDistance;

        // 진행 비율을 유지하면서 새 위치 적용
        position = -loopDistance + progress * loopDistance;

        track.style.transform = `translateY(${position}px)`;

        console.log('변경된 순환 거리:', loopDistance);
    }



    // 카드 이동
    function moveTrack(deltaTime) {
        position += speed * deltaTime;
        if (position >= 0) {
            position -= loopDistance;
        }
        track.style.transform = `translateY(${position}px)`;
    }

    // 애니메이션 반복
    function animate(currentTime) {
        if (lastTime === null) {
            lastTime = currentTime;
        }
        const deltaTime = Math.min(
            (currentTime - lastTime) / 1000,
            0.05
        );

        lastTime = currentTime;
        const isFocused = viewport.contains(document.activeElement);
        if (!isPaused && !isHovered && !isFocused) {
            moveTrack(deltaTime);
        }

        requestAnimationFrame(animate);
    }

    // 애니메이션 시작
    requestAnimationFrame(animate);

    // PC 마우스 Hover 정지
    viewport.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') {
            isHovered = true;
        }
    });

    viewport.addEventListener('pointerleave', (event) => {
        if (event.pointerType === 'mouse') {
            isHovered = false;
        }
    });



    // STEP 05-1. 수동 컨트롤 버튼
    const prevButton = document.querySelector('.bt-marquee-prev');
    const playButton = document.querySelector('.bt-marquee-play');
    const nextButton = document.querySelector('.bt-marquee-next');

    const playIcon = playButton.querySelector('.bt-marquee-icon-play');
    const pauseIcon = playButton.querySelector('.bt-marquee-icon-pause');


    // STEP 05-7. 재생 상태를 버튼 UI에 반영

    function updatePlayButton() {
        // SVG의 hidden 속성을 직접 추가 / 제거
        playIcon.toggleAttribute('hidden', !isPaused);
        pauseIcon.toggleAttribute('hidden', isPaused);

        playButton.setAttribute(
            'aria-label',
            isPaused ? '재생' : '일시정지'
        );
    }


    // 위쪽 버튼
    prevButton.addEventListener('click', () => {
        isPaused = true;
        updatePlayButton();
        moveByCard(-1);
    });

    // 아래쪽 버튼
    nextButton.addEventListener('click', () => {
        isPaused = true;
        updatePlayButton();
        moveByCard(1);
    });

    // STEP 05-6. 자동 롤링 재생 / 일시정지
    // 재생 / 일시정지 버튼
    playButton.addEventListener('click', () => {
        if (isMoving) return; // 수동 이동 애니메이션 중 중복 제어 방지

        isPaused = !isPaused;

        updatePlayButton(); // 기존 aria-label 변경 부분을 이 함수로 교체
    });

    updatePlayButton();

    window.addEventListener('resize', updateLoopDistance);

} // initMarquee 종료


// STEP 06-3A. JSON 데이터를 카드 요소로 생성
function renderMarquee(items) {
    const fragment = document.createDocumentFragment();

    items.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'bt-marquee__item';

        const link = document.createElement('a');
        link.className = 'bt-marquee__link';
        link.href = item.url || '';

        const image = document.createElement('img');
        image.className = 'bt-marquee__media';
        image.src = item.image;
        image.alt = '';

        const contents = document.createElement('div');
        contents.className = 'bt-marquee__conts';

        const title = document.createElement('h3');
        title.textContent = item.title;

        const description = document.createElement('p');
        description.textContent = item.description;

        contents.append(title, description);
        link.append(image, contents);
        card.appendChild(link);

        fragment.appendChild(card);
    });

    return fragment;
}




// STEP 06-2. JSON 데이터 요청 및 응답 확인
async function loadMarqueeData() {
    try {
        const response = await fetch('bt_data/bt-marquee-vertical.json');
        if (!response.ok) {
            throw new Error(`HTTP 오류: ${response.status}`);
        }

        const data = await response.json();

        console.log('JSON 데이터:', data);
        console.log('카드 개수:', data.items.length);

        const renderedCards = renderMarquee(data.items);
        console.log('생성된 카드 개수:', renderedCards.childElementCount);

        // JSON 카드가 준비되면 기존 HTML 카드 교체
        const marqueeTrack = document.querySelector('.bt-marquee__track');
        marqueeTrack.replaceChildren(renderedCards);
        // 실제 카드 생성 후 인터랙션 초기화
        initMarquee();

    } catch (error) {
        console.error('Marquee 데이터 로딩 실패:', error);
    }
}

// JSON 데이터 요청 실행
loadMarqueeData();
