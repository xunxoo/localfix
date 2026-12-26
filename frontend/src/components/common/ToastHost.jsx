import { useEffect, useState } from "react";
import "./ToastHost.css";

const VISIBLE_MS = 4000;

export default function ToastHost() {

    const [toasts, setToasts] = useState([]);

    useEffect(() => {

        const show = (e) => {

            const item = { id: crypto.randomUUID?.() ?? Math.random(), message: e.detail };

            setToasts(prev => [...prev, item]);

            setTimeout(
                () => setToasts(prev => prev.filter(t => t !== item)),
                VISIBLE_MS
            );

        };

        window.addEventListener("toast", show);

        return () => window.removeEventListener("toast", show);

    }, []);

    return (

        <div className="toast-host" role="status">
            {toasts.map(({ id, message }) => (
                <div key={id} className="toast">{message}</div>
            ))}
        </div>

    );

}
