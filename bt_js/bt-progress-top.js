/* */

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




/*  */
