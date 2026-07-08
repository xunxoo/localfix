import "./StatisticsCards.css";

function StatisticsCards({ reports = [] }) {

    const total = reports.length;

    const received =
        reports.filter(
            report => report.status === "접수"
        ).length;

    const processing =
        reports.filter(
            report => report.status === "처리중"
        ).length;

    const completed =
        reports.filter(
            report => report.status === "처리완료"
        ).length;

    return (

        <section className="statistics">

            <div className="statistics-grid">

                <div className="statistics-card">
                    <div className="statistics-label">전체 신고</div>
                    <div className="statistics-value">{total}</div>
                </div>

                <div className="statistics-card">
                    <div className="statistics-label">접수</div>
                    <div className="statistics-value">{received}</div>
                </div>

                <div className="statistics-card">
                    <div className="statistics-label">처리중</div>
                    <div className="statistics-value">{processing}</div>
                </div>

                <div className="statistics-card">
                    <div className="statistics-label">처리 완료</div>
                    <div className="statistics-value">{completed}</div>
                </div>

            </div>

        </section>

    );

}

export default StatisticsCards;
