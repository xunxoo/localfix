import { Link } from "react-router-dom";
import "./RecentReports.css";

function RecentReports({ reports = [] }) {

    const recentReports = [...reports]
        .reverse()
        .slice(0, 5);

    return (

        <section className="recent-section">

            <div className="recent-header">

                <h2>📢 최근 신고</h2>

                <p>최신으로 등록된 지역 문제들</p>

            </div>

            <div className="recent-list">

                {

                    recentReports.length === 0 && (

                        <div className="empty">

                            등록된 신고가 없습니다.

                        </div>

                    )

                }

                {

                    recentReports.map(report => (

                        <Link
                            to={`/reports/${report.id}`}
                            className="recent-card"
                            key={report.id}
                        >

                            <div className="recent-title">

                                {report.title}

                            </div>

                            <div className="recent-meta">

                                <span>{report.writer}</span>

                                <span className={`status ${report.status}`}>

                                    {report.status}

                                </span>

                            </div>

                        </Link>

                    ))

                }

            </div>

        </section>

    );

}

export default RecentReports;