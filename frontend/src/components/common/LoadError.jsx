import { CircleAlert } from "lucide-react";

// 불러오기에 실패했을 때 "0건" 안내 대신 보여준다
export default function LoadError({ message }) {

    return (
        <div className="empty-box" role="alert">
            <CircleAlert size={48} />
            <h3>{message}</h3>
            <p>잠시 후 새로고침해 주세요.</p>
        </div>
    );
}
