import defaultProfile from "../../assets/default-profile.png";
import {
    FileText,
    MessageSquare,
    Clock3,
    CheckCircle2
} from "lucide-react";

export default function ProfileCard({ user, reports, inquiries, failed, processingCount, completedCount }) {

    if (!user) {
        return (

            <section className="profile-card fade-up">

                <div className="profile-loading">
                    {failed.user ? "회원정보를 불러오지 못했습니다." : "회원정보를 불러오는 중..."}
                </div>

            </section>

        );
    }

    return (

        <section className="profile-card fade-up">

            <div className="profile-top">

                <div className="profile-left">

                    <div className="profile-avatar">
                        <img src={defaultProfile} alt="프로필" />
                    </div>

                    <div className="profile-user">

                        <h2>{user.name}</h2>

                        <span className="profile-email">{user.email}</span>

                        <span className={`profile-role-badge ${user.role}`}>
                            {user.role === "ADMIN" ? "관리자" : "일반회원"}
                        </span>

                    </div>

                </div>

                <div className="profile-summary">

                    <div className="summary-card">
                        <FileText size={20} />
                        <div>
                            <small>전체 신고</small>
                            <strong>{failed.reports ? "-" : reports.length}</strong>
                        </div>
                    </div>

                    <div className="summary-card">
                        <Clock3 size={20} />
                        <div>
                            <small>처리중</small>
                            <strong>{failed.reports ? "-" : processingCount}</strong>
                        </div>
                    </div>

                    <div className="summary-card">
                        <CheckCircle2 size={20} />
                        <div>
                            <small>처리완료</small>
                            <strong>{failed.reports ? "-" : completedCount}</strong>
                        </div>
                    </div>

                    <div className="summary-card">
                        <MessageSquare size={20} />
                        <div>
                            <small>문의</small>
                            <strong>{failed.inquiries ? "-" : inquiries.length}</strong>
                        </div>
                    </div>

                </div>

            </div>

        </section>

    );
}
