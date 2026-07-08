import { useEffect, useState } from "react";
import { getPopupNotice } from "../api/notices";

// 메인 팝업 공지 조회 + "오늘 하루 보지 않기" 처리
export function useNoticePopup() {

    const [popupNotice, setPopupNotice] = useState(null);
    const [showPopup, setShowPopup] = useState(false);

    useEffect(() => {

        const hideUntil = localStorage.getItem("noticeHideUntil");

        if (hideUntil && new Date(hideUntil) > new Date()) {
            return;
        }

        getPopupNotice()

            .then(async (res) => {

                if (!res.ok) {
                    return null;
                }

                const text = await res.text();

                if (!text) {
                    return null;
                }

                return JSON.parse(text);

            })

            .then(data => {

                if (!data) return;

                setPopupNotice(data);
                setShowPopup(true);

            })

            .catch(console.error);

    }, []);

    const closePopup = () => {
        setShowPopup(false);
    };

    const hideToday = () => {

        const tomorrow = new Date();

        tomorrow.setHours(24, 0, 0, 0);

        localStorage.setItem("noticeHideUntil", tomorrow.toISOString());

        setShowPopup(false);

    };

    return { popupNotice, showPopup, closePopup, hideToday };
}
