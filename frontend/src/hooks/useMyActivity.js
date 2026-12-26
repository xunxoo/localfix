import { useEffect, useState } from "react";
import { getMyReports } from "../api/reports";
import { getMyInquiries } from "../api/inquiries";
import { getMyInfo } from "../api/users";

// 로그인한 사용자 본인의 신고/문의/회원정보 조회
export function useMyActivity(isAuthenticated) {

    const [reports, setReports] = useState([]);
    const [inquiries, setInquiries] = useState([]);
    const [user, setUser] = useState(null);
    const [failed, setFailed] = useState({ reports: false, inquiries: false, user: false });

    useEffect(() => {

        if (!isAuthenticated) return;

        const handleFailure = (key) => (error) => {
            console.error(error);
            setFailed(prev => ({ ...prev, [key]: true }));
        };

        getMyReports()
            .then(res => {

                if (!res.ok) {
                    throw new Error("신고 조회 실패");
                }

                return res.json();

            })
            .then(data => setReports([...data].sort((a, b) => b.id - a.id)))
            .catch(handleFailure("reports"));

        getMyInquiries()
            .then(res => {

                if (!res.ok) {
                    throw new Error("문의 조회 실패");
                }

                return res.json();

            })
            .then(data => setInquiries([...data].sort((a, b) => b.id - a.id)))
            .catch(handleFailure("inquiries"));

        getMyInfo()
            .then(res => {

                if (!res.ok) {
                    throw new Error("회원정보 조회 실패");
                }

                return res.json();

            })
            .then(data => setUser(data))
            .catch(handleFailure("user"));

    }, [isAuthenticated]);

    return { reports, inquiries, user, failed };
}
