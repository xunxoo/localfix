import ReportImage from "../common/ReportImage";

export default function ReportList({
    reports,
    visibleCount,
    selectedReportId,
    onCardClick,
    onLoadMore
}) {

    return (

        <>

            <div className="report-list">

                {
                    reports
                        .slice(0, visibleCount)
                        .map((report) => (

                            <div
                                id={`report-${report.id}`}
                                key={report.id}
                                className={
                                    selectedReportId === report.id
                                        ? "report-card selected"
                                        : "report-card"
                                }
                                onClick={() => onCardClick(report.id)}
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
                                            우선순위 {report.scoreLabel}
                                        </span>

                                    </div>

                                    <p className="report-category">
                                        {report.category}
                                    </p>

                                    <p className="report-date">
                                        {
                                            report.createdAt
                                                ? report.createdAt.replace("T", " ").substring(0, 16)
                                                : "-"
                                        }
                                    </p>

                                </div>

                            </div>

                        ))
                }

            </div>

            {
                visibleCount < reports.length && (

                    <div className="load-more">

                        <button
                            className="load-more-button"
                            onClick={onLoadMore}
                        >
                            더보기
                        </button>

                    </div>

                )
            }

        </>

    );
}
