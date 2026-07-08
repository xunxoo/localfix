import { useEffect, useState } from "react";
import { getReports } from "../api/reports";

// 전체 신고 조회 + 검색/카테고리/정렬 필터링 + 목록 페이지네이션(더보기)
export function useReports() {

    const [reports, setReports] = useState([]);
    const [keyword, setKeyword] = useState("");
    const [category, setCategory] = useState("all");
    const [sortType, setSortType] = useState("latest");
    const [visibleCount, setVisibleCount] = useState(5);

    useEffect(() => {

        getReports()
            .then(res => res.json())
            .then(data => setReports(data));

    }, []);

    useEffect(() => {

        setVisibleCount(5);

    }, [keyword, category, sortType]);

    let filteredReports = [...reports];

    if (category !== "all") {

        filteredReports = filteredReports.filter(
            report => report.category === category
        );

    }

    if (keyword.trim() !== "") {

        filteredReports = filteredReports.filter(
            report =>
                report.title.toLowerCase().includes(keyword.toLowerCase()) ||
                report.content.toLowerCase().includes(keyword.toLowerCase())
        );

    }

    if (sortType === "latest") {

        filteredReports.sort((a, b) => b.id - a.id);

    } else if (sortType === "oldest") {

        filteredReports.sort((a, b) => a.id - b.id);

    } else if (sortType === "received") {

        filteredReports = filteredReports.filter(report => report.status === "접수");

    } else if (sortType === "processing") {

        filteredReports = filteredReports.filter(report => report.status === "처리중");

    } else if (sortType === "completed") {

        filteredReports = filteredReports.filter(report => report.status === "처리완료");

    }

    return {
        reports,
        filteredReports,
        keyword,
        setKeyword,
        category,
        setCategory,
        sortType,
        setSortType,
        visibleCount,
        setVisibleCount
    };
}
