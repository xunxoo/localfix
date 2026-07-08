export default function NoticePopup({ notice, onClose, onHideToday }) {

    return (

        <div className="notice-popup-overlay">

            <div className="notice-popup">

                <div className="notice-popup-header">

                    <span>중요 공지</span>

                </div>

                <h2>

                    {notice.title}

                </h2>

                <p>

                    {notice.content}

                </p>

                <div className="popup-buttons">

                    <button
                        onClick={onHideToday}
                    >
                        오늘 하루 보지 않기
                    </button>

                    <button
                        onClick={onClose}
                    >
                        닫기
                    </button>

                </div>

            </div>

        </div>

    );
}
