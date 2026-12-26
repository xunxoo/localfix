import { useState } from "react";
import { FileText } from "lucide-react";
import ReportImage from "../common/ReportImage";

export default function MyReportList({ reports, onCardClick }) {

    const [visibleCount, setVisibleCount] = useState(5);

    if (reports.length === 0) {
        return (

            <div className="empty-box">
                <FileText size={48} />
                <h3>등록한 신고가 없습니다.</h3>
                <p>첫 번째 신고를 등록해보세요.</p>
            </div>

        );
    }

    return (

        <>

            <div className="report-list">

                {reports.slice(0, visibleCount).map((report) => (

                    <div
                        key={report.id}
                        className="report-card"
                        onClick={() => onCardClick(report.id)}
                    >

                        <ReportImage
                            className="report-image"
                            fileName={report.imageUrl}
                            alt="신고"
                        />

                        <div className="report-info">

                            <h3 className="report-title">{report.title}</h3>

                            <div className="report-badges">

                                <span className={`status-badge ${report.status}`}>
                                    {report.status}
                                </span>

                                <span className={`score-badge ${report.scoreLabel}`}>
                                    우선순위 {report.scoreLabel}
                                </span>

                            </div>

                            <p className="report-category">{report.category}</p>

                            <p className="report-date">
                                {
                                    report.createdAt
                                        ? report.createdAt.replace("T", " ").substring(0, 16)
                                        : "-"
                                }
                            </p>

                        </div>

                    </div>

                ))}

            </div>

            {visibleCount < reports.length && (

                <div className="load-more">
                    <button
                        className="load-more-button"
                        onClick={() => setVisibleCount(visibleCount + 5)}
                    >
                        더보기
                    </button>
                </div>

            )}

        </>

    );
}
