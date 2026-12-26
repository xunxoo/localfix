import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import LoadError from "../../components/common/LoadError";
import ReportToolbar from "../../components/report/ReportToolbar";

import "./AdminReportsPage.css";

import { FileText } from "lucide-react";
import { getReports } from "../../api/reports";
import ReportImage from "../../components/common/ReportImage";
import { useAuth } from "../../context/AuthContext";
function AdminReportsPage() {

    const navigate = useNavigate();

    const { role } = useAuth();

    const [reports, setReports] = useState([]);
    const [loadFailed, setLoadFailed] = useState(false);

    const [keyword, setKeyword] = useState("");
    const [category, setCategory] = useState("all");
    const [sortType, setSortType] = useState("latest");
    const [visibleCount, setVisibleCount] = useState(5);

    useEffect(() => {

        if (role !== "ADMIN") {
            navigate("/");
        }

    }, [role, navigate]);

    useEffect(() => {
        loadReports();
    }, []);

    useEffect(() => {
        setVisibleCount(5);
    }, [keyword, category, sortType]);

    const loadReports = async () => {

        try {

            const response = await getReports();

            if (!response.ok) {
                throw new Error();
            }

            const data = await response.json();

            setReports(data);

        } catch {

            setLoadFailed(true);

        }

    };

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

    if (role !== "ADMIN") {
        return null;
    }

    return (

        <>

            <Navbar />

            <div className="admin-report-page">

                <div className="admin-report-container">

                    {/* ===========================
                            Header
                    =========================== */}

                    <div className="admin-report-header">

                        <div>

                            <h1 className="page-title">
                                신고 관리
                            </h1>

                            <p className="report-subtitle">
                                사용자들이 등록한 신고를 확인하고 관리하는 공간입니다.
                            </p>

                        </div>

                    </div>

                    {/* ===========================
                            Empty
                    =========================== */}

                    {loadFailed && <LoadError message="신고 목록을 불러오지 못했습니다." />}

                    {!loadFailed && reports.length === 0 && (

                        <div className="empty-box">

                            <FileText size={48} />

                            <h3>
                                등록된 신고가 없습니다.
                            </h3>

                            <p>
                                새로운 신고가 등록되면 이곳에서 확인할 수 있습니다.
                            </p>

                        </div>

                    )}

                    {/* ===========================
                            Toolbar
                    =========================== */}

                    {reports.length > 0 && (

                        <ReportToolbar
                            keyword={keyword}
                            onKeywordChange={setKeyword}
                            category={category}
                            onCategoryChange={setCategory}
                            sortType={sortType}
                            onSortTypeChange={setSortType}
                        />

                    )}

                    {/* ===========================
                            Report List
                    =========================== */}

                    {reports.length > 0 && filteredReports.length === 0 && (

                        <div className="empty-box">

                            <FileText size={48} />

                            <h3>
                                조건에 맞는 신고가 없습니다.
                            </h3>

                            <p>
                                검색어나 필터를 변경해보세요.
                            </p>

                        </div>

                    )}

                    {filteredReports.length > 0 && (

                        <div className="report-list">
                            {filteredReports.slice(0, visibleCount).map((report) => (

                                <div
                                    key={report.id}
                                    className="report-card"
                                    onClick={() =>
                                        navigate(`/reports/${report.id}`)
                                    }
                                >

                                    <ReportImage
                                        className="report-image"
                                        fileName={report.imageUrl}
                                        alt="신고"
                                    />

                                    <div className="report-info">

                                        <h3 className="report-title">
                                            {report.title}
                                        </h3>

                                        <div className="report-badges">

        <span className={`status-badge ${report.status}`}>
            {report.status}
        </span>

                                            <span className={`score-badge ${report.scoreLabel}`}>
            위험도 {report.scoreLabel}
        </span>

                                        </div>

                                        <p className="report-category">
                                            {report.category} · {report.writer}
                                        </p>

                                        <p className="report-date">
                                            {report.createdAt
                                                ? report.createdAt.replace("T", " ").substring(0, 16)
                                                : "-"}
                                        </p>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                    {visibleCount < filteredReports.length && (

                        <div className="load-more">
                            <button
                                className="load-more-button"
                                onClick={() => setVisibleCount(visibleCount + 5)}
                            >
                                더보기
                            </button>
                        </div>

                    )}

                </div>

            </div>
            <Footer />

        </>

    );

}

export default AdminReportsPage;