// 화면 아래에 잠깐 뜨는 알림. 실제로 그리는 것은 main.jsx의 <ToastHost />
export function toast(message) {
    window.dispatchEvent(new CustomEvent("toast", { detail: message }));
}
