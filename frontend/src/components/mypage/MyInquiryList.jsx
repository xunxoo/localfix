import { useState } from "react";
import { MessageSquare } from "lucide-react";

export default function MyInquiryList({ inquiries, onCardClick }) {

    const [visibleCount, setVisibleCount] = useState(5);

    if (inquiries.length === 0) {
        return (

            <div className="empty-box">
                <MessageSquare size={48} />
                <h3>등록한 문의가 없습니다.</h3>
                <p>궁금한 사항이 있다면 언제든 문의를 남겨보세요.</p>
            </div>

        );
    }

    return (

        <>

            <div className="inquiry-list">

                {inquiries.slice(0, visibleCount).map((inquiry) => (

                    <div
                        key={inquiry.id}
                        className="inquiry-card"
                        onClick={() => onCardClick(inquiry.id)}
                    >

                        <div className="inquiry-icon">
                            <MessageSquare size={34} />
                        </div>

                        <div className="inquiry-content">

                            <h3 className="inquiry-title">{inquiry.title}</h3>

                            <div className="report-badges">
                                <span className={`status-badge ${inquiry.status}`}>
                                    {inquiry.status}
                                </span>
                            </div>

                            <p className="report-category">{inquiry.category}</p>

                            <p className="report-date">
                                {
                                    inquiry.createdAt
                                        ? inquiry.createdAt.replace("T", " ").substring(0, 16)
                                        : "-"
                                }
                            </p>

                        </div>

                    </div>

                ))}

            </div>

            {visibleCount < inquiries.length && (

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
