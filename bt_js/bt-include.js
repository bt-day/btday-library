/* */

/* BTDAY AJAX Include v1.0 */

// ① 공통 HTML을 불러와 삽입하는 함수
async function loadInclude(selector, url) {
    // HTML을 삽입할 위치 찾기
    const placeholder = document.querySelector(selector);

    if (!placeholder) return false;

    try {
        // ② HTML 파일 요청
        const response = await fetch(url);

        // 응답 상태 확인
        if (!response.ok) {
            throw new Error(`Include 요청 실패: ${response.status}`);
        }

        // ③ 응답 데이터를 HTML 문자열로 변환
        const html = await response.text();

        // ④ HTML 삽입
        placeholder.insertAdjacentHTML("beforebegin", html);

        // 임시 요소 제거
        placeholder.remove();

        return true;

    } catch (error) {
        console.error(`[BTDAY Include] ${url}`, error);
        return false;
    }
}


// Scroll to Top — Progress 적용
function initScrollTop() {
    // 01. Element 선언
    const scrollTopPosition = document.querySelector('.bt-scroll-top-position');
    const scrollTopButton = document.querySelector('.bt-scroll-top');
    const progressCircle = document.querySelector('.bt-scroll-top-progress');

    // 02. Element 미존재 예외 처리
    if (!scrollTopPosition || !scrollTopButton || !progressCircle) return;

    // 03. SVG 원형 둘레 계산
    const circumference = progressCircle.getTotalLength();
    progressCircle.style.strokeDasharray = circumference;

    // 04. 스크롤 진행률 및 노출 상태 제어
    function updateScrollProgress() {
        const scrollY = window.scrollY;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = document.documentElement.clientHeight;
        const maxScroll = scrollHeight - clientHeight;
        const progress = maxScroll > 0
            ? Math.min(Math.max(scrollY / maxScroll, 0), 1)
            : 0;
        const offset = circumference * (1 - progress);
        progressCircle.style.strokeDashoffset = offset;
        if (scrollY >= clientHeight * 0.5) {
            scrollTopPosition.classList.add('is-active');
        } else {
            scrollTopPosition.classList.remove('is-active');
        }
    }

    // 05. 스크롤 및 화면 크기 변경 이벤트
    window.addEventListener('scroll', updateScrollProgress);
    window.addEventListener('resize', updateScrollProgress);

    // 06. TOP 버튼 클릭 이벤트
    scrollTopButton.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // 07. 초기 실행
    updateScrollProgress();

}


// ⑤ Include 실행 순서 제어
async function initIncludes() {

    // Header HTML 삽입 완료까지 기다리기
    const headerLoaded = await loadInclude(
        "#bt-header-include",
        "bt_includes/bt-header.html"
    );

    // Header 삽입에 성공했을 때만 초기화
    if (headerLoaded) {
        initHeader();
        initMobileNav();

    }

    // Footer HTML 삽입 완료까지 기다리기
    const footerLoaded = await loadInclude(
        "#bt-footer-include",
        "bt_includes/bt_footer.html"
    );

    // Footer 삽입에 성공했을 때만 초기화
    if (footerLoaded) {
        initScrollTop();
    }
}


// ⑥ AJAX Include 시작
initIncludes();



/*.  */
