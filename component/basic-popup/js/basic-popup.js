/* */

(() => {
    // 01. Element 선언
    const popup = document.querySelector('.basic-popup-position');
    if (!popup) return;
    const closeButton = popup.querySelector('.basic-popup-close');
    const todayCheckbox = popup.querySelector('#basic-popup-today');
    if (!closeButton || !todayCheckbox) return;
    // 02. Cookie 이름 선언
    const cookieName = 'bt_basic_popup_today';

    // 03. 팝업 닫기 함수
    function closePopup() {
        popup.classList.add('is-closed');
    }

    // 오늘 하루 열지 않기 Cookie 생성
    function setTodayCookie() {
        const expires = new Date();
        expires.setHours(24, 0, 0, 0);
        document.cookie = `${cookieName}=true; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
    }

    // 오늘 하루 열지 않기 Cookie 조회
    function hasTodayCookie() {
        return document.cookie
            .split(';')
            .some(cookie => cookie.trim() === `${cookieName}=true`);
    }

    // 04. 닫기 버튼 이벤트
    closeButton.addEventListener('click', () => {
        if (todayCheckbox.checked) {
            setTodayCookie();
        }
        closePopup();
    });

    // 초기 실행
    if (hasTodayCookie()) {
        closePopup();
    }

})();



/* */
