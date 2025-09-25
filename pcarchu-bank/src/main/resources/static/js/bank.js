function logout() {
    // 모든 쿠키 삭제
    document.cookie.split(";").forEach(function(c) {
        document.cookie = c.trim().split("=")[0] + "=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/";
    });
    alert("로그아웃 되었습니다.");
    window.location.href = "/login"; // 로그인 페이지로 이동
}
