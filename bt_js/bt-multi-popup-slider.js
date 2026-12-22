/* */
(() => {
    /* =================================
       STEP 01. DOM 요소 참조
    ================================= */
    const popup = document.querySelector('.multi-popup');
    // 팝업 요소가 없는 페이지에서는 실행 중단
    if (!popup) return;

    const viewport = popup.querySelector('.viewport');
    const track = popup.querySelector('.track');
    const slides = popup.querySelectorAll('.slide');

    const prevButton = popup.querySelector('.multi-popup-prev');
    const nextButton = popup.querySelector('.multi-popup-next');

    const paginationButtons = popup.querySelectorAll('.pagination button');
    const progressFills = popup.querySelectorAll('.progress-fill');

    const videos = popup.querySelectorAll('.slide video');
    const gallery = popup.querySelector('.multi-popup-gallery');
    const closeButton = popup.querySelector('.multi-popup-close');
    const todayCheckbox = popup.querySelector('#multi-popup-today');



    /* =================================
       STEP 02. 상태 변수
    ================================= */
    let currentIndex = 0;
    const totalSlides = slides.length;

    /* 시간 제어 */
    const slideDuration = 4000;
    let currentDuration = slideDuration;
    let progressFrame = null;
    let startTime = null;

    /* Hover 상태 제어 */
    let isPaused = false;
    let pausedTime = 0;

    /* Cookie 설정 */
    const cookieName = 'bt_multi_popup_today';



    /* =================================
       Track 이동 함수
    ================================= */
    function moveSlide() {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        updatePagination();
        updateVideo();
        updateDuration();
        startProgress();
    }



    /* =================================
       STEP 03. Prev / Next 이벤트
    ================================= */
    nextButton.addEventListener('click', () => {
        currentIndex++;
        if (currentIndex >= totalSlides) {
            currentIndex = 0;
        }
        moveSlide();
    });

    prevButton.addEventListener('click', () => {
        currentIndex--;
        if (currentIndex < 0) {
            currentIndex = totalSlides - 1;
        }
        moveSlide();
    });

    /* =================================
       STEP 04. Pagination 이벤트
    ================================= */
    paginationButtons.forEach((button, index) => {
        button.addEventListener('click', () => {
            currentIndex = index;
            moveSlide();
        });
    });


    /* =================================
       STEP 09. Hover 이벤트
    ================================= */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        gallery.addEventListener('mouseenter', pauseSlide);
        gallery.addEventListener('mouseleave', resumeSlide);
    }


    /* Pagination 활성 상태 제어 */
    function updatePagination() {
        paginationButtons.forEach((button, index) => {
            if (index === currentIndex) {
                button.classList.add('is-active');
                button.setAttribute('aria-current', 'true');
            } else {
                button.classList.remove('is-active');
                button.removeAttribute('aria-current');
            }
        });
    }


    /* =================================
       STEP 08. 영상 재생 상태 제어
    ================================= */
    function updateVideo() {
        videos.forEach(video => {
            video.pause();
            video.currentTime = 0;
        });
        const activeVideo = slides[currentIndex].querySelector('video');
        if (activeVideo) {
            activeVideo.play().catch(error => {
                console.warn('영상 재생 실패:', error);
            });
        }
    }


    /* 배너별 노출 시간 제어 */
    function updateDuration() {
        const activeVideo = slides[currentIndex].querySelector('video');
        if (activeVideo && Number.isFinite(activeVideo.duration)) {
            currentDuration = activeVideo.duration * 1000;
        } else {
            currentDuration = slideDuration;
        }
    }



    /* =================================
       STEP 06. Progress Fill 제어
    ================================= */
    function startProgress() {
        cancelAnimationFrame(progressFrame);
        startTime = null;
        pausedTime = 0;
        progressFills.forEach(fill => {
            // 단계별 상태 다채우기 fill.style.width = index < currentIndex ? '100%' : '0%';
            fill.style.width = '0%';
        });
        if (!isPaused) {
            progressFrame = requestAnimationFrame(updateProgress);
        }
    }


    function updateProgress(currentTime) {
        if (startTime === null) {
            startTime = currentTime;
        }
        const elapsed = currentTime - startTime;
        const progress = Math.min(
            (elapsed / currentDuration) * 100,
            100
        );
        progressFills[currentIndex].style.width = `${progress}%`;
        if (progress < 100) {
            progressFrame = requestAnimationFrame(updateProgress);
        } else {
            currentIndex++;
            if (currentIndex >= totalSlides) {
                currentIndex = 0;
            }
            moveSlide();
        }
    }

    /* 슬라이더 일시정지 */
    function pauseSlide() {
        if (isPaused) return;
        isPaused = true;
        pausedTime = performance.now();
        cancelAnimationFrame(progressFrame);
    }

    /* 슬라이더 재개 */
    function resumeSlide() {
        if (!isPaused || popup.classList.contains('is-closed')) return;
        isPaused = false;
        if (startTime !== null) {
            startTime += performance.now() - pausedTime;
        }
        progressFrame = requestAnimationFrame(updateProgress);
    }

    /* 팝업 닫기 */
    function closePopup() {
        isPaused = true;
        cancelAnimationFrame(progressFrame);
        videos.forEach(video => {
            video.pause();
            video.currentTime = 0;
        });
        popup.classList.add('is-closed');
    }

    /* 닫기 버튼 이벤트 */
    closeButton.addEventListener('click', () => {
        if (todayCheckbox.checked) {
            setTodayCookie();
        }
        closePopup();
    });

    /* =================================
       STEP 11. Cookie 제어
    ================================= */
    function setTodayCookie() {
        const expires = new Date();
        expires.setHours(24, 0, 0, 0);
        document.cookie = `${cookieName}=true; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
    }

    /* 쿠키 존재 여부 확인 */
    function hasTodayCookie() {
        return document.cookie
            .split(';')
            .some(cookie => cookie.trim() === `${cookieName}=true`);
    }


    /* 초기 실행 */
    if (hasTodayCookie()) {
        closePopup();
    } else {
        moveSlide();
    }


})(); // Multi Popup 독립 실행 영역 종료

/*  */
