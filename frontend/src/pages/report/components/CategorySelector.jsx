import {
    Construction,
    Blocks,
    Lightbulb,
    Signpost,
    Wrench,
    Trash2,
    Recycle,
    Car,
    Package,
    CircleHelp
} from "lucide-react";

const CATEGORIES = [
    { id: "도로파손", icon: <Construction size={22} />, label: "도로 파손" },
    { id: "보도블록파손", icon: <Blocks size={22} />, label: "보도블록 파손" },
    { id: "가로등고장", icon: <Lightbulb size={22} />, label: "가로등 고장" },
    { id: "교통표지판훼손", icon: <Signpost size={22} />, label: "교통표지판 훼손" },
    { id: "시설물파손", icon: <Wrench size={22} />, label: "시설물 파손" },
    { id: "쓰레기무단투기", icon: <Trash2 size={22} />, label: "쓰레기 무단투기" },
    { id: "폐기물방치", icon: <Recycle size={22} />, label: "폐기물 방치" },
    { id: "불법주차", icon: <Car size={22} />, label: "불법 주차" },
    { id: "불법적치물", icon: <Package size={22} />, label: "불법 적치물" },
    { id: "기타", icon: <CircleHelp size={22} />, label: "기타" }
];

export default function CategorySelector({ category, onSelect }) {

    return (

        <div className="form-section">

            <label className="section-label">
                문제 유형
            </label>

            <div className="category-button-grid">

                {CATEGORIES.map((item) => (

                    <button
                        key={item.id}
                        type="button"
                        className={`category-card-btn ${
                            category === item.id ? "active" : ""
                        }`}
                        onClick={() => onSelect(item.id)}
                    >

                        <span className="cat-icon">
                            {item.icon}
                        </span>

                        <span className="cat-label">
                            {item.label}
                        </span>

                    </button>

                ))}

            </div>

        </div>

    );
}
